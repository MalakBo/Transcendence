import { db } from "../../prisma/db.ts";
import { normalizeEmail } from "./auth.utils.js";

export const Users = db.orm.public.User;

export function findUserByEmail(email)
{
  return Users.where({ email: normalizeEmail(email) }).first();
}

export function findUserById(id)
{
  return Users.where({ id }).first();
}