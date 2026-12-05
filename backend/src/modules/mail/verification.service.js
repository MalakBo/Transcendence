import crypto from "crypto";
import { config } from "../../config.js";
import { db } from "../auth/auth.config.db.js";
import { sendEmail } from "./mailer.js";
import { verifyEmail } from "../mail/verify.email.template.js";
import { messages } from "../chat/chat.controller.js";

const sendLog = new Map();

export function generateCode()
{
    const number = crypto.randomInt(0, 1000000);
    const code = String(number).padStart(6, "0");
    return code;
}

export function hashCode(code)
{
    const hmac = crypto.createHmac("sha256", config.verification.hmacSecret);
    hmac.update(code);
    const hash = hmac.digest("hex");
    return hash;
}

export function compareCode(typedCode, storedHash)
{
    const typedHash = hashCode(String(typedCode));

    const typedBuffer = Buffer.from(typedHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (typedBuffer.length !== storedBuffer.length)
        return false;

    return crypto.timingSafeEqual(typedBuffer, storedBuffer);
}

export async function verifyCode(userId, typedCode)
{
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (user && user.emailVerified === true)
        return { status: true };

    const record = await db.orm.public.EmailVerification.where({ userId }).first();
    if (!record)
        return { status: false, message: "Invalid or expired code" };

    const isExpired = record.expiresAt.epochMilliseconds < Date.now();
    const tooManyTries = record.attempts >= config.verification.maxAttempts;
    if (isExpired || tooManyTries)
    {
        await db.orm.public.EmailVerification.where({ userId: userId }).delete();
        return {status: false, message: "code expired, or u pass the attemps"};
    }

    await db.orm.public.EmailVerification
        .where({ userId: userId })
        .update({ attempts: record.attempts + 1 });

    if (!compareCode(typedCode, record.codeHash))
        return {status: false, message: "wrong code"};

    const now = Temporal.Instant.fromEpochMilliseconds(Date.now());
    await db.orm.public.User.where({ id: userId }).update({ emailVerified: true, emailVerifiedAt: now });
    await db.orm.public.EmailVerification.where({ userId: userId }).delete();

    return { status: true };
}

export async function resendVerification(email)
{
    const cleanEmail = String(email).trim().toLocaleLowerCase();

    const user = await db.orm.public.User.where({ email: cleanEmail }).first();
    if (!user || user.emailVerified === true)
        return { status: "If this email exists, a code has been sent" };

    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    let log = sendLog.get(user.id);
    if (!log || now - log.windowStart >= oneHour)
        log = { count: 0, windowStart: now };

    if (log.count >= config.verification.maxSendsPerHour)
    {
        const secondsLeft = Math.ceil((log.windowStart + oneHour - now) / 1000);
        return { status: false, httpStatus: 429, message: "Too many request", secondsLeft: secondsLeft };
    }

    const result = await sendVerification(user.id);
    if (result.message === "cooldown")
        return { status: false, httpStatus: 429, message: "Please wait", secondsLeft: result.secondsLeft };

    if (result.status === true)
    {
        log.count = log.count + 1;
        sendLog.set(user.id, log);
    }

    return { status: true, message: "If this email exists, a code has been sent" };
}

export async function createVerificationCode(userId)
{
    const code = generateCode();
    const codeHash = hashCode(code);

    const now = Date.now();
    const tenMinutes = config.verification.codeTtlMinutes * 60 * 1000;
    const expiresAtTime = now + tenMinutes;

    const lastSentAt = Temporal.Instant.fromEpochMilliseconds(now);
    const expiresAt = Temporal.Instant.fromEpochMilliseconds(expiresAtTime);

    await db.orm.public.EmailVerification.where({ userId: userId }).delete();
    await db.orm.public.EmailVerification.create({
        userId: userId,
        codeHash: codeHash,
        expiresAt: expiresAt,
        attempts: 0,
        lastSentAt: lastSentAt,
    });
    return { code: code, expiresAt: expiresAt };
}

export async function sendVerification(userId)
{
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (!user)
        return { status: false, message: "User not found" };

    if (user.emailVerified === true)
        return { status: false, message: "Already verified" };

    const existing = await db.orm.public.EmailVerification.where({ userId: userId }).first();

    if (existing)
    {
        const secondsSinceLast = (Date.now() - existing.lastSentAt.epochMilliseconds) / 1000;
        const cooldown = config.verification.resendCooldownSeconds;
        if (secondsSinceLast < cooldown)
            return { status: false, message: "cooldown", secondsLeft: Math.ceil(cooldown - secondsSinceLast) };
    }

    const { code } = await createVerificationCode(userId);
    const message = verifyEmail({
        name: user.name,
        code: code,
        ttlMinutes: config.verification.codeTtlMinutes,
    });

    const result = await sendEmail(user.email, message.subject, message.text, message.html);

    if (!result.ok)
    {
        await db.orm.public.EmailVerification.where({ userId: userId }).delete();
        return { status: false, message: "Email failed", error: result.error };
    }

    return { status: true };
}
