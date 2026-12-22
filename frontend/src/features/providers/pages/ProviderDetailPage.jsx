import { useProviderDetail } from "../services/ProviderDetail";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog";
import ProviderProfileHeader from "../components/ProviderProfileHeader";
import ProviderProfileForm from "../components/ProviderProfileForm";
import ProviderServiceForm from "../components/ProviderServiceForm";
import ProviderPhotoDialog from "../components/ProviderPhotoDialog";
import ProviderServices from "../components/ProviderServices";
import ProviderInsights from "../../analytics/components/ProviderInsights";

import "../components/provider-dialogs.css";

export default function ProviderDetailPage() {
    const { id } = useParams();

    return <ProviderDetail key={id} id={id} />;
}

function ProviderDetail({ id }) {
    const {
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
    } = useProviderDetail(id);
    
    return (
        <main className="provider-page !block min-h-screen bg-background w-full px-4 py-6 sm:px-8 sm:py-8">
            <div className="mx-auto max-w-6xl">

                {/* Return organizers to services and providers to events. */}
                <Link
                    to={isOrganizer ? "/services" : "/events"}
                    className="mb-6 inline-flex items-center gap-2 text-sm !text-neutral-600 hover:!text-[#65152d]">
                    <ArrowLeft className="size-4" />
                    {isOrganizer ? "Back to services" : "Back to events"}
                </Link>

                {/* Loading, error and missing profile states */}
                {loading && (
                    <div className="space-y-5 animate-pulse">
                        <div className="h-64 rounded-2xl bg-neutral-100" />

                        <div className="h-12 w-2/3 rounded-lg bg-neutral-100" />

                        <p className="text-sm text-neutral-600">
                            Loading provider profile...
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        {error}
                    </p>
                )}

                {!loading && !error && !provider && (
                    <p className="text-neutral-600">
                        Provider not found.
                    </p>
                )}

                {!loading && !error && provider && (
                    <div className="space-y-7">

                        <ProviderProfileHeader
                            provider={provider}
                            currentUser={currentUser}
                            isOwner={isOwner}
                            onEditProfile={handleEditProfile}
                            onEditLogo={handleEditLogo}
                            onEditCover={handleEditCover}/>

                        {/* Business description */}
                        <section className="border-t border-[#e6e0e2] pt-6">
                            <h2 className="provider-display !text-2xl sm:!text-3xl">
                                About us
                            </h2>

                            <p className="mt-3 max-w-4xl whitespace-pre-line break-words text-sm leading-7 text-neutral-600 sm:text-base">
                                {provider.description ||
                                    "This provider hasn't added a description yet."}
                            </p>
                        </section>

                        {/* Services and owner actions */}
                        <section className="border-t border-[#e6e0e2] pt-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="provider-display !text-2xl sm:!text-3xl">
                                        Our services
                                    </h2>
                                </div>

                                {isOwner && (
                                    <Button
                                    type="button"
                                    className="provider-primary"
                                    onClick={handleAddService}>
                                        <Plus className="size-4" />
                                        Add service
                                    </Button>
                                )}
                            </div>

                            {/* A service can be saved even if its photo upload fails. */}
                            {notice && (
                                <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                    {notice}
                                </p>
                            )}

                            <div className="mt-4">
                                <ProviderServices
                                    services={services}
                                    categories={categories}
                                    isOwner={isOwner}
                                    isOrganizer={isOrganizer}
                                    onAdd={handleAddService}
                                    onEdit={handleEditService}
                                    onDelete={handleConfirmDelete}
                                    />
                            </div>
                        </section>

                        {/* Edit business profile */}
                        {isOwner && dialog?.type === "profile" && (
                            <Dialog open onOpenChange={handleDialogChange}>
                                <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                                    <DialogHeader>
                                        <div className="flex items-center gap-3 pr-6">
                                            <div className="provider-dialog-icon">
                                                <Pencil className="size-5" />
                                            </div>

                                            <div>
                                                <DialogTitle className="provider-dialog-title">
                                                    Edit profile
                                                </DialogTitle>

                                                <DialogDescription>
                                                    Update your business information.
                                                </DialogDescription>
                                            </div>
                                        </div>
                                    </DialogHeader>

                                    <ProviderProfileForm
                                        profileToEdit={provider}
                                        onSavingChange={setSaving}
                                        onProfileUpdated={handleProfileUpdated}
                                        onCancel={closeDialog}/>
                                </DialogContent>
                            </Dialog>
                        )}

                        {/* Only the owner can see booking insights. They load separately from the profile. */}
                        {isOwner && (
                            <section className="border-t border-[#e6e0e2] pt-6">

                                {insightsLoading && (
                                    <p className="mt-4 text-sm text-neutral-500">
                                        Loading insights...
                                    </p>
                                )}

                                {insightsError && (
                                    <p className="mt-4 text-sm text-red-700">
                                        {insightsError}
                                    </p>
                                )}

                                {!insightsLoading && !insightsError && (
                                    <ProviderInsights bookings={bookings} />
                                )}
                            </section>
                        )}

                        {/* Add or edit a service */}
                        {isOwner && dialog?.type === "service" && (
                            <Dialog open onOpenChange={handleDialogChange}>
                                <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-[640px]">
                                    <DialogHeader>
                                        <div className="flex items-center gap-3 pr-6">
                                            <div className="provider-dialog-icon">
                                                <Layers className="size-5" />
                                            </div>

                                            <div>
                                                <DialogTitle className="provider-dialog-title">
                                                    {dialog.service ? "Edit service" : "Add service"}
                                                </DialogTitle>

                                                <DialogDescription>
                                                    {dialog.service
                                                        ? "Update your business offering."
                                                        : "Add a new service to your business offerings."}
                                                </DialogDescription>
                                            </div>
                                        </div>
                                    </DialogHeader>

                                    <ProviderServiceForm
                                        key={dialog.service?.id || "new"}
                                        providerId={id}
                                        categories={categories}
                                        serviceToEdit={dialog.service}
                                        onSavingChange={setSaving}
                                        onServiceCreated={handleServiceCreated}
                                        onServiceUpdated={handleServiceUpdated}
                                        onCancel={closeDialog}/>
                                </DialogContent>
                            </Dialog>
                        )}

                        {/* Change or remove the business logo or cover */}
                        {isOwner && dialog?.type === "photo" && (
                            <ProviderPhotoDialog
                                key={dialog.service?.id || dialog.kind}
                                provider={provider}
                                kind={dialog.kind}
                                open
                                onClose={closeDialog}
                                onPhotoUpdated={handlePhotoUpdated}/>
                        )}

                        {/* Confirm service deletion */}
                        {isOwner && dialog?.type === "delete" && (
                            <Dialog open onOpenChange={handleDialogChange}>
                                <DialogContent className="provider-dialog sm:max-w-md">
                                    <DialogHeader>
                                        <div className="flex items-center gap-3 pr-6">
                                            <div className="provider-dialog-icon">
                                                <Trash2 className="size-5" />
                                            </div>

                                            <div>
                                                <DialogTitle className="provider-dialog-title">
                                                    Delete service?
                                                </DialogTitle>

                                                <DialogDescription>
                                                    Only services without bookings can be deleted.
                                                    This action cannot be undone.
                                                </DialogDescription>
                                            </div>
                                        </div>
                                    </DialogHeader>

                                    <p className="text-sm text-neutral-700">
                                        Remove{" "}
                                        <strong>
                                            {dialog.service.name}
                                        </strong>{" "}
                                        from your business offerings?
                                    </p>

                                    {deleteError && (
                                        <p className="text-sm text-red-700">
                                            {deleteError}
                                        </p>
                                    )}

                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="provider-secondary"
                                            disabled={saving}
                                            onClick={closeDialog}>
                                            Cancel
                                        </Button>

                                        <Button
                                            type="button"
                                            className="bg-red-700 text-white hover:bg-red-800"
                                            disabled={saving}
                                            onClick={deleteService}>
                                            {saving
                                                ? "Deleting..."
                                                : "Delete service"}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
