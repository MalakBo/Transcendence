import { db } from "./auth.config.db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  generateToken,
  normalizeEmail,
  validateSignup,
  isUniqueViolation,
  hashPassword,
  findUserByEmail,
  findUserById
} from "./auth.utils.js";

const Users = db.orm.public.User;

const sendAuthResponse = (res, status, user, token) =>
  res.status(status).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
      token,
    },
  });

export async function register(req, res)
{
  const validationError = validateSignup(req.body);
  if (validationError)
    return res.status(400).json({ status: "error", message: validationError });

  const { name, password, role } = req.body;
  const email = normalizeEmail(req.body.email);

  if (await findUserByEmail(email))
    return res.status(409).json({ status: "error", message: "User already exists with this mail" });

  let user;
  try
  {
    user = await Users.create({
      name: name.trim(),
      email,
      password: await hashPassword(password),
      role
    });
  }
  catch (error)
  {
    if (isUniqueViolation(error))
      return res.status(409).json({ status: "error", message: "User already exists with this mail" });
    throw error;
  }

  generateToken(user.id, res);
  sendAuthResponse(res, 201, user, null);
}

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);
  const isPasswordValid = user && (await bcrypt.compare(password, user.password));

  if (!isPasswordValid) {
    return res.status(401).json({
      status: "error",
      message: "invalid email or password"
    });
  }
  if (!user.isActive){
    return res.status(403).json({
      status: "error",
      message: "You don't have the right to access"
    });
  }

  const token = generateToken(user.id, res);
  sendAuthResponse(res, 200, user, token);
};

/* Logout */
const logout = async (req, res) => {
  res.clearCookie("jwt", { 
    httpOnly: true,
    secure: process.env.NODE_ENV == "production",
    sameSite: "strict",
    path: "/",
  });

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
    data: {
      user: null,
      token: null,
    },
  });
};

/* me */
const me = async (req, res) => {
  const token = req.cookies.jwt;

  // No cookie: nobody is logged in
  if (!token) {
    return res.status(200).json({
      status: "success",
      data: { user: null },
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(200).json({
        status: "success",
        data: { user: null },
      });
    }

    return sendAuthResponse(res, 200, user, null);
  } catch (error) {
    return res.status(200).json({
      status: "success",
      data: { user: null },
    });
  }
};

export {login, logout, me };