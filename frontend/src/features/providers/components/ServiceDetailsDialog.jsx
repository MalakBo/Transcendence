import { Link } from "react-router-dom";
import { UserRound, CalendarCheck, ImagePlus, MapPin, } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog";
import { getImageUrl } from "@/services/api";
import "./provider-dialogs.css";

const pricingLabels = {
    FIXED: "Fixed price",
    PER_HOUR: "Per hour",
    PER_GUEST: "Per guest",
    CUSTOM: "Custom pricing",
};
export default function ServiceDetailsDialog({ service, provider, categoryName, onClose }) {
    if (!service || !provider) {
        return null;
    }
    const imageUrl = getImageUrl(service.imageUrl);
    function handleOpenChange(open) {
        if (!open) {
            onClose();
        }
    }
    return (
        <Dialog open onOpenChange={handleOpenChange}>
            <DialogContent className="provider-dialog max-h-[90dvh] overflow-y-auto sm:max-w-xl">

                <DialogHeader>
                    <DialogTitle className="provider-dialog-title">
                        Service details
                    </DialogTitle>

                    <DialogDescription>
                        Discover more about this service.
                    </DialogDescription>
                </DialogHeader>

                <div className="aspect-[16/8] overflow-hidden rounded-xl bg-[#F7EFF2]">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={service.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <ImagePlus className="size-10 stroke-1 text-[#A58B94]" />
                        </div>
                    )}
                </div>

                <div className="space-y-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#65152D]">
                        {categoryName || "Service"}
                    </p>

                    <h2 className="provider-display !text-3xl">
                        {service.name}
                    </h2>

                    <p className="text-sm text-neutral-600">
                        By {provider.businessName}
                    </p>

                    {provider.location && (
                        <p className="flex items-center gap-2 text-sm text-neutral-500">
                            <MapPin className="size-4 text-[#65152D]" />
                            {provider.location}
                        </p>
                    )}
                </div>

                <div className="space-y-2 border-t border-[#EEE5E7] pt-4">
                    <h3 className="font-medium text-[#34242A]">
                        About this service
                    </h3>

                    <p className="whitespace-pre-line break-words text-sm leading-7 text-neutral-600">
                        {service.description || "No description available."}
                    </p>
                </div>

                <div className="rounded-xl bg-[#F7EFF2] p-4">
                    <p className="text-sm text-neutral-500">
                        Service price
                    </p>

                    <p className="mt-1 text-2xl font-semibold text-[#65152D]">  
                        {Number(service.price).toLocaleString()} MAD
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                        {pricingLabels[service.pricingType]}
                    </p>
                </div>

                <DialogFooter className="!grid grid-cols-1 gap-2 border-t border-[#EEE5E7] pt-4 sm:grid-cols-2">
                    <Link
                        to={`/providers/${provider.id}`}
                        className="flex items-center justify-center gap-2 rounded-lg
                            border border-[#65152D] px-4 py-3 text-sm font-medium
                            !text-[#65152D] hover:bg-[#F7EFF2]"
                    >
                        <UserRound className="size-4" />
                        View provider
                    </Link>

                    <Link
                        to={`/bookings/request/service/${service.id}`}
                        className="flex items-center justify-center gap-2 rounded-lg
                            bg-[#65152D] px-4 py-3 text-sm font-medium
                            !text-white hover:bg-[#490E20]"
                    >
                        <CalendarCheck className="size-4" />
                        Book service
                    </Link>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    );
}