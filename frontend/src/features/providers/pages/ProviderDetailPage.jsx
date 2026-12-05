import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Layers, Pencil, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ProviderProfileHeader from "../components/ProviderProfileHeader";
import ProviderProfileForm from "../components/ProviderProfileForm";
import ProviderServiceForm from "../components/ProviderServiceForm";
import ProviderPhotoDialog from "../components/ProviderPhotoDialog";
import ProviderServices from "../components/ProviderServices";
import "../components/provider-dialogs.css";
import ProviderPortfolio from "../components/ProviderPortfolio";

export default function ProviderDetailPage() {
    const { id } = useParams();
    return <ProviderDetail key={id} id={id} />;
}

function ProviderDetail({ id }) {
    const [provider, setProvider] = useState(null);
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [dialog, setDialog] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    useEffect(() => {
        let cancelled = false;
        apiRequest("/auth/me").then(response => {
            if (!cancelled) setCurrentUser(response.data?.user ?? response.user ?? null);
        }).catch(() => { if (!cancelled) setCurrentUser(null); });
        Promise.all([apiRequest(`/api/providers/${id}`), apiRequest(`/api/providers/${id}/services`)])
            .then(([profileResponse, serviceResponse]) => {
                if (cancelled) return;
                setProvider(profileResponse.data);
                setServices(Array.isArray(serviceResponse.data) ? serviceResponse.data : []);
            }).catch(err => { if (!cancelled) setError(err.message || "Failed to load provider."); })
            .finally(() => { if (!cancelled) setLoading(false); });
        apiRequest("/api/providers/categories").then(response => {
            if (!cancelled) setCategories(Array.isArray(response.data) ? response.data : []);
        }).catch(() => {});
        return () => { cancelled = true; };
    }, [id]);

    const isOwner = Boolean(currentUser?.id && currentUser.role === "PROVIDER" && currentUser.id === provider?.userId);
    function openDialog(next) {
        if (!isOwner) return;
        setDeleteError("");
        setDialog(next);
    }
    function closeDialog() { setDialog(null); }
    function updateService(updated, warning = "") {
        setServices(previous => previous.map(service => service.id === updated.id ? { ...service, ...updated } : service));
        setNotice(warning);
        closeDialog();
    }
    async function deleteService() {
        if (!isOwner || saving || dialog?.type !== "delete") return;
        setSaving(true); setDeleteError("");
        try {
            await apiRequest(`/api/providers/${id}/services/${dialog.service.id}`, { method: "DELETE" });
            setServices(previous => previous.filter(service => service.id !== dialog.service.id));
            setNotice(""); closeDialog();
        } catch (err) { setDeleteError(err.message || "Failed to delete service."); }
        finally { setSaving(false); }
    }
    const isEditingService = Boolean(dialog?.service);

    return (
        <main className="provider-page !block min-h-screen bg-background w-full px-4 py-6 sm:px-8 sm:py-8">
            <div className="mx-auto max-w-6xl">
                <Link to="/providers" className="mb-6 inline-flex items-center gap-2 text-sm !text-neutral-600 hover:!text-[#65152d]"><ArrowLeft className="size-4" /> Back to providers</Link>
                {loading && <div role="status" className="space-y-5 animate-pulse"><div className="h-64 rounded-2xl bg-neutral-100" /><div className="h-12 w-2/3 rounded-lg bg-neutral-100" /><p className="text-sm text-neutral-600">Loading provider profile...</p></div>}
                {!loading && error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}
                {!loading && !error && !provider && <p className="text-neutral-600">Provider not found.</p>}
                {!loading && !error && provider && <div className="space-y-7">
                    <ProviderProfileHeader provider={provider} isOwner={isOwner} onEditProfile={() => openDialog({ type: "profile" })} onEditLogo={() => openDialog({ type: "photo", kind: "logo" })} onEditCover={() => openDialog({ type: "photo", kind: "cover" })} />
                    <section className="border-t border-[#e6e0e2] pt-6">
                        <h2 className="provider-display !text-2xl sm:!text-3xl">About us</h2>
                        <p className="mt-3 max-w-4xl whitespace-pre-line break-words text-sm leading-7 text-neutral-600 sm:text-base">{provider.description || "This provider hasn't added a description yet."}</p>
                    </section>
                    <section className="border-t border-[#e6e0e2] pt-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div><h2 className="provider-display !text-2xl sm:!text-3xl">Our services</h2><p className="mt-1 text-sm text-neutral-600">{services.length} {services.length === 1 ? "service" : "services"} available</p></div>
                            {isOwner && <Button type="button" className="provider-primary" onClick={() => openDialog({ type: "service" })}><Plus className="size-4" /> Add service</Button>}
                        </div>
                        {notice && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}
                        <div className="mt-4"><ProviderServices services={services} categories={categories} isOwner={isOwner} onAdd={() => openDialog({ type: "service" })} onEdit={service => openDialog({ type: "service", service })} onPhoto={service => openDialog({ type: "photo", kind: "service", service })} onDelete={service => openDialog({ type: "delete", service })} /></div>
                    </section>
                    <ProviderPortfolio
                        key={provider.id}
                        providerId={provider.id}
                        isOwner={isOwner}
                    />
                    {isOwner && dialog?.type === "profile" && <Dialog open onOpenChange={open => { if (!open && !saving) closeDialog(); }}>
                        <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                            <DialogHeader><div className="flex items-center gap-3 pr-6"><div className="provider-dialog-icon"><Pencil className="size-5" /></div><div><DialogTitle className="provider-dialog-title">Edit profile</DialogTitle><DialogDescription>Update your business information.</DialogDescription></div></div></DialogHeader>
                            <ProviderProfileForm profileToEdit={provider} showHeading={false} onSavingChange={setSaving} onProfileUpdated={updated => { setProvider(previous => ({ ...previous, ...updated })); closeDialog(); }} onCancel={closeDialog} />
                        </DialogContent>
                    </Dialog>}
                    {isOwner && dialog?.type === "service" && <Dialog open onOpenChange={open => { if (!open && !saving) closeDialog(); }}>
                        <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-[640px]">
                            <DialogHeader><div className="flex items-center gap-3 pr-6"><div className="provider-dialog-icon"><Layers className="size-5" /></div><div><DialogTitle className="provider-dialog-title">{isEditingService ? "Edit service" : "Add service"}</DialogTitle><DialogDescription>{isEditingService ? "Update your business offering." : "Add a new service to your business offerings."}</DialogDescription></div></div></DialogHeader>
                            <ProviderServiceForm key={dialog.service?.id || "new"} providerId={id} serviceToEdit={dialog.service} showHeading={false} onSavingChange={setSaving} onServiceCreated={(created, warning) => { setServices(previous => [...previous, created]); setNotice(warning || ""); closeDialog(); }} onServiceUpdated={updateService} onCancel={closeDialog} />
                        </DialogContent>
                    </Dialog>}
                    {isOwner && dialog?.type === "photo" && <ProviderPhotoDialog key={`${dialog.kind}-${dialog.service?.id || id}`} provider={provider} service={dialog.service} kind={dialog.kind} open onClose={closeDialog} onPhotoUpdated={updated => { if (dialog.kind === "service") updateService(updated); else setProvider(previous => ({ ...previous, ...updated })); }} />}
                    {isOwner && dialog?.type === "delete" && <Dialog open onOpenChange={open => { if (!open && !saving) closeDialog(); }}>
                        <DialogContent className="provider-dialog sm:max-w-md">
                            <DialogHeader><div className="flex items-center gap-3 pr-6"><div className="provider-dialog-icon"><Trash2 className="size-5" /></div><div><DialogTitle className="provider-dialog-title">Delete service?</DialogTitle><DialogDescription>This action cannot be undone.</DialogDescription></div></div></DialogHeader>
                            <p className="text-sm text-neutral-700">Remove <strong>{dialog.service.name}</strong> from your business offerings?</p>
                            {deleteError && <p role="alert" className="text-sm text-red-700">{deleteError}</p>}
                            <DialogFooter><Button type="button" variant="outline" className="provider-secondary" disabled={saving} onClick={closeDialog}>Cancel</Button><Button type="button" className="bg-red-700 text-white hover:bg-red-800" disabled={saving} onClick={deleteService}>{saving ? "Deleting..." : "Delete service"}</Button></DialogFooter>
                        </DialogContent>
                    </Dialog>}
                </div>}
            </div>
        </main>
    );
}
