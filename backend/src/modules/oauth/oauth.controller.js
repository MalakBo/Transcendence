import passport from "passport";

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
    res.clearCookie("role");
    res.json({ message: "Logged in" });
}