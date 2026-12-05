import { useEffect, useState } from "react";
import { Star, MessageSquare, BadgeCheck, CalendarCheck,} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, getImageUrl } from "@/services/api";

function Stars({ rating = 0, size = "size-4" }) {
    return (
        <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={`${size} ${
                        star <= Math.round(rating)
                            ? "fill-[#b18a55] text-[#b18a55]"
                            : "text-[#d8cdd0]"
                    }`}/>
            ))}
        </div>
    );
}
function ReviewCard({ review }) {
    const initials = (review.organizerName || "Member")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name[0])
        .join("")
        .toUpperCase();

return (
        <article className="flex h-full flex-col rounded-xl border border-[#e0d4d8] bg-white p-5">

            <div className="flex items-start gap-3">

                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f1e5e9] font-medium text-[#65152d]">

                    {review.organizerAvatar ? (
                        <img
                            src={getImageUrl(review.organizerAvatar)}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    ) : initials}

                </div>

                <div className="min-w-0 flex-1">

                    <p className="break-words font-medium text-[#34242a]">
                        {review.organizerName}
                    </p>

                    {review.verifiedBooking && (
                        <div className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
                            <BadgeCheck className="size-3.5" />
                            Verified booking
                        </div>
                    )}

                </div>

                <span className="text-xs text-neutral-500">
                    {new Date(review.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                            month: "short",
                            year: "numeric",
                        }
                    )}
                </span>

            </div>

            <div className="mt-4">
                <Stars rating={review.rating} />
            </div>

            {review.comment && (
                <p className="mt-3 flex-1 whitespace-pre-line break-words text-sm leading-6 text-neutral-600">
                    {review.comment}
                </p>
            )}

            {review.serviceName && (
                <div className="mt-auto pt-4">
                    <div className="flex items-center gap-2 border-t border-[#eee5e7] pt-3 text-xs text-neutral-500">
                        <CalendarCheck className="size-4 text-[#96727e]" />
                        {review.serviceName}
                    </div>
                </div>
            )}

        </article>
    );
}

export default function ProviderReviews({ providerId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sort, setSort] = useState("recent");
    const [visibleCount, setVisibleCount] = useState(4);

    useEffect(() => {
        let cancelled = false;

        async function loadReviews() {
            setLoading(true);
            setError("");
            setData(null);

            try {
                const response = await apiRequest(
                    `/api/reviews/providers/${providerId}`
                );

                if (!cancelled) {
                    setData(response.data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadReviews();

        return () => {
            cancelled = true;
        };
    }, [providerId]);

    const reviews = [...(data?.reviews || [])];

    if (sort === "highest") {
        reviews.sort((a, b) => b.rating - a.rating);
    }

    if (sort === "lowest") {
        reviews.sort((a, b) => a.rating - b.rating);
    }

    return (
        <section id="reviews" className="scroll-mt-24 border-t border-[#d9cbc8] pt-6">
            <div className="mb-6">
                <h2 className="provider-display !text-2xl sm:!text-3xl">
                    Reviews & ratings
                </h2>

                <p className="mt-2 text-sm text-neutral-600">
                    Experiences shared by previous clients.
                </p>
            </div>

            {loading && (
                <p className="text-sm text-neutral-500">
                    Loading reviews...
                </p>
            )}

            {error && (
                <p role="alert" className="text-sm text-red-700">
                    {error}
                </p>
            )}

            {!loading && !error && data?.totalReviews === 0 && (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-[#cdb9bf] bg-white/40 px-6 py-12 text-center">

                    <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#eadce1] text-[#65152d]">
                        <MessageSquare className="size-6" />
                    </div>

                    <h3 className="!font-serif !text-xl">
                        No reviews yet
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-neutral-500">
                        Feedback from clients will appear here
                        after completed bookings.
                    </p>

                </div>
            )}

            {!loading && !error && data?.totalReviews > 0 && (
                <>
                    {/* Rating summary */}
                    <div className="grid gap-8 rounded-xl border border-[#e0d4d8] bg-white p-6 sm:grid-cols-[1fr_2fr]">

                        <div className="flex flex-col items-center justify-center gap-2 sm:border-r sm:border-[#eee5e7]">

                            <span className="font-serif text-5xl text-[#65152d]">
                                {data.averageRating.toFixed(1)}
                            </span>

                            <Stars rating={data.averageRating} size="size-5"/>

                            <p className="text-sm text-neutral-500">
                                Based on {data.totalReviews}{" "}
                                {data.totalReviews === 1
                                    ? "review"
                                    : "reviews"}
                            </p>

                        </div>

                        <div className="space-y-3">

                            {[5, 4, 3, 2, 1].map((rating) => {
                                const count =
                                    data.distribution[rating] || 0;

                                const percentage =
                                    (count / data.totalReviews) * 100;

                                return (
                                    <div
                                        key={rating}
                                        className="flex items-center gap-3">

                                        <span className="w-3 text-sm text-neutral-600">
                                            {rating}
                                        </span>

                                        <Star className="size-3.5 text-[#b18a55]" />

                                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f1e5e9]">
                                            <div className="h-full rounded-full bg-[#65152d]" style={{ width: `${percentage}%`, }}/>
                                        </div>

                                        <span className="w-6 text-right text-xs text-neutral-500">
                                            {count}
                                        </span>

                                    </div>
                                );
                            })}

                        </div>
                    </div>

                    {/* Review sorting */}
                    <div className="my-5 flex flex-wrap items-center justify-between gap-3">

                        <p className="font-medium text-[#34242a]">
                            Client experiences
                        </p>

                        <select
                            aria-label="Sort reviews"
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value);
                                setVisibleCount(4);
                            }}
                            className="rounded-lg border border-[#e0d4d8] bg-white px-3 py-2 text-sm text-neutral-600 outline-none focus:border-[#65152d]">
                            <option value="recent">
                                Most recent
                            </option>

                            <option value="highest">
                                Highest rated
                            </option>

                            <option value="lowest">
                                Lowest rated
                            </option>
                        </select>

                    </div>

                    {/* Reviews */}
                    <div className="grid gap-4 md:grid-cols-2">

                        {reviews
                            .slice(0, visibleCount)
                            .map((review) => (
                                <ReviewCard
                                    key={review.id}
                                    review={review}/>
                            ))}

                    </div>

                    {visibleCount < reviews.length && (
                        <div className="mt-6 flex justify-center">

                            <Button
                                type="button"
                                variant="outline"
                                className="provider-secondary"
                                onClick={() =>
                                    setVisibleCount(
                                        (previous) => previous + 4
                                    )
                                }>
                                Load more reviews
                            </Button>

                        </div>
                    )}
                </>
            )}
        </section>
    );
}