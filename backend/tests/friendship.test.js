import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const API = process.env.API_URL ?? "http://localhost:3000";
const AUTH = process.env.AUTH_PATH ?? "/auth";
const FRIENDSHIPS = process.env.FRIENDSHIPS_PATH ?? "/friendships";
const RUN = Date.now();
const PASSWORD = "Test1234!";

async function call(path, { method = "GET", body, cookie } = {}) {
    const res = await fetch(`${API}${path}`, {
        method,
        headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
        body: body && JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { json = text; }
    return { status: res.status, body: json, res };
}

const sessionCookie = (res) =>
    res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

async function createUser(label, role) {
    const email = `${label}.${RUN}@friendship.test`;
    await call(`${AUTH}/register`, {
        method: "POST",
        body: { name: `${label}-${RUN}`, email, password: PASSWORD, role },
    });
    const login = await call(`${AUTH}/login`, {
        method: "POST",
        body: { email, password: PASSWORD },
    });
    assert.equal(login.status, 200, `login failed for ${label}: ${JSON.stringify(login.body)}`);
    const cookie = sessionCookie(login.res);
    const me = await call(`${AUTH}/me`, { cookie });
    return { cookie, id: me.body?.user?.id ?? me.body?.id, role };
}

const send = (from, to) =>
    call(FRIENDSHIPS, { method: "POST", cookie: from.cookie, body: { receiverId: to.id } });
const pending = (user) => call(`${FRIENDSHIPS}/pending`, { cookie: user.cookie });
const accept = (user, id) =>
    call(`${FRIENDSHIPS}/${id}/accept`, { method: "PATCH", cookie: user.cookie });
const remove = (user, id) =>
    call(`${FRIENDSHIPS}/${id}`, { method: "DELETE", cookie: user.cookie });

const expectStatus = (r, code) =>
    assert.equal(r.status, code, `expected ${code}, got ${r.status}: ${JSON.stringify(r.body)}`);

let o1, o2, p1, p2;
let friendshipId;

before(async () => {
    [o1, o2, p1, p2] = await Promise.all([
        createUser("org1", "ORGANIZER"),
        createUser("org2", "ORGANIZER"),
        createUser("prov1", "PROVIDER"),
        createUser("prov2", "PROVIDER"),
    ]);
});

describe("POST / (send request)", () => {
    it("401 without a session", async () => {
        const r = await call(FRIENDSHIPS, { method: "POST", body: { receiverId: p1.id } });
        expectStatus(r, 401);
    });

    it("201 organizer -> provider, status PENDING", async () => {
        const r = await send(o1, p1);
        expectStatus(r, 201);
        assert.equal(r.body.status, "PENDING");
        assert.equal(r.body.senderId, o1.id);
        assert.equal(r.body.receiverId, p1.id);
        friendshipId = r.body.id;
    });

    it("409 duplicate request", async () => {
        expectStatus(await send(o1, p1), 409);
    });

    it("409 reverse request (provider -> organizer)", async () => {
        expectStatus(await send(p1, o1), 409);
    });

    it("403 organizer -> organizer", async () => {
        expectStatus(await send(o1, o2), 403);
    });

    it("403 provider -> provider", async () => {
        expectStatus(await send(p1, p2), 403);
    });

    it("400 to yourself", async () => {
        expectStatus(await send(o1, o1), 400);
    });

    it("404 unknown user", async () => {
        expectStatus(await send(o1, { id: randomUUID() }), 404);
    });

    it("400 missing receiverId (needs input validation)", { todo: true }, async () => {
        const r = await call(FRIENDSHIPS, { method: "POST", cookie: o1.cookie, body: {} });
        expectStatus(r, 400);
    });

    it("400 receiverId is not a uuid (needs input validation)", { todo: true }, async () => {
        expectStatus(await send(o1, { id: "not-a-uuid" }), 400);
    });
});

describe("GET /pending", () => {
    it("sender sees the request in `sent` with the receiver", async () => {
        const r = await pending(o1);
        expectStatus(r, 200);
        const item = r.body.sent.find((f) => f.id === friendshipId);
        assert.ok(item, "request missing from sent");
        assert.equal(item.receiver?.id, p1.id);
        assert.equal(r.body.received.length, 0);
    });

    it("receiver sees the request in `received` with the sender", async () => {
        const r = await pending(p1);
        expectStatus(r, 200);
        const item = r.body.received.find((f) => f.id === friendshipId);
        assert.ok(item, "request missing from received");
        assert.equal(item.sender?.id, o1.id);
        assert.equal(r.body.sent.length, 0);
    });

    it("an unrelated user sees nothing", async () => {
        const r = await pending(o2);
        expectStatus(r, 200);
        assert.deepEqual(r.body, { sent: [], received: [] });
    });
});

describe("PATCH /:id/accept", () => {
    it("403 when the sender tries to accept", async () => {
        expectStatus(await accept(o1, friendshipId), 403);
    });

    it("403 when a third party tries to accept", async () => {
        expectStatus(await accept(o2, friendshipId), 403);
    });

    it("404 unknown request", async () => {
        expectStatus(await accept(p1, randomUUID()), 404);
    });

    it("200 receiver accepts, status ACCEPTED", async () => {
        const r = await accept(p1, friendshipId);
        expectStatus(r, 200);
        assert.equal(r.body.status, "ACCEPTED");
    });

    it("409 second accept", async () => {
        expectStatus(await accept(p1, friendshipId), 409);
    });

    it("request is no longer pending for both sides", async () => {
        for (const user of [o1, p1]) {
            const r = await pending(user);
            assert.equal(r.body.sent.length + r.body.received.length, 0);
        }
    });

    it("409 re-sending after being friends", async () => {
        expectStatus(await send(o1, p1), 409);
    });
});

describe("DELETE /:id (remove friend)", () => {
    let pendingId;

    before(async () => {
        const r = await send(o2, p2);
        expectStatus(r, 201);
        pendingId = r.body.id;
    });

    after(async () => {
        await accept(p2, pendingId);
        await remove(p2, pendingId);
    });

    it("409 on a request that is still pending", async () => {
        expectStatus(await remove(o2, pendingId), 409);
    });

    it("404 unknown friendship", async () => {
        expectStatus(await remove(o1, randomUUID()), 404);
    });

    it("403 when a third party tries to remove", async () => {
        expectStatus(await remove(o2, friendshipId), 403);
    });

    it("204 when a participant removes the friendship", async () => {
        expectStatus(await remove(p1, friendshipId), 204);
    });

    it("404 removing it a second time", async () => {
        expectStatus(await remove(p1, friendshipId), 404);
    });

    it("can send a new request after removal", async () => {
        const r = await send(o1, p1);
        expectStatus(r, 201);
        await accept(p1, r.body.id);
        await remove(o1, r.body.id);
    });
});