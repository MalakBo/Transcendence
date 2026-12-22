import { db } from "../../prisma/db.ts";
import { hashPassword, normalizeEmail } from "../auth/auth.utils.js";
import { validateAdmin } from "./seedAdmin.utils.js";
import { findUserByEmail} from "../auth/auth.service.js";

const Users = db.orm.public.User;

export async function seedAdmin()
{
  const name = (process.env.ADMIN_NAME ?? "").trim();
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD ?? "";
  
  const error = validateAdmin({ name, email, password});
  if (error) {
    console.error(`[seed] Admin not created: ${error}. Fix ADMIN_* in .env`);
    return null;
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.role === "ADMIN")
      return existing;
    throw new Error(`[seed] ${email} is already used by a non-admin account`);
  }
    const admin = await Users.create({
    name,
    email,
    password: await hashPassword(password),
    role: "ADMIN",
    isActive: true,
  });
  return admin;
};
