import { db } from "../../prisma/db.ts";

export async function findProviderById(id) {
  const provider = await db.orm.public.ProviderProfile.where({ id })
    .select("id", "userId", "businessName", "description", "location", "websiteUrl", "logoUrl", "coverUrl", "verified")
    .first();
  return provider;
}
export async function findProviderByUserId(userId) {
  const provider = await db.orm.public.ProviderProfile
  .where({ userId })
  .select(
    "id",
    "userId",
    "businessName",
    "description",
    "location",
    "websiteUrl",
    "logoUrl",
    "coverUrl",
    "verified"
  )
  .first();
  return provider;
}
export async function createProviderProfile(userId, data) {
  const user = await db.orm.public.User.where({ id: userId })
    .select("id", "role")
    .first();
  if (!user) {
    return { status: "user_not_found" };
  }
  if (user.role !== "PROVIDER") {
    return { status: "wrong_role" };
  }
  const existingProvider = await db.orm.public.ProviderProfile.where({ userId })
    .select("id")
    .first();
  if (existingProvider) {
    return { status: "already_exists" };
  }
  //hm
  const newProvider = await db.orm.public.ProviderProfile.create({
  userId: userId,
  businessName: data.businessName,
  description: data.description,
  location: data.location,
  websiteUrl: data.websiteUrl,
});
  return { status: "success", provider: newProvider };
}
export async function initializeProviderProfile(userId) {
    const existingProvider = await findProviderByUserId(userId);
    if (existingProvider) {
        return {
            status: "success",
            provider: existingProvider,
        };
    }
    const user = await db.orm.public.User
        .where({ id: userId })
        .select("id", "name", "role")
        .first();
    
    if (!user) {
        return { status: "user_not_found" };
    }

    if (user.role !== "PROVIDER") {
        return { status: "wrong_role" };
    }

    try {
        const result = await createProviderProfile(userId, {
            businessName: user.name?.trim() || "New provider",
            location: "",
            description: null,
            websiteUrl: null,
        });

        if (result.status === "already_exists") {
            const provider = await findProviderByUserId(userId);

            if (provider) {
                return {
                    status: "success",
                    provider,
                };
            }
        }
        return result;

    } catch (error) {
        const provider = await findProviderByUserId(userId);
        if (provider) {
            return {
                status: "success",
                provider,
            };
        }
        throw error;
    }
}
export async function updateProviderProfile(providerId, userId, data) {
  const provider = await db.orm.public.ProviderProfile.where({ id: providerId })
    .select("id", "userId")
    .first();
    if(!provider) {
      return { status: "not_found" };
    }
    if(provider.userId !== userId) {
      return { status: "forbidden" };
    }
    const allowedFields = ["businessName", "description", "location", "websiteUrl"];
    const updateData = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(data, field)) {
        updateData[field] = data[field];
      }
    }
    if (Object.keys(updateData).length === 0) {
      return { status: "invalid_input" };
    }
    const updatedProvider = await db.orm.public.ProviderProfile.where({ id: providerId, userId: userId })
      .select("id", "businessName", "description", "location", "websiteUrl", "logoUrl", "coverUrl", "verified")
      .update(updateData);
    if(!updatedProvider) {
      return { status: "not_found" };
    }
    if(Object.hasOwn(updateData, "businessName")) {
      await db.orm.public.User
        .where({ id: userId })
        .update({
          name: updatedProvider.businessName,
        });
    }
    return { status: "success", provider: updatedProvider };
}
// offset : how many data to skip before starting to fetch the next data.
// limit : how many data to fetch in one request.
// all : fetch all data.
// slice : to get the data from the array (0 to limit).
