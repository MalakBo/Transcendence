import { db } from "../../prisma/db.ts";
import { findUserByEmail } from "../auth/auth.service.js";
import { normalizeEmail, hashPassword } from "../auth/auth.utils.js";


const Users = db.orm.public.User;

const ALLOWED_ROLES = ["ORGANIZER", "PROVIDER"];

const USER_FIELDS = [
    "id",
    "name",
    "email",
    "phone",
    "avatarUrl",
    "role",
    "isActive",
    "createdAt",
    "updatedAt"
];

const DELETE_DEPENDENCIES = [
    { model: "Event", field: "organizerId" },
    { model: "ProviderProfile", field: "userId" },
    { model: "Message", field: "senderId" },
    { model: "Conversation", field: "userLowId" },
    { model: "Conversation", field: "userHighId" },
    { model: "Friendship", field: "senderId" },
    { model: "Friendship", field: "receiverId" }
];

const DELETE_REASONS = {
    ADMIN: "Administrator accounts cannot be deleted",
    ASSOCIATED_DATA:
        "This user has associated data. Deactivate the account instead."
};

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const isDuplicateEmailError = (error) => {
    return (
        error?.sqlState === "23505" &&
        error?.constraint === "User_email_key"
    );
};

const hasAssociatedData = async (id) => {
    const orm = db.orm.public;

    const dependencies = await Promise.all(
        DELETE_DEPENDENCIES.map(({ model, field }) =>
            orm[model]
                .where({ [field]: id })
                .first()
        )
    );

    return dependencies.some(Boolean);
};

const getUsersWithDependencies = async () => {
    const orm = db.orm.public;

    const results = await Promise.all(
        DELETE_DEPENDENCIES.map(({ model, field }) =>
            orm[model]
                .select(field)
                .all()
        )
    );

    const userIds = new Set();

    results.forEach((records, index) => {
        const { field } = DELETE_DEPENDENCIES[index];

        records.forEach(record => {
            if (record[field]) {
                userIds.add(record[field]);
            }
        });
    });

    return userIds;
};

export const getAllUsers = async () => {
    const [users, usersWithDependencies] = await Promise.all([
        Users.select(...USER_FIELDS).all(),
        getUsersWithDependencies()
    ]);

    return users.map(user => {
        let deleteReason = null;

        if (user.role === "ADMIN") {
            deleteReason = DELETE_REASONS.ADMIN;
        } else if (usersWithDependencies.has(user.id)) {
            deleteReason = DELETE_REASONS.ASSOCIATED_DATA;
        }

        return {
            ...user,
            canDelete: deleteReason === null,
            deleteReason
        };
    });
};

export const getUserById = async (id) => {
    const user = await Users
        .where({ id })
        .select(...USER_FIELDS)
        .first();

    if (!user) {
        throw createError("User not found", 404);
    }

    return user;
};

export const createUser = async (data) => {
    const { name, email, password, role, phone } = data;

    if (typeof name !== "string" || !name.trim()) {
        throw createError("Name is required", 400);
    }

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        throw createError("Invalid email address", 400);
    }

    if (
        typeof password !== "string" ||
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw createError(
            "Password must contain at least 8 characters and at most 72 bytes",
            400
        );
    }

    if (!ALLOWED_ROLES.includes(role)) {
        throw createError("Invalid user role", 400);
    }

    if (phone != null && typeof phone !== "string") {
        throw createError("Invalid phone number", 400);
    }

    const normalizedEmail = normalizeEmail(email);

    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
        throw createError("Email already in use", 409);
    }
    try
    {
        const user = await Users.create({
            name: name.trim(),
            email: normalizedEmail,
            password: await hashPassword(password),
            role,
            phone: phone?.trim() || null,
            isActive: true
        });

        return await getUserById(user.id);
    }
    catch (error)
    {
        if (isDuplicateEmailError(error))
        {
            throw createError("Email already in use", 409);
        }
        throw error;
    }

};

export const updateUser = async (id, data) => {
    const user = await getUserById(id);

    if (user.role === "ADMIN") {
        throw createError(
            "Administrator accounts cannot be modified here",
            403
        );
    }

    const updates = {};

    if (data.name !== undefined) {
        if (
            typeof data.name !== "string" ||
            !data.name.trim()
        ) {
            throw createError("Invalid name", 400);
        }

        updates.name = data.name.trim();
    }

    if (data.email !== undefined) {
        if (
            typeof data.email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
        ) {
            throw createError("Invalid email address", 400);
        }

        const email = normalizeEmail(data.email);
        const existingUser = await findUserByEmail(email);

        if (existingUser && existingUser.id !== id) {
            throw createError("Email already in use", 409);
        }

        updates.email = email;
    }

    if (data.phone !== undefined) {
        if (
            data.phone !== null &&
            typeof data.phone !== "string"
        ) {
            throw createError("Invalid phone number", 400);
        }

        updates.phone = data.phone?.trim() || null;
    }

    if (data.isActive !== undefined) {
        if (typeof data.isActive !== "boolean") {
            throw createError("Invalid account status", 400);
        }

        updates.isActive = data.isActive;
    }

    if (data.role !== undefined) {
        if (!ALLOWED_ROLES.includes(data.role)) {
            throw createError("Invalid user role", 400);
        }

        if (data.role !== user.role) {
            const event = await db.orm.public.Event
                .where({ organizerId: id })
                .first();

            const provider = await db.orm.public.ProviderProfile
                .where({ userId: id })
                .first();

            if (event || provider) {
                throw createError(
                    "Cannot change role while associated events or provider profiles exist",
                    409
                );
            }
        }

        updates.role = data.role;
    }

    if (Object.keys(updates).length === 0) {
        throw createError("No valid fields to update", 400);
    }
    try
    {
        await Users
            .where({ id })
            .update(updates);

        return await getUserById(id);
    }catch(error)
    {
        if(isDuplicateEmailError(error))
        {
            throw createError("Email already in use", 409);
        }
        throw error;
    }
};

export const deleteUser = async (id, adminId) => {
    const user = await getUserById(id);

    if (id === adminId || user.role === "ADMIN") {
        throw createError(
            DELETE_REASONS.ADMIN,
            403
        );
    }

    if (await hasAssociatedData(id)) {
        throw createError(
            DELETE_REASONS.ASSOCIATED_DATA,
            409
        );
    }

    await Users.where({ id }).delete();

    return { id };
};
export const getEditableUser = async (id) => {
    const user = await getUserById(id);

    if (user.role === "ADMIN") {
        throw createError(
            "Administrator accounts cannot be modified here",
            403
        );
    }

    return user;
};

export const updateUserAvatar = async (
    id,
    oldAvatarUrl,
    avatarUrl
) => {
    const user = await getEditableUser(id);

    const updatedUser = await Users
        .where({
            id,
            role: user.role,
            avatarUrl: oldAvatarUrl
        })
        .select(...USER_FIELDS)
        .update({ avatarUrl });

    if (!updatedUser) {
        throw createError(
            "User information changed. Please try again.",
            409
        );
    }

    return updatedUser;
};