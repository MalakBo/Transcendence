import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import express from "express";
import cookieParser from "cookie-parser";
import supertest from "supertest";

// ---- Safety: tests only ever touch a dedicated test database ----
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("TEST_DATABASE_URL is not set. Tests never run against DATABASE_URL.");
if (!/test/i.test(new URL(url).pathname))
  throw new Error("Refusing to run: the test database name must contain 'test'.");

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = url; // dotenv never overrides an existing value
process.env.JWT_SECRET ??= "test-secret";

// App modules are imported AFTER the env is set (static imports would hoist above it)
const { default: app } = await import("../src/app.js");
const { db, connectDB, disconnectDB } = await import("../src/modules/auth/auth.config.db.js");
const { hashPassword, normalizeEmail } = await import("../src/modules/auth/auth.utils.js");
const { protect, authorizeRoles } = await import("../src/middleware/auth.middleware.js");

export const Users = db.orm.public.User;
export const PASSWORD = "Passw0rd!";
export const connect = connectDB;
export const disconnect = disconnectDB;

// ---- HTTP clients ----
export const api = () => supertest(app);
export const newAgent = () => supertest.agent(app); // keeps cookies between requests

// Minimal app exposing the real middleware, so it is tested independently of any route
export const middlewareClient = () => {
  const a = express();
  a.use(cookieParser());
  a.get("/protected", protect, (req, res) => res.json({ user: req.user }));
  a.get("/provider-only", protect, authorizeRoles("PROVIDER"), (req, res) => res.json({ ok: true }));
  return supertest(a);
};

// ---- Test data (every row is tracked and deleted after each test) ----
const created = new Set();
const track = (email) => {
  if (typeof email !== "string") return;
  created.add(email);
  created.add(email.toLowerCase());
};

export const uniqueEmail = (tag = "user") => `${tag}-${randomUUID().slice(0, 8)}@test.local`;

export const cleanupUsers = async () => {
  for (const email of created) await Users.where({ email }).deleteCount();
  created.clear();
};

export const signupPayload = (overrides = {}) => ({
  name: "Test User",
  email: uniqueEmail("signup"),
  password: PASSWORD,
  role: "ORGANIZER",
  ...overrides,
});

// Goes through POST /auth/register
export const register = async (overrides = {}, client = api()) => {
  const payload = signupPayload(overrides);
  track(payload.email);
  const res = await client.post("/auth/register").send(payload);
  return { res, payload };
};

// Inserts directly in the DB (bypasses the API)
export const createUser = async (overrides = {}) => {
  const email = normalizeEmail(overrides.email ?? uniqueEmail("db"));
  const password = overrides.password ?? PASSWORD;
  track(email);
  const user = await Users.create({
    name: "DB User",
    role: "ORGANIZER",
    ...overrides,
    email,
    password: await hashPassword(password),
  });
  return { user, email, password };
};

export const findUser = async (email) => (await Users.where({ email }).first()) ?? null;

// ---- JWT / cookies ----
export const tokenFor = (id, { secret = process.env.JWT_SECRET, ...options } = {}) =>
  jwt.sign({ id }, secret, { expiresIn: "1h", ...options });

export const getSetCookie = (res, name) =>
  (res.headers["set-cookie"] ?? []).find((c) => c.startsWith(`${name}=`));

export const cookieValue = (setCookie) =>
  setCookie.split(";")[0].split("=").slice(1).join("=");