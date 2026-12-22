import { db } from "../../prisma/db.ts";
import { or } from "@prisma/orm-postgres/orm-client";
import { notifyFriends } from "../notifications/notification.service.js";
import { deleteProviderPhoto } from "./providerPhoto.service.js";

const allowedPricingTypes = [
  "FIXED",
  "PER_HOUR",
  "PER_GUEST",
  "CUSTOM",
];

const editableFields = [
  "categoryId",
  "name",
  "description",
  "price",
  "pricingType",
];

function validateServiceData(data) {
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      return "invalid_name";
    }
  }

  if (
    data.description != null &&
    typeof data.description !== "string"
  ) {
    return "invalid_description";
  }

  if (data.pricingType !== undefined) {
    if (!allowedPricingTypes.includes(data.pricingType)) {
      return "invalid_pricing_type";
    }
  }

  if (data.price !== undefined) {
    if (
      typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0
    ) {
      return "invalid_price";
    }
  }

  return null;
}
async function findProvider(providerId) {
  return db.orm.public.ProviderProfile
    .where({ id: providerId })
    .select("id", "userId")
    .first();
}

async function findCategory(categoryId) {
  return db.orm.public.ServiceCategory
    .where({ id: categoryId })
    .select("id")
    .first();
}

export async function createProviderService(providerId, userId, data) {
  const provider = await findProvider(providerId);
  if (!provider) {
    return { status: "provider_not_found" };
  }

  if (provider.userId !== userId) {
    return { status: "forbidden" };
  }

  if (
    typeof data.categoryId !== "string" ||
    !data.categoryId.trim()
  ) {
    return { status: "invalid_category" };
  }
  const validationError = validateServiceData(data);

  if (validationError) {
    return { status: validationError };
  }

  if (typeof data.name !== "string" || !data.name.trim()) {
    return { status: "invalid_name" };
  }

  if (!allowedPricingTypes.includes(data.pricingType)) {
    return { status: "invalid_pricing_type" };
  }

  if (data.price == null) {
    return { status: "invalid_price" };
  }

  const category = await findCategory(data.categoryId.trim());

  if (!category) {
    return { status: "category_not_found" };
  }

  const newService = await db.orm.public.ProviderService.create({
    providerId,
    categoryId: data.categoryId.trim(),
    name: data.name.trim(),
    description: data.description?.trim() ?? null,
    price: data.price,
    pricingType: data.pricingType,
  });
    // tell the friends about the new service
    await notifyFriends(userId, "CREATED", "SERVICE", newService.id, `New service: ${newService.name}`);
  return {
    status: "success",
    service: newService,
  };
}

export async function getProviderServices(providerId) {
  const provider = await findProvider(providerId);

  if (!provider) {
    return { status: "provider_not_found" };
  }

  const services = await db.orm.public.ProviderService
    .where({ providerId })
    .select(
      "id",
      "providerId",
      "categoryId",
      "name",
      "description",
      "imageUrl",
      "price",
      "pricingType",
      "isActive",
    )
    .all();

  return {
    status: "success",
    services,
  };
}

export async function  updateProviderService( providerId, serviceId, userId, updates) {
  const provider = await findProvider(providerId);

  if (!provider) {
    return { status: "provider_not_found" };
  }

  if (provider.userId !== userId) {
    return { status: "forbidden" };
  }

  const service = await db.orm.public.ProviderService
    .where({ id: serviceId, providerId })
    .select("id")
    .first();

  if (!service) {
    return { status: "service_not_found" };
  }

  const safeUpdates = {};

  for (let i = 0; i < editableFields.length; i++) {
    const field = editableFields[i];

    if (Object.hasOwn(updates, field)) {
      safeUpdates[field] = updates[field];
    }
  }

  if (Object.keys(safeUpdates).length === 0) {
    return { status: "invalid_input" };
  }

  const validationError = validateServiceData(safeUpdates);

  if (validationError) {
    return { status: validationError };
  }

  if (safeUpdates.categoryId !== undefined) {
    if (
      typeof safeUpdates.categoryId !== "string" ||
      !safeUpdates.categoryId.trim()
    ) {
      return { status: "invalid_category" };
    }

    safeUpdates.categoryId = safeUpdates.categoryId.trim();

    const category = await findCategory(safeUpdates.categoryId);

    if (!category) {
      return { status: "category_not_found" };
    }
  }

  if (safeUpdates.name !== undefined) {
    safeUpdates.name = safeUpdates.name.trim();
  }

  if (typeof safeUpdates.description === "string") {
    safeUpdates.description = safeUpdates.description.trim();
  }

  const updatedService = await db.orm.public.ProviderService
    .where({ id: serviceId, providerId })
    .update(safeUpdates);

     if (!updatedService) {
    return { status: "service_not_found" };
  }
    //tell friends about updated service
        await notifyFriends(userId, "UPDATED", "SERVICE", serviceId, `Service updated: ${updatedService.name}`);
  return {
    status: "success",
    service: updatedService,
  };
}

