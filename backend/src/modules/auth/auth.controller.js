import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Users, findUserByEmail, findUserById } from "./auth.service.js";
import {
  generateToken,
  normalizeEmail,
  validateSignup,
  validateLogin,
  isUniqueViolation,
  hashPassword,
  sendAuthResponse
} from "./auth.utils.js";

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
  sendAuthResponse(res, 201, user);
}

export async function login(req, res)
{
  const validationError = validateLogin(req.body);
  if (validationError)
    return res.status(400).json({ status: "error", message: validationError });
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

  generateToken(user.id, res);
  sendAuthResponse(res, 200, user);
};

export async function logout(req, res) 
{
  res.clearCookie("jwt", { 
    httpOnly: true,
    secure: true,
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
}

export async function me(req, res)
{
  const token = req.cookies.jwt;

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

    return sendAuthResponse(res, 200, user);
  } catch (error) {
    return res.status(200).json({
      status: "success",
      data: { user: null },
    });
  }
};
