import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, CalendarDays, Users, ArrowUpRight, Heart, Cake, BriefcaseBusiness, Presentation,} from "lucide-react";
import { getImageUrl } from "@/services/api";

const eventIcons = {
    wedding: Heart,
    birthday: Cake,
    corporate: BriefcaseBusiness,
    conference: Presentation,
};

const iconClassName = "size-4 shrink-0 stroke-[1.7] text-[#65152D]";

export default function EventCard({ event }) {
    const [failedImage, setFailedImage] = useState(null);

    const eventType = event.eventType || "Event";

    const EventIcon = eventIcons[eventType.toLowerCase()] || CalendarDays;

    const uploadedImage = event.images?.find(
        (image) => typeof image === "string" && image.trim()
    ) || event.imageUrl || event.coverUrl;

    const imageUrl = getImageUrl(uploadedImage);
    let eventDate = "Date not specified";

    if (event.eventDate) {
        eventDate = new Date(event.eventDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    let budget = "Not specified";
    if (event.budget != null) {
        budget = Number(event.budget).toLocaleString("en-GB") + " MAD";
    }
    let guests = "Guest count not specified";
    if (event.guestCount != null) {
        guests = event.guestCount + " guests";
    }

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#DED0D3] bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">

            <div className="relative aspect-[16/8] overflow-hidden bg-[#E8DCE0]">
                {imageUrl && failedImage !== imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={event.title}
                        loading="lazy"
                        onError={() => setFailedImage(imageUrl)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F7EFF2] to-[#DFCDD3] text-[#65152D]">
                        <EventIcon className="size-11 stroke-1" />

                        <span className="font-serif text-lg">
                            {eventType}
                        </span>
                    </div>
                )}

                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#65152D] shadow-sm">
                    {eventType}
                </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
                <h3 className="mb-2 line-clamp-2 !font-serif !text-xl !font-normal !text-[#34242A]">
                    {event.title}
                </h3>

                <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-neutral-500">
                    {event.description || "No description available."}
                </p>

                <div className="mb-5 space-y-2.5 text-sm text-[#65545A]">
                    <div className="flex items-center gap-2.5">
                        <MapPin className={iconClassName} />
                        <span>{event.location || "Location not specified"}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <CalendarDays className={iconClassName} />
                        <span>{eventDate}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Users className={iconClassName} />
                        <span>{guests}</span>
                    </div>
                </div>

                <div className="mt-auto border-t border-[#EEE5E7] pt-4">
                    <p className="mb-1 text-xs text-neutral-500">
                        Event budget
                    </p>

                    <p className="!font-serif text-xl font-semibold !text-[#65152D]">
                        {budget}
                    </p>

                    <Link
                        to={`/view-event/${event.id}`}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#65152D] px-4 py-2.5 text-sm font-medium !text-white transition-colors hover:bg-[#490E20]"
                    >
                        View event
                        <ArrowUpRight className="size-4" />
                    </Link>
                </div>
            </div>
        </article>
    );
}