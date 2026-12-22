import { createProviderService, getProviderServices, updateProviderService, deleteProviderService, getServiceCategories, discoverServices, } from "./providerService.service.js";

// CREATE PROVIDER SERVICE
// POST /api/providers/:providerId/services

export async function createService(req, res) {
  try {
    const { providerId } = req.params;

    const {
      categoryId,
      name,
      description,
      price,
      pricingType,
    } = req.body;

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
    const updates = req.body;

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
    if(Object.hasOwn(validationErrors, result.status)) {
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
        message: "This service cannot be deleted because it has booking history..",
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
      const { page, limit } = req.filters;
      const result = await discoverServices(req.filters);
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