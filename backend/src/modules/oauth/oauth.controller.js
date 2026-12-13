import passport from "passport";
import { generateToken } from "../auth/auth.utils.js";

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
        page = "/provider/home";
    else if (role == "ORGANIZER")
        page = "/organizer/home";
    else
        return res.redirect(`${process.env.FRONTEND_URL}/profile/login`);
    return res.redirect(`${process.env.FRONTEND_URL}${page}`);
}