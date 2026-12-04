import { describe, it, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  api, newAgent, middlewareClient, connect, disconnect, cleanupUsers,
  register, createUser, findUser, signupPayload, tokenFor, uniqueEmail,
  getSetCookie, cookieValue, Users, PASSWORD,
} from "./helpers.js";

const assertNoSecrets = (res) => {
  const body = JSON.stringify(res.body);
  assert.ok(!/password/i.test(body), "response must not contain a password field");
  assert.ok(!body.includes("$2"), "response must not contain a bcrypt hash");
};

const asCookie = (token) => `jwt=${token}`;

describe("Auth", () => {
  before(connect);
  afterEach(cleanupUsers);
  after(async () => {
    await cleanupUsers();
    await disconnect();
  });

  describe("POST /auth/register", () => {
    for (const role of ["ORGANIZER", "PROVIDER"]) {
      it(`registers a ${role}`, async () => {
        const { res, payload } = await register({ role });

        assert.ok([200, 201].includes(res.status), `unexpected status ${res.status}`);
        assert.equal(res.body.status, "success");
        assert.equal(res.body.data.user.email, payload.email);
        assert.equal(res.body.data.user.role, role);
        assert.equal(res.body.data.user.isActive, true);
        assert.equal(typeof res.body.data.token, "string");
        assert.ok(getSetCookie(res, "jwt"), "jwt cookie must be set");
        assertNoSecrets(res);
        assert.ok(await findUser(payload.email), "user must exist in the DB");
      });
    }

    it("rejects ADMIN registration and creates nothing", async () => {
      const { res, payload } = await register({ role: "ADMIN" });

      assert.equal(await findUser(payload.email), null);
      assert.equal(res.status, 400);
    });

    it("rejects a duplicate email with 409", async () => {
      const first = await register();
      const { res } = await register({ email: first.payload.email });

      assert.equal(res.status, 409);
      assert.equal(res.body.status, "error");
    });

    it("treats emails as case-insensitive (duplicate with different case -> 409)", async () => {
      const local = uniqueEmail("case");
      await register({ email: local });
      const { res } = await register({ email: local.toUpperCase() });

      assert.equal(res.status, 409);
    });

    it("lets a user registered with a mixed-case email log in", async () => {
      const email = `Mixed-${uniqueEmail("case")}`;
      await register({ email });
      const res = await api().post("/auth/login").send({ email, password: PASSWORD });

      assert.equal(res.status, 200);
    });

    const invalidBodies = {
      "missing name": { name: undefined },
      "missing email": { email: undefined },
      "missing password": { password: undefined },
      "missing role": { role: undefined },
      "unknown role": { role: "SUPERHERO" },
      "malformed email": { email: "not-an-email" },
    };
    for (const [label, overrides] of Object.entries(invalidBodies)) {
      it(`rejects ${label} with 400`, async () => {
        const { res, payload } = await register(overrides);

        assert.equal(res.status, 400);
        assert.equal(res.body.status, "error");
        assert.equal(await findUser(payload.email), null);
      });
    }

    it("rejects an empty body with 400", async () => {
      const res = await api().post("/auth/register").send({});
      assert.equal(res.status, 400);
    });

    it("stores a bcrypt hash, never the plain password", async () => {
      const { payload } = await register();
      const row = await findUser(payload.email);

      assert.notEqual(row.password, payload.password);
      assert.match(row.password, /^\$2[aby]\$/);
      assert.ok(await bcrypt.compare(payload.password, row.password));
    });
  });

  describe("POST /auth/login", () => {
    it("logs in with valid credentials", async () => {
      const { user, email, password } = await createUser();
      const res = await api().post("/auth/login").send({ email, password });

      assert.equal(res.status, 200);
      assert.equal(res.body.status, "success");
      assert.equal(res.body.data.user.id, user.id);
      assert.equal(res.body.data.user.email, email);
      assert.equal(typeof res.body.data.token, "string");
      assertNoSecrets(res);
    });

    it("sets a correct JWT cookie", async () => {
      const { user, email, password } = await createUser();
      const res = await api().post("/auth/login").send({ email, password });
      const cookie = getSetCookie(res, "jwt");

      assert.ok(cookie, "jwt cookie must be set");
      assert.equal(cookieValue(cookie), res.body.data.token);
      assert.match(cookie, /HttpOnly/i);
      assert.match(cookie, /SameSite=Lax/i);
      assert.match(cookie, /Path=\//i);
      assert.match(cookie, /Max-Age=604800/i);
      assert.doesNotMatch(cookie, /Secure/i); // only in production
      assert.equal(jwt.verify(cookieValue(cookie), process.env.JWT_SECRET).id, user.id);
    });

    it("logs in with an email written in a different case", async () => {
      const { email, password } = await createUser();
      const res = await api().post("/auth/login").send({ email: email.toUpperCase(), password });

      assert.equal(res.status, 200);
    });

    it("rejects a wrong password with 401 and sets no cookie", async () => {
      const { email } = await createUser();
      const res = await api().post("/auth/login").send({ email, password: "wrong-password" });

      assert.equal(res.status, 401);
      assert.equal(getSetCookie(res, "jwt"), undefined);
    });

    it("rejects an unknown email with 401", async () => {
      const res = await api().post("/auth/login").send({ email: uniqueEmail("ghost"), password: PASSWORD });

      assert.equal(res.status, 401);
    });

    it("returns the same error body for wrong password and unknown email", async () => {
      const { email } = await createUser();
      const wrongPassword = await api().post("/auth/login").send({ email, password: "wrong-password" });
      const unknownEmail = await api().post("/auth/login").send({ email: uniqueEmail("ghost"), password: PASSWORD });

      assert.equal(wrongPassword.status, unknownEmail.status);
      assert.deepEqual(wrongPassword.body, unknownEmail.body);
    });

    it("rejects a missing password without crashing (no 5xx)", async () => {
      const { email } = await createUser();
      const res = await api().post("/auth/login").send({ email });

      assert.ok([400, 401].includes(res.status), `got ${res.status}`);
    });

    it("rejects an empty body without crashing (no 5xx)", async () => {
      const res = await api().post("/auth/login").send({});

      assert.ok([400, 401].includes(res.status), `got ${res.status}`);
    });

    it("rejects an inactive user with 403 and sets no cookie", async () => {
      const { email, password } = await createUser({ isActive: false });
      const res = await api().post("/auth/login").send({ email, password });

      assert.equal(res.status, 403);
      assert.equal(getSetCookie(res, "jwt"), undefined);
    });
  });

  describe("protect middleware", () => {
    const client = middlewareClient();

    it("accepts a valid JWT cookie and strips the password from req.user", async () => {
      const { user } = await createUser();
      const res = await client.get("/protected").set("Cookie", asCookie(tokenFor(user.id)));

      assert.equal(res.status, 200);
      assert.equal(res.body.user.id, user.id);
      assertNoSecrets(res);
    });

    it("accepts a valid Bearer token", async () => {
      const { user } = await createUser();
      const res = await client.get("/protected").set("Authorization", `Bearer ${tokenFor(user.id)}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.user.id, user.id);
    });

    it("rejects a request without a token", async () => {
      const res = await client.get("/protected");

      assert.equal(res.status, 401);
      assert.equal(res.body.status, "error");
    });

    it("rejects a malformed token", async () => {
      const res = await client.get("/protected").set("Cookie", asCookie("not.a.jwt"));
      assert.equal(res.status, 401);
    });

    it("rejects a token signed with another secret", async () => {
      const { user } = await createUser();
      const res = await client.get("/protected").set("Cookie", asCookie(tokenFor(user.id, { secret: "other-secret" })));

      assert.equal(res.status, 401);
    });

    it("rejects an expired token", async () => {
      const { user } = await createUser();
      const res = await client.get("/protected").set("Cookie", asCookie(tokenFor(user.id, { expiresIn: -10 })));

      assert.equal(res.status, 401);
    });

    it("rejects a valid token whose user no longer exists", async () => {
      const { user, email } = await createUser();
      const token = tokenFor(user.id);
      await Users.where({ email }).delete();
      const res = await client.get("/protected").set("Cookie", asCookie(token));

      assert.equal(res.status, 401);
    });

    it("rejects an inactive user", async () => {
      const { user } = await createUser({ isActive: false });
      const res = await client.get("/protected").set("Cookie", asCookie(tokenFor(user.id)));

      assert.equal(res.status, 401);
    });

    it("rejects a user deactivated after the token was issued", async () => {
      const { user } = await createUser();
      const token = tokenFor(user.id);
      await Users.where({ id: user.id }).update({ isActive: false });
      const res = await client.get("/protected").set("Cookie", asCookie(token));

      assert.equal(res.status, 401);
    });

    it("authorizeRoles: 403 for the wrong role, 200 for the right one", async () => {
      const organizer = await createUser({ role: "ORGANIZER" });
      const provider = await createUser({ role: "PROVIDER" });

      const denied = await client.get("/provider-only").set("Cookie", asCookie(tokenFor(organizer.user.id)));
      const allowed = await client.get("/provider-only").set("Cookie", asCookie(tokenFor(provider.user.id)));

      assert.equal(denied.status, 403);
      assert.equal(allowed.status, 200);
    });

    it("authorizeRoles: 401 when unauthenticated", async () => {
      const res = await client.get("/provider-only");
      assert.equal(res.status, 401);
    });
  });

  describe("POST /auth/logout", () => {
    it("logs out and clears the jwt cookie", async () => {
      const agent = newAgent();
      await register({}, agent);
      const res = await agent.post("/auth/logout");
      const cookie = getSetCookie(res, "jwt");

      assert.equal(res.status, 200);
      assert.equal(res.body.status, "success");
      assert.equal(res.body.data.user, null);
      assert.equal(res.body.data.token, null);
      assert.ok(cookie, "logout must send a Set-Cookie for jwt");
      assert.equal(cookieValue(cookie), "");
      assert.match(cookie, /Expires=Thu, 01 Jan 1970/i);
      assert.match(cookie, /Path=\//i);
    });

    it("ends the session: /auth/me no longer returns the user", async () => {
      const agent = newAgent();
      await register({}, agent);
      assert.ok((await agent.get("/auth/me")).body.data.user, "precondition: logged in");

      await agent.post("/auth/logout");
      const me = await agent.get("/auth/me");

      assert.equal(me.body.data.user, null);
    });

    it("succeeds even when nobody is logged in", async () => {
      const res = await api().post("/auth/logout");
      assert.equal(res.status, 200);
    });
  });

  describe("GET /auth/me", () => {
    it("returns the authenticated user without password or token", async () => {
      const agent = newAgent();
      const { payload } = await register({ role: "PROVIDER" }, agent);
      const res = await agent.get("/auth/me");

      assert.equal(res.status, 200);
      assert.equal(res.body.data.user.email, payload.email);
      assert.equal(res.body.data.user.role, "PROVIDER");
      assert.equal(res.body.data.token, null);
      assertNoSecrets(res);
    });

    it("works after a normal login", async () => {
      const { email, password, user } = await createUser();
      const agent = newAgent();
      await agent.post("/auth/login").send({ email, password });
      const res = await agent.get("/auth/me");

      assert.equal(res.status, 200);
      assert.equal(res.body.data.user.id, user.id);
    });

    it("rejects a request without a cookie", async () => {
      const res = await api().get("/auth/me");

      assert.equal(res.status, 401);
      assert.ok(!res.body.data?.user, "no user data may be returned");
    });

    it("rejects an invalid token", async () => {
      const res = await api().get("/auth/me").set("Cookie", asCookie("garbage"));

      assert.equal(res.status, 401);
      assert.ok(!res.body.data?.user);
    });

    it("rejects an inactive user", async () => {
      const { user } = await createUser({ isActive: false });
      const res = await api().get("/auth/me").set("Cookie", asCookie(tokenFor(user.id)));

      assert.equal(res.status, 401);
      assert.ok(!res.body.data?.user);
    });
  });
});