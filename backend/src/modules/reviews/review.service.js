import { db } from "../../prisma/db.ts";

export async function getProviderReviews(providerId) {
    const provider = await db.orm.public.ProviderProfile
        .where({ id: providerId })
        .select("id")
        .first();

        if(!provider) {
            const error = new Error("Provider not found.");
            ErrorEvent.statusCode = 404;
            throw error;
        }
        const reviews = await db.orm.public.Review
        .where({ providerId })
        .select(
            "id",
            "bookingId",
            "organizerId",
            "rating",
            "comment",
            "createdAt"
        )
        .all();
        const items = await Promise.all(
        reviews.map(async (review) => {
            const organizer = await db.orm.public.User
                .where({ id: review.organizerId })
                .select("name", "avatarUrl")
                .first();

            const booking = await db.orm.public.Booking
                .where({ id: review.bookingId })
                .select("providerServiceId", "status")
                .first();

            const service = booking
                ? await db.orm.public.ProviderService
                    .where({ id: booking.providerServiceId })
                    .select("name")
                    .first()
                : null;

            return {
                id: review.id,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
                organizerName: organizer?.name ?? "EventMatch member",
                organizerAvatar: organizer?.avatarUrl ?? null,
                serviceName: service?.name ?? null,
                verifiedBooking: booking?.status === "COMPLETED",
            };
        })
    );

    const distribution = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
    };

    let totalRating = 0;

    for (const review of items) {
        totalRating += review.rating;

        if (Object.hasOwn(distribution, review.rating)) {
            distribution[review.rating]++;
        }
    }

    items.sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt))
    );

    return {
        averageRating: items.length
            ? Number((totalRating / items.length).toFixed(1))
            : null,

        totalReviews: items.length,
        distribution,
        reviews: items,
    };
}