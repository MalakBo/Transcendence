
import { messages } from "../chat/chat.controller.js";
import { createProviderService, getProviderServices, updateProviderService, deleteProviderService, getServiceCategories, discoverServices, } from "./providerService.service.js";

// CREATE PROVIDER SERVICE
// POST /api/providers/:providerId/services

export async function createService(req, res) {
  try {
    const { providerId } = req.params;
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      categoryId,
      name,
      description,
      price,
      pricingType,
    } = req.body ?? {};

    if (
      typeof categoryId !== "string" ||
      !categoryId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "categoryId is required",
      });
    }

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "name must be a non-empty string",
      });
    }
    if (
      description != null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "description must be a string",
      });
    }

    const allowedPricingTypes = [
      "FIXED",
      "PER_HOUR",
      "PER_GUEST",
      "CUSTOM",
    ];

    if (!allowedPricingTypes.includes(pricingType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pricingType",
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Price is required and must be a non-negative number",
      });
    }

    const result = await createProviderService(
      providerId,
      req.user.id,
      {
        categoryId: categoryId.trim(),
        name: name.trim(),
        description: description?.trim() ?? null,
        price,
        pricingType,
      },
    );

    if (result.status === "provider_not_found") {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    if (result.status === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You cannot add services to another provider's profile",
      });
    }

    if (result.status === "invalid_category") {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    if (result.status === "category_not_found") {
      return res.status(400).json({
        success: false,
        message: "Category does not exist",
      });
    }

    if (result.status === "invalid_name") {
      return res.status(400).json({
        success: false,
        message: "Invalid service name",
      });
    }

    if (result.status === "invalid_description") {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    if (result.status === "invalid_price") {
      return res.status(400).json({
        success: false,
        message: "Price is required and must be a non-negative number",
      });
    }

    if (result.status === "invalid_pricing_type") {
      return res.status(400).json({
        success: false,
        message: "Invalid pricing type",
      });
    }

    if (result.status !== "success") {
      console.error(
        "Unexpected createProviderService result:",
        result.status,
      );

      return res.status(500).json({
        success: false,
        message: "Unable to create provider service",
      });
    }
    return res.status(201).json({
      success: true,
      message: "Provider service created successfully",
      data: result.service,
    });

  } catch (error) {
    console.error("Error creating provider service:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getServices(req, res) {
  try {
    const { providerId } = req.params;
    const result = await getProviderServices(providerId);
    if(result.status === "provider_not_found")
      return res.status(404).json({
          success: false,
          message: "Provider not found",
    });
    if(result.status !== "success") {
      return res.status(500).json({
        success: false,
        message: "Unable to retrieve provider services",
      });
    }
    return res.status(200).json({
      success: true,
      data: result.services,
    });
  } catch (error) {
    console.error("Error getting provider services:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// PATCH /api/providers/:providerId/services/:serviceId
export async function updateService(req, res) {
  try {
    const { providerId, serviceId } = req.params;
    
    if(!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const updates = req.body;
    if(!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
    }
    const result = await updateProviderService(providerId, serviceId, req.user.id, updates);
    if(result.status === "provider_not_found") {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }
    if(result.status === "service_not_found") {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }
    if(result.status === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You cannot update another provider's service",
      });
    }
    const validationErrors = {
      invalid_input: "No valid fields provided for update",
      invalid_category: "Invalid category",
      category_not_found: "Category not found",
      invalid_name: "Invalid service name",
      invalid_description: "Invalid description",
      invalid_price: "Price must be a non-negative number",
      invalid_pricing_type: "Invalid pricing type",
    };
    if(Object.prototype.hasOwnProperty.call(validationErrors, result.status)) {
      return res.status(400).json({
        success: false,
        message: validationErrors[result.status],
      });
    }
    if(result.status !== "success") {
      return res.status(500).json({
        success: false,
        message: "Unable to update provider service",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Provider service updated successfully",
      data: result.service,
    });
  } catch (error) {
    console.error("Error updating provider service:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// DELETE /api/providers/:providerId/services/:serviceId
export async function deleteService(req, res) {
  try {
    const { providerId, serviceId } = req.params;
    if(!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const result = await deleteProviderService(providerId, serviceId, req.user.id);
    if(result.status === "provider_not_found") {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }
    if(result.status === "service_not_found") {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }
    if(result.status === "forbidden") {
      return res.status(403).json({
        success: false,
        message: "You cannot delete another provider's service",
      });
    }
    if (result.status === "service_has_bookings") {
      return res.status(409).json({
        success: false,
        message: "This service cannot be deleted because it has existing bookings.",
      });
    }
    if(result.status !== "success") {
      return res.status(500).json({
        success: false,
        message: "Unable to delete provider service",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Provider service deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting provider service:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getCategories(req, res) {
  try {
    const categories = await getServiceCategories();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Error getting service categories:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getDiscoverServices(req, res) {
    try {
        const allowedParams = [
          "page",
          "limit",
          "search",
          "location",
          "category",
          "sort",
          "minPrice",
          "maxPrice",
        ];

        for(const param of allowedParams) {
          if (req.query[param] !== undefined && typeof req.query[param] !== "string")
          {
            return res.status(400).json({
              success: false,
              message: `Invalid ${param} parameter.`,
            });
          }
        }
        
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 6);

        const search = req.query.search?.trim();
        const location = req.query.location?.trim();
        const category = req.query.category?.trim();

        const sort = req.query.sort ?? "default";

        const minPrice = req.query.minPrice !== undefined
            ? Number(req.query.minPrice)
            : undefined;

        const maxPrice = req.query.maxPrice !== undefined
            ? Number(req.query.maxPrice)
            : undefined;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination.",
            });
        }

        if (
            (minPrice !== undefined &&
                (!Number.isFinite(minPrice) || minPrice < 0)) ||

            (maxPrice !== undefined &&
                (!Number.isFinite(maxPrice) || maxPrice < 0)) ||

            (minPrice !== undefined &&
                maxPrice !== undefined &&
                minPrice > maxPrice)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price range.",
            });
        }

        const allowedSorts = [
            "default",
            "price-low",
            "price-high",
            "name",
        ];

        if (!allowedSorts.includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting option.",
            });
        }

        const result = await discoverServices({
            page,
            limit,
            search,
            location,
            category,
            minPrice,
            maxPrice,
            sort,
        });

        return res.status(200).json({
            success: true,
            data: result.services,

            pagination: {
                page,
                limit,
                hasMore: result.hasMore,
            },
        });

    } catch (error) {
        console.error("Error discovering services:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve services.",
        });
    }
}