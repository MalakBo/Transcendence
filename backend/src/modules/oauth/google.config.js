import passport from "passport";
import { Strategy } from "passport-google-oauth20";
import { Users, findUserByEmail } from "../auth/auth.service.js";
import { SIGNUP_ROLES, normalizeEmail } from "../auth/auth.utils.js";

const googleOptions = {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    passReqToCallback: true,
}

async function handleGoogleLogin(req, accessToken, refreshToken, profile, done)
{
    try
    {
        if (!profile.emails || !profile.emails[0])
            return done(null, false);

        const email = normalizeEmail(profile.emails[0].value);
        if (!email)
            return done(null, false);

        const existingUser = await findUserByEmail(email);
        if (existingUser && !existingUser.isActive)
            return done(null, false);
        if (existingUser)
        {
            const { password, ...safeUser } = existingUser;
            return done(null, safeUser);
        }
        const role = req.cookies?.userRole;
        if (!SIGNUP_ROLES.includes(role))
            return done(null, false);

        const newUser = await Users.create({
            name: profile.displayName,
            email: email,
            password: null,
            role: role,
        });
        return done(null, newUser);
    }catch(error)
    {
        return done(error);
    }
}

passport.use(new Strategy(googleOptions, handleGoogleLogin));