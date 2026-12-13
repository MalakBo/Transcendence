import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs";

export const SIGNUP_ROLES = ["ORGANIZER", "PROVIDER"];

export function normalizeEmail(email)
{
  return String(email ?? "").trim().toLowerCase();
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
  return ["23505", "P2002"].includes(error?.code);
}

export function generateToken(userId, res)
{
    const Time = Number(process.env.JWT_EXPIRES_IN) || 7;
    const payload = {id: userId};
    const token = jwt.sign(payload,
        process.env.JWT_SECRET, {
        expiresIn:  `${Time}d`,
    });
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: (1000 * 60 * 60 * 24) * Time,
    });
    return token;
};

export function sendAuthResponse(res, status, user)
{
  res.status(status).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    },
  });
}