import "dotenv/config";

const missing = [];
const invalid = [];

function str(name)
{
    const value = process.env[name]?.trim();
    if (!value)
    {
        missing.push(name);
        return "";
    }
    return value;
}

function posInt(name)
{
    const raw = str(name);
    if (!raw)
        return 0;
    const n = Number(raw);
    if (!Number.isInteger(n) || n <= 0)
    {
        invalid.push(`${name} must be a positive integer (got "${raw}")`);
        return 0;
    }
    return n;
}

function bool(name)
{
    const raw = str(name).toLowerCase();
    if(raw && raw !== "true" && raw !== "false")
    {
        invalid.push(`${name} must be "true" or "false" (got "${raw}")`);
    }
    return raw === "true";
}

export const config = {
    smtp: {
        host: str("SMTP_HOST"),
        port: posInt("SMTP_PORT"),
        secure: bool("SMTP_SECURE"),
        user: str("SMTP_USER"),
        pass: str("SMTP_PASS"),
        from: str("MAIL_FROM"),
    },
    appUrl: str("APP_URL"),
    verification: {
        codeTtlMinutes: posInt("VERIFICATION_CODE_TTL_MINUTES"),
        maxAttempts: posInt("VERIFICATION_MAX_ATTEMPTS"),
        resendCooldownSeconds: posInt("VERIFICATION_RESEND_COOLDOWN_SECONDS"),
        hmacSecret: str("VERIFICATION_HMAC_SECRET"),
        maxSendsPerHour: str("MAX_SENDS_PER_HOUR")
    },
};

if (missing.length || invalid.length) {
  const lines = [
    ...missing.map((n) => `  - ${n} is missing`),
    ...invalid.map((m) => `  - ${m}`),
  ];
  throw new Error(`Invalid environment configuration:\n${lines.join("\n")}`);
}