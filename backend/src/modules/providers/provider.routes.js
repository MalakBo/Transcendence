import { Router } from "express";
import { getProviderById, createProvider, updateProvider, getProviders, getMyProvider } from "./provider.controller.js";
import { createService, getServices, updateService, deleteService, getCategories } from "./providerService.controller.js";
import { protect, authorizeRoles } from "../profiles/auth.middleware.js";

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

export default router;