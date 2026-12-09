import passport from "passport";
import { Strategy } from "passport-google-oauth20";
import { db } from "../auth/auth.config.db";
import { findUserByEmail, normalizeEmail } from "../auth/auth.utils";

const Users= db.orm.public.User;
const Roles = ["ORGANIZER", "PROVIDER"];

const googleOptions = {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    passReqToCallback: true,
}

async function handleGoogleLogin(req, accessToken, refreshToken, profile, done)
{
    console.log("google profile:", profile.emails?.[0]?.value, "role cookie:", req.cookies.userRole);
    try
    {
        if (!profile.emails || !profile.emails[0])
            return done(null, false);

        const email = normalizeEmail(profile.emails[0].value);
        if (!email)
            return done(null, false);

        const existingUser = await findUserByEmail(email);
        if (existingUser)
            return done(null, existingUser);

        const role = req.cookies.userRole;
        if (!Roles.includes(role))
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