export async function deleteProviderService( providerId, serviceId, userId, ) {
  const provider = await findProvider(providerId);

  if (!provider) {
    return { status: "provider_not_found" };
  }

  if (provider.userId !== userId) {
    return { status: "forbidden" };
  }

  const service = await db.orm.public.ProviderService
    .where({ id: serviceId, providerId })
    .select("name", "imageUrl")
    .first();

  if (!service) {
    return { status: "service_not_found" };
  }
  const existingBooking = await db.orm.public.Booking
      .where({
          providerServiceId: serviceId,
      })
      .select("id")
      .first();

  if (existingBooking) {
      return {
          status: "service_has_bookings",
      };
  }
  await db.orm.public.ProviderService
    .where({ id: serviceId, providerId })
    .delete();
  try {
      await notifyFriends(
          userId,
          "DELETED",
          "SERVICE",
          serviceId,
          `Service deleted: ${service.name}`
      );
  } catch (error) {
      console.error("Service deletion notification error:", error);
  }
  try {
    await deleteProviderPhoto(service.imageUrl);
  } catch (error) {
    console.error("Deleted service photo cleanup error:", error);
  }
  return { status: "success" };
}
export async function getServiceCategories() {
  const categories = await db.orm.public.ServiceCategory
    .select("id", "name", "description")
    .all();

  return categories;
}
export async function discoverServices({
    page = 1,
    limit = 6,
    search,
    location,
    category,
    minPrice,
    maxPrice,
    sort = "default",
}) {
    const offset = (page - 1) * limit;

    let query = db.orm.public.ProviderService;

    if (search) {
        const searchPattern = `%${search}%`;
        const matchingProviders = await db.orm.public.ProviderProfile
            .where((p) => p.businessName.ilike(searchPattern))
            .select("id")
            .all();

        const providerIds = matchingProviders.map(
            (provider) => provider.id
        );

        if (providerIds.length > 0) {
            query = query.where((s) => or(
                s.name.ilike(searchPattern),
                s.providerId.in(providerIds)
            ));
        } else {
            query = query.where(
                (s) => s.name.ilike(searchPattern)
            );
        }
    }

    if (location) {
        const locationPattern = `%${location}%`;
        const matchingProviders = await db.orm.public.ProviderProfile
            .where((p) => p.location.ilike(locationPattern))
            .select("id")
            .all();

        const providerIds = matchingProviders.map(
            (provider) => provider.id
        );

        if (providerIds.length === 0) {
            return {
                services: [],
                hasMore: false,
            };
        }

        query = query.where(
            (s) => s.providerId.in(providerIds)
        );
    }

    if (category) {
        const matchingCategory = await db.orm.public.ServiceCategory
            .where({ name: category })
            .select("id")
            .first();

        if (!matchingCategory) {
            return {
                services: [],
                hasMore: false,
            };
        }

        query = query.where({
            categoryId: matchingCategory.id,
        });
    }

    if (minPrice !== undefined) {
        query = query.where(
            (s) => s.price.gte(minPrice)
        );
    }

    if (maxPrice !== undefined) {
        query = query.where(
            (s) => s.price.lte(maxPrice)
        );
    }
    if (sort === "price-low") {
      query = query.orderBy((s) => s.price.asc());
    } else if (sort === "price-high") {
        query = query.orderBy((s) => s.price.desc());
    }

    query = query.orderBy((s) => s.id.asc());

    const services = await query
        .select(
            "id",
            "providerId",
            "categoryId",
            "name",
            "description",
            "price",
            "pricingType",
            "imageUrl",
        )
        .offset(offset)
        .limit(limit + 1)
        .all();

    const visibleServices = services.slice(0, limit);

    if(visibleServices.length === 0) {
      return {
        services: [],
        hasMore: false,
      };
    }
    
    const providerIds = [
      ...new Set(visibleServices.map((service) => service.providerId)),
    ];

    const categoryIds = [
      ...new Set(visibleServices.map((service) => service.categoryId)),
    ];

    const providers = await db.orm.public.ProviderProfile
      .where((p) => p.id.in(providerIds))
      .select("id", "businessName", "location", "logoUrl")
      .all();
    
    const categories = await db.orm.public.ServiceCategory
      .where((c) => c.id.in(categoryIds))
      .select("id", "name")
      .all();
    
    const providerMap = new Map(
        providers.map((provider) => [
            provider.id,
            provider,
        ])
    );
    const categoryMap = new Map(
        categories.map((category) => [
            category.id,
            category.name,
        ])
    );
    return {
        services: visibleServices.map((service) => ({
            ...service,
            provider: providerMap.get(service.providerId),
            categoryName: categoryMap.get(service.categoryId),
        })),

        hasMore: services.length > limit,
    };
}