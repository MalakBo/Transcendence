import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/services/api";

const priceSuffix = {
    FIXED: "Fixed price",
    PER_HOUR: "/ hour",
    PER_GUEST: "/ guest",
    CUSTOM: "Custom pricing",
};

function ProviderServiceCard({ service, category, isOwner, isOrganizer, onEdit, onDelete }) {
    const imageUrl = getImageUrl(service.imageUrl);

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e0e2] bg-white">

            {/* Service image */}
            <div className="aspect-[16/10] overflow-hidden bg-[#f5f1f2]">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={service.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-[#96878c]">
                        <ImagePlus className="size-8 stroke-[1.3]" />

                        <span className="text-xs">
                            No service photo
                        </span>
                    </div>
                )}
            </div>

            {/* Service information */}
            <div className="flex flex-1 flex-col gap-2 p-4">
                {category && (
                    <p className="text-xs font-medium tracking-wide text-[#78666d]">
                        {category.name}
                    </p>
                )}

                <h3 className="break-words !text-lg !font-semibold !text-foreground">
                    {service.name}
                </h3>

                {service.description && (
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600">
                        {service.description}
                    </p>
                )}

                {service.price != null && (
                    <p className="mt-auto pt-2">
                        <span className="font-semibold text-primary">
                            {service.price} MAD
                        </span>

                        <span className="ml-2 text-xs text-neutral-600">
                            {priceSuffix[service.pricingType]}
                        </span>
                    </p>
                )}
            </div>

            {/* Organizer actions */}
            {isOrganizer && (
                <div className="border-t border-[#e6e0e2] px-4 py-3">
                    <Button
                        asChild
                        className="provider-primary w-full">
                        <Link to={`/bookings/request/service/${service.id}`}>
                            Send Booking Request
                        </Link>
                    </Button>
                </div>
            )}

            {/* Provider actions */}
            {isOwner && (
                <div className="flex flex-wrap gap-x-3 gap-y-2 border-t border-[#e6e0e2] px-4 py-3 text-xs">
                    <button
                        type="button"
                        onClick={() => onEdit(service)}
                        className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-primary">
                        <Pencil className="size-3.5" />
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(service)}
                        className="inline-flex items-center gap-1.5 text-red-700 hover:text-red-900">
                        <Trash2 className="size-3.5" />
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}

export default function ProviderServices({ services, categories, isOwner, isOrganizer, onEdit, onDelete, onAdd }) {
    const [carouselRef, api] = useEmblaCarousel({
        align: "start",
        slidesToScroll: "auto",
        containScroll: "trimSnaps",
    });

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [canGoPrevious, setCanGoPrevious] = useState(false);
    const [canGoNext, setCanGoNext] = useState(false);

    useEffect(() => {
        if (!api) {
            return;
        }

        function updatePagination() {
            setPage(api.selectedScrollSnap());
            setTotalPages(api.scrollSnapList().length);
            setCanGoPrevious(api.canScrollPrev());
            setCanGoNext(api.canScrollNext());
        }

        updatePagination();

        api.on("select", updatePagination);
        api.on("reInit", updatePagination);

        return () => {
            api.off("select", updatePagination);
            api.off("reInit", updatePagination);
        };
    }, [api]);

    if (services.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#ded5d8] bg-[#fcfbfb] px-5 py-12 text-center">
                <ImagePlus className="size-8 stroke-[1.3] text-[#9b8189]" />

                <p className="font-medium text-[#30282b]">
                    {isOwner ? "Show clients what you offer" : "No services listed yet"}
                </p>

                {isOwner && (
                    <>
                        <p className="text-sm text-neutral-600">
                            Add your first service to showcase your business.
                        </p>

                        <Button
                            type="button"
                            variant="outline"
                            className="provider-secondary mt-1"
                            onClick={onAdd}>
                            Add your first service
                        </Button>
                    </>
                )}
            </div>
        );
    }
    
    const pages = [];
    for (let i = 0; i < totalPages; i++) {
        pages.push(i);
    }
    return (
        <div>
            {/* Carousel navigation */}
            {totalPages > 1 && (
                <div className="mb-4 flex justify-end gap-2">
                    <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="provider-secondary rounded-full"
                        onClick={() => api?.scrollPrev()}
                        disabled={!canGoPrevious}
                        >
                        <ChevronLeft className="size-4" />
                    </Button>

                    <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="provider-secondary rounded-full"
                        onClick={() => api?.scrollNext()}
                        disabled={!canGoNext}
                        >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            )}

            {/* Services carousel */}
            <div className="overflow-hidden" ref={carouselRef}>
                <div className="-ml-4 flex touch-pan-y">
                    {services.map((service) => {
                        const category = categories.find(
                            (item) => item.id === service.categoryId
                        );
                        
                        return (
                            <div
                            key={service.id}
                            className="min-w-0 shrink-0 grow-0 basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
                                <ProviderServiceCard
                                    service={service}
                                    category={category}
                                    isOwner={isOwner}
                                    isOrganizer={isOrganizer}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    />
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                    {pages.map((index) => {
                        let dotClass = "h-2 rounded-full transition-all";
                        if (page === index) {
                            dotClass += " w-5 bg-primary";
                        } else {
                            dotClass += " w-2 bg-[#d8cbd0]";
                        }
                    
                        return (
                            <button
                                key={index}
                                type="button"
                                onClick={() => api?.scrollTo(index)}
                                className="flex size-7 items-center justify-center rounded-full focus-visible:outline-primary"
                            >
                                <span className={dotClass} />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}