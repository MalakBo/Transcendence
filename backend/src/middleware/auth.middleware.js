import jwt from "jsonwebtoken";
import { findUserById } from "../modules/auth/auth.service.js";

function getToken(req) 
{
  return req.cookies?.jwt || null;
}

export async function protect(req, res, next)
{
  try {
    const token = getToken(req);
    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Not authenticated"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        status: "error",
        message: "Not authenticated"
      });
    }

    const { password, ...safeUser } = user;
    req.user = safeUser;
    next();

  } catch (err) {
    return res.status(401).json({ 
      status: "error",
      message: "Not authenticated"
    });
  }
}

export function authorizeRoles(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Not authenticated"
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You don't have the right to access"
      });
    }

    next();
  };
}