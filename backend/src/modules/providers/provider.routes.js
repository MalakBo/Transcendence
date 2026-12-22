import { Router } from "express";
import { getProviderById, createProvider, updateProvider, getMyProvider, initializeMyProvider, getProviderByUserId } from "./provider.controller.js";
import { createService, getServices, updateService, deleteService, getCategories, getDiscoverServices } from "./providerService.controller.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import { checkPhotoOwnership, uploadProviderPhoto, removeProviderPhoto } from "./providerPhoto.controller.js";
import { uploadImage } from "../../middleware/providerUpload.middleware.js";
import { checkServicePhotoOwnership, uploadServicePhoto, removeServicePhoto } from "./providerServicePhoto.controller.js";
import { checkPortfolioOwnership, getPortfolio, uploadPortfolioPhoto, removePortfolioPhoto, } from "./providerPortfolio.controller.js";

const router = Router();

// Provider profile routes
router.get("/categories", getCategories);
router.get("/services", protect, authorizeRoles("ORGANIZER"), getDiscoverServices);
router.get("/me", protect, authorizeRoles("PROVIDER"), getMyProvider);
router.post("/me", protect, authorizeRoles("PROVIDER"), initializeMyProvider);
router.get("/user/:userId", protect, getProviderByUserId);
router.get("/:id", protect, getProviderById);
router.post("/", protect, authorizeRoles("PROVIDER"), createProvider);
router.patch("/:id", protect, authorizeRoles("PROVIDER"), updateProvider);

// Provider services routes
router.post("/:providerId/services", protect, authorizeRoles("PROVIDER"), createService);
router.get("/:providerId/services", getServices);
router.patch("/:providerId/services/:serviceId", protect, authorizeRoles("PROVIDER"), updateService);
router.delete("/:providerId/services/:serviceId", protect, authorizeRoles("PROVIDER"), deleteService);

// Provider photo routes
router.patch("/:id/photos/:kind", protect, authorizeRoles("PROVIDER"), checkPhotoOwnership, uploadImage, uploadProviderPhoto);
router.delete("/:id/photos/:kind", protect, authorizeRoles("PROVIDER"), checkPhotoOwnership, removeProviderPhoto);

// Provider service photo routes
router.patch("/:providerId/services/:serviceId/photo", protect, authorizeRoles("PROVIDER"), checkServicePhotoOwnership, uploadImage, uploadServicePhoto);
router.delete("/:providerId/services/:serviceId/photo", protect, authorizeRoles("PROVIDER"), checkServicePhotoOwnership, removeServicePhoto);

// portfolio routes
router.get("/:id/portfolio", protect, getPortfolio);
router.post("/:id/portfolio", protect, authorizeRoles("PROVIDER"), checkPortfolioOwnership, uploadImage, uploadPortfolioPhoto );
router.delete("/:id/portfolio/:photoId", protect, authorizeRoles("PROVIDER"), checkPortfolioOwnership, removePortfolioPhoto);

export default router;