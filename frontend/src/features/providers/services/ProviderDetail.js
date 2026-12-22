import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { getProviderBookings } from "./providerApi";
import { getProviderById, getProviderServices, getCategories, deleteProviderService } from "./providerApi";

export function useProviderDetail(id) {
    const [provider, setProvider] = useState(null);
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const { user: currentUser, setUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [deleteError, setDeleteError] = useState("");

    const [dialog, setDialog] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [insightsLoading, setInsightsLoading] = useState(true);
    const [insightsError, setInsightsError] = useState("");

    const isOwner = 
        currentUser?.role === "PROVIDER" &&
        currentUser.id === provider?.userId;

    const isOrganizer = currentUser?.role === "ORGANIZER";

    useEffect(() => {
        let cancelled = false;

        async function loadProvider() {
            try {
                const [profileResponse, serviceResponse] =
                    await Promise.all([
                        getProviderById(id),
                        getProviderServices(id),
                    ]);

                if (cancelled) {
                    return;
                }

                setProvider(profileResponse.data);

                if (Array.isArray(serviceResponse.data)) {
                    setServices(serviceResponse.data);
                } else {
                    setServices([]);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Failed to load provider."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }
        
        async function loadCategories() {
            try {
                const response = await getCategories();
                if (cancelled)
                    return;
                
                if (Array.isArray(response.data)) {
                    setCategories(response.data);
                } else {
                    setCategories([]);
                }
                
            } catch (err) {
                console.error("Failed to load service categories:", err);
            }
        }
        loadProvider();
        loadCategories();
        
        return () => {
            cancelled = true;
        };
    }, [id]);
    
    useEffect(() => {
        if (!isOwner) {
            return;
        }

        let cancelled = false;

        async function loadBookings() {
            try {
                setInsightsLoading(true);
                setInsightsError("");

                const response = await getProviderBookings();

                if (cancelled) {
                    return;
                }

                const data =
                    response?.data?.bookings ??
                    response?.bookings ??
                    response?.data ??
                    response;

                if (!Array.isArray(data)) {
                    throw new Error("Invalid bookings response.");
                }

                setBookings(data);

            } catch (err) {
                if (!cancelled) {
                    setInsightsError(
                        err.message || "Failed to load insights."
                    );
                }
            } finally {
                if (!cancelled) {
                    setInsightsLoading(false);
                }
            }
        }

        loadBookings();

        return () => {
            cancelled = true;
        };
    }, [isOwner, id]);

    function openDialog(nextDialog) {
        if (!isOwner) {
            return;
        }

        setDeleteError("");
        setDialog(nextDialog);
    }
    function closeDialog() {
        setDialog(null);
    }

    function handleDialogChange(open) {
        if (!open && !saving) {
            closeDialog();
        }
    }

    function handleEditProfile() {
        openDialog({
            type: "profile",
        });
    }

    function handleProfileUpdated(updatedProvider) {
        setProvider((previous) => ({
            ...previous,
            ...updatedProvider,
        }));

        if(isOwner && updatedProvider.businessName) {
            setUser((previous) => {
                if (previous) {
                    return {
                        ...previous,
                        name: updatedProvider.businessName,
                    };
                } else {
                    return previous;
                }
            });
        }
        closeDialog();
    }

    function handleEditLogo() {
        openDialog({
            type: "photo",
            kind: "logo",
        });
    }

    function handleEditCover() {
        openDialog({
            type: "photo",
            kind: "cover",
        });
    }



    function handlePhotoUpdated(updated) {
        setProvider((previous) => ({
            ...previous,
            ...updated,
        }));
    }

    function handleAddService() {
        openDialog({
            type: "service",
        });
    }

    function handleEditService(service) {
        openDialog({
            type: "service",
            service,
        });
    }

    function handleConfirmDelete(service) {
        openDialog({
            type: "delete",
            service,
        });
    }

    function handleServiceCreated(createdService, warning = "") {
        setServices((previous) => [
            ...previous,
            createdService,
        ]);

        setNotice(warning);
        closeDialog();
    }

    function handleServiceUpdated(updatedService, warning = "") {
        setServices((previous) =>
            previous.map((service) => {
                if (service.id === updatedService.id) {
                    return {
                        ...service,
                        ...updatedService,
                    };
                }

                return service;
            })
        );

        setNotice(warning);
        closeDialog();
    }

    async function deleteService() {
        if (!isOwner || saving || dialog?.type !== "delete") {
            return;
        }

        const serviceId = dialog.service.id;

        setSaving(true);
        setDeleteError("");

        try {
            await deleteProviderService(id, serviceId);
            setServices((previous) =>
                previous.filter(
                    (service) => service.id !== serviceId
                )
            );

            setNotice("");
            closeDialog();
        } catch (err) {
            setDeleteError(
                err.message || "Failed to delete service."
            );
        } finally {
            setSaving(false);
        }
    }
    return {
        provider,
        services,
        categories,
        currentUser,
        loading,
        saving,
        error,
        notice,
        deleteError,
        dialog,
        isOwner,
        isOrganizer,
        bookings,
        insightsLoading,
        insightsError,
        setSaving,
        closeDialog,
        handleDialogChange,
        handleEditProfile,
        handleProfileUpdated,
        handleEditLogo,
        handleEditCover,
        handlePhotoUpdated,
        handleAddService,
        handleEditService,
        handleConfirmDelete,
        handleServiceCreated,
        handleServiceUpdated,
        deleteService,
    };
}