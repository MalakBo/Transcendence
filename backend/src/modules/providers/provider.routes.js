import { Router } from "express";
import { getProviderById, createProvider, updateProvider, getProviders, getMyProvider } from "./provider.controller.js";
import { createService, getServices, updateService, deleteService, getCategories } from "./providerService.controller.js";
import { protect, authorizeRoles } from "../profiles/auth.middleware.js";
import { checkPhotoOwnership, uploadProviderPhoto, removeProviderPhoto } from "./providerPhoto.controller.js";
import { uploadImage } from "../../middleware/upload.middleware.js";
import { checkServicePhotoOwnership, uploadServicePhoto, removeServicePhoto } from "./providerServicePhoto.controller.js";

const router = Router();

// Provider profile routes
router.get("/", getProviders);
router.get("/categories", getCategories);
router.get("/me", protect, authorizeRoles("PROVIDER"), getMyProvider);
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

export default router;