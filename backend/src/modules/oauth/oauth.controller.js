import passport from "passport";
import { generateToken } from "../auth/auth.utils.js";

export function saveRole(req, res, next)
{
    if (req.query.role)
    {
        res.cookie("role", req.query.role, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 5 * 60 * 1000,
        });
    } else {
        res.clearCookie("role");
    }
    next();
}

export function redirectToGoogle(req, res, next)
{
    const options = {
        scope: ["profile", "email"],
        session: false,
    };

    const googleRedirect = passport.authenticate("google", options);
    googleRedirect(req, res, next);
}

export function checkGoogleLogin(req, res, next)
{
    const options = {
        session: false,
    };

    const googleCheck = passport.authenticate("google", options);
    googleCheck(req, res, next);
}

export function finishGoogleLogin(req, res)
{
    res.clearCookie("userRole");
    generateToken(req.user.id, res);

    const role = req.user.role;
    req.user.isActive = true;
    let page;

    console.log("google callback reached:", req.user);
    if (role === "PROVIDER")
        page = "/events";
    else if (role == "ORGANIZER")
        page = "/services";
    else
        return res.redirect(`${process.env.FRONTEND_URL}/login`);
    return res.redirect(`${process.env.FRONTEND_URL}${page}`);
}