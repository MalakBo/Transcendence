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
        failureRedirect: `${process.env.FRONTEND_URL}/notAllowed`,
    };

    const googleCheck = passport.authenticate("google", options);
    googleCheck(req, res, next);
}

export function finishGoogleLogin(req, res)
{
    res.clearCookie("userRole");
    generateToken(req.user.id, res);

    const role = req.user.role;
    let page;
    if (role === "PROVIDER")
        page = "/provider/home";
    else if (role == "ORGANIZER")
        page = "/organizer/home";
    else if (role == "ADMIN")
        page = "/admin/users";
    else
        return res.redirect(`${process.env.FRONTEND_URL}/profile/login`);
    return res.redirect(`${process.env.FRONTEND_URL}${page}`);
}