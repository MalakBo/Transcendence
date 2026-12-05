export async function createVerificationCode(userId)
{
    if (!userId)
        throw new Error("userId is required");

    const code = generateCode();
    const codeHash = hashCode(userId, code);

    const nowMs = Date.now();
    const ttlMs = config.verification.codeTtlMinutes * 60 * 1000;
    const now = Temporal.Instant.fromEpochMilliseconds(nowMs);
    const expiresAt = Temporal.Instant.fromEpochMilliseconds(nowMs + ttlMs);

    // Placeholder: use your ORM's real transaction API here
    await db.transaction(async (tx) =>
    {
        await tx.orm.public.EmailVerification.where({ userId: userId }).delete();

        await tx.orm.public.EmailVerification.create({
            userId: userId,
            codeHash: codeHash,
            expiresAt: expiresAt,
            attempts: 0,
            lastSentAt: now,
        });
    });

    // Raw code is returned once. Never stored, never logged.
    return { code: code, expiresAt: expiresAt };
}