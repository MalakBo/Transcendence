import jwt from "jsonwebtoken"
import { db } from "./auth.config.db.js";
import bcrypt from "bcryptjs";

const Users = db.orm.public.User;
const SIGNUP_ROLES = ["ORGANIZER", "PROVIDER"];

export function normalizeEmail(email)
{
  return String(email ?? "").trim().toLowerCase();
}

export function findUserByEmail(email)
{
  return Users.where({ email: normalizeEmail(email) }).first();
}

export function findUserById(id)
{
  return Users.where({ id }).first();
}

export async function hashPassword(password)
{
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export function validateSignup(body = {})
{
  const { name, email, password, role } = body;

  if (typeof name !== "string" || typeof email !== "string" ||
      typeof password !== "string" || typeof role !== "string")
    return "name, email, password and role are required";

  if (!SIGNUP_ROLES.includes(role))
    return "role must be ORGANIZER or PROVIDER";

  if (name.trim() === "")
    return "name is required";

  const cleanEmail = email.trim();
  if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
    return "invalid email";

  if (password.length < 8)
    return "password must be at least 8 charcters";

  return null;
}

export function isUniqueViolation(error)
{
  const codes = [error?.code, error?.cause?.code, error?.meta?.code];
  return codes.includes("23505") || codes.includes("P2002");
}

export const generateToken = (userId, res) => {
    const payload = {id: userId};
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN  || "7d",
    });
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: (1000 * 60 * 60 * 24) * 7,
    });
    return token;
};
