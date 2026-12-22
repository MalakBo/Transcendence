export function validateAdmin(body = {})
{
  const { name, email, password } = body;

  if (typeof name !== "string" || typeof email !== "string" ||
      typeof password !== "string")
    return "name, email, password";

  if (!process.env.JWT_SECRET?.trim())
    return "token is missing";

  if (name.trim() === "")
    return "name is required";

  const cleanEmail = email.trim();
  if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
    return "invalid email";

  if (password.length < 8)
    return "password must be at least 8 charcters";

  return null;
}