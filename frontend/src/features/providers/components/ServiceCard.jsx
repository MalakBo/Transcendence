import { useState } from "react";
import { ArrowUpRight, ImagePlus, } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/services/api";
import ServiceDetailsDialog from "./ServiceDetailsDialog";

export default function ServiceCard({ service, provider, categoryName,}) {
    const [open, setOpen] = useState(false);
    const imageUrl = getImageUrl(service.imageUrl);

    return (
        <>
            <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[#DED0D3] bg-white shadow-sm transition hover:shadow-md">
                <div className="aspect-[16/9] overflow-hidden bg-[#F7EFF2]">

                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover"/>
                    ) : (
                        <div className="flex h-full items-center justify-center">

                            <ImagePlus className="size-10 stroke-1 text-[#A58B94]" />

                        </div>
                    )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                    <p className="mb-2 text-xs uppercase tracking-wider text-[#65152D]">
                        {categoryName || "Service"}
                    </p>
                    <h2 className="provider-display !text-2xl">
                        {service.name}
                    </h2>
                    <p className="mt-2 text-sm text-neutral-500">
                        By {provider.businessName}
                    </p>
                    <p className="my-4 text-xl font-semibold text-[#65152D]">
                        {Number(service.price).toLocaleString()} MAD
                    </p>
                    <div className="mt-auto border-t border-[#EEE5E7] pt-4">
                        <Button
                            type="button"
                            className="provider-primary w-full"
                            onClick={() => setOpen(true)}>
                            View details
                            <ArrowUpRight className="size-4" />
                        </Button>
                    </div>
                </div>
            </article>
            {open && (
                <ServiceDetailsDialog
                    service={service}
                    provider={provider}
                    categoryName={categoryName}
                    open={open}
                    onClose={() => setOpen(false)}/>
            )}
        </>
    );
}