import { Router } from "express";
import { getProviderById, updateProvider, getMyProvider, initializeMyProvider, getProviderByUserId } from "./provider.controller.js";
import { createService, getServices, updateService, deleteService, getCategories, getDiscoverServices } from "./providerService.controller.js";
import { protect, authorizeRoles } from "../../middleware/auth.middleware.js";
import { uploadImage } from "../../middleware/upload.middleware.js";
import { checkPhotoOwnership } from "../../middleware/checkPhotoOwnership.js";
import { PROVIDER_UPLOAD_DIR } from "../../config/storage.js";
import { uploadServicePhoto } from "./providerServicePhoto.controller.js";
import { uploadProviderPhoto, removeProviderPhoto } from "./providerPhoto.controller.js";
import {validateProfile, validateCreateService, validateUpdateService, validateDiscovery } from "../../middleware/providerValidation.js";

const router = Router();

// Provider profile routes
router.get("/categories", protect, getCategories);
router.get("/services", protect, authorizeRoles("ORGANIZER"), validateDiscovery, getDiscoverServices);
router.get("/me", protect, authorizeRoles("PROVIDER"), getMyProvider);
router.post("/me", protect, authorizeRoles("PROVIDER"), initializeMyProvider);
router.get("/user/:userId", protect, getProviderByUserId);
router.get("/:id", protect, getProviderById);
router.patch("/:id", protect, authorizeRoles("PROVIDER"), validateProfile, updateProvider);

// Provider services routes
router.post("/:providerId/services", protect, authorizeRoles("PROVIDER"), validateCreateService, createService);
router.get("/:providerId/services", protect, getServices);
router.patch("/:providerId/services/:serviceId", protect, authorizeRoles("PROVIDER"), validateUpdateService, updateService);
router.delete("/:providerId/services/:serviceId", protect, authorizeRoles("PROVIDER"), deleteService);

// Provider photo routes
router.patch("/:id/photos/:kind", protect, authorizeRoles("PROVIDER"), checkPhotoOwnership, uploadImage(PROVIDER_UPLOAD_DIR), uploadProviderPhoto);
router.delete("/:id/photos/:kind", protect, authorizeRoles("PROVIDER"), checkPhotoOwnership, removeProviderPhoto);

// Provider service photo routes
router.patch("/:providerId/services/:serviceId/photo", protect, authorizeRoles("PROVIDER"), checkPhotoOwnership, uploadImage(PROVIDER_UPLOAD_DIR), uploadServicePhoto);

export default router;