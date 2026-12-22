import {
  findProviderById,
  updateProviderProfile,
  findProviderByUserId,
  initializeProviderProfile,
} from "./provider.service.js";

export async function getProviderById(req, res) {
  try {
    const { id } = req.params;
    const provider = await findProviderById(id);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }
    return res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    console.error("Error fetching provider: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getProviderByUserId(req, res) {
  try {
    const { userId } = req.params;
    const provider = await findProviderByUserId(userId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }
    return res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    console.error("Error fetching provider by user id: ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function updateProvider(req, res) {
  try {
      const { id } = req.params;
      const body = req.body;
      const updates = {};

      if (body.businessName !== undefined) {
          updates.businessName = body.businessName.trim();
      }
      if (body.location !== undefined) {
          updates.location = body.location.trim();
      }
      if (body.description !== undefined) {
          updates.description = body.description?.trim() || null;
      }
      if (body.websiteUrl !== undefined) {
          updates.websiteUrl = body.websiteUrl;
      }
      
      const result = await updateProviderProfile(
          id,
          req.user.id,
          updates
      );

      if (result.status === "not_found") {
          return res.status(404).json({
              success: false,
              message: "Provider not found",
          });
      }
      if (result.status === "forbidden") {
          return res.status(403).json({
              success: false,
              message: "Access denied",
          });
      }
      if (result.status === "invalid_input") {
          return res.status(400).json({
              success: false,
              message: "No valid fields to update",
          });
      }
      return res.status(200).json({
          success: true,
          message: "Provider updated successfully",
          data: result.provider,
      });
  } catch (error) {
      console.error("Error updating provider:", error);
      return res.status(500).json({
          success: false,
          message: "Internal server error",
      });
  }
}

export async function getMyProvider(req, res) {
  try {
    const userId = req.user.id;
    const provider = await findProviderByUserId(userId);

    return res.status(200).json({
      success: true,
      data: provider ?? null,
    });
  } catch(error) {
    console.error("Error retrieving provider profile:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve provider profile",
    });
  }
}
export async function initializeMyProvider(req, res) {
    try {
        const result = await initializeProviderProfile(req.user.id);

        if (result.status === "user_not_found") {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (result.status === "wrong_role") {
            return res.status(403).json({
                success: false,
                message: "Only providers can initialize a business profile",
            });
        }

        if (result.status !== "success") {
            return res.status(500).json({
                success: false,
                message: "Unable to initialize provider profile",
            });
        }

        return res.status(200).json({
            success: true,
            data: result.provider,
        });

    } catch (error) {
        console.error("Error initializing provider profile:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to initialize provider profile",
        });
    }
}