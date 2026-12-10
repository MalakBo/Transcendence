
import { Link } from "react-router-dom";
import { MapPin, Building2, ArrowUpRight, BadgeCheck,} from "lucide-react";
import { getImageUrl } from "@/services/api";

export default function ProviderCard({ provider }) {
    const coverUrl = getImageUrl(provider.coverUrl);
    const logoUrl = getImageUrl(provider.logoUrl);

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#DED0D3] bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
            <div className="relative aspect-[16/8] overflow-hidden bg-[#E8DCE0]">
                {coverUrl ? (
                    <img
                        src={coverUrl}
                        alt={`${provider.businessName} cover`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F7EFF2] to-[#DFCDD3]">
                        <Building2 className="size-12 stroke-1 text-[#65152D]" />
                    </div>
                )}

                {provider.verified && (
                    <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#65152D] shadow-sm">
                        <BadgeCheck className="size-4" />
                        Verified
                    </span>
                )}

            </div>
            <div className="flex flex-1 flex-col p-5">

                <div className="mb-4 flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DED0D3] bg-[#F7EFF2]">

                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={`${provider.businessName} logo`}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <Building2 className="size-6 stroke-[1.5] text-[#65152D]" />
                        )}

                    </div>
                    <h2 className="line-clamp-2 !font-serif !text-xl !font-normal !text-[#34242A]">
                        {provider.businessName}
                    </h2>

                </div>
                <div className="mb-3 flex items-center gap-2 text-sm text-[#65545A]">

                    <MapPin className="size-4 shrink-0 text-[#65152D]" />

                    <span>
                        {provider.location || "Location not specified"}
                    </span>

                </div>
                <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-neutral-500">
                    {provider.description || "No description available."}
                </p>
                <div className="mt-auto border-t border-[#EEE5E7] pt-4">

                    <Link
                        to={`/providers/${provider.id}`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#65152D] px-4 py-2.5 text-sm font-medium !text-white transition-colors hover:bg-[#490E20]"
                    >
                        View Profile
                        <ArrowUpRight className="size-4" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
