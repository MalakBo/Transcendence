
import { getProviderReviews } from "./review.service.js";

export async function getReviews(req, res) {
    try {
        const data = await getProviderReviews(
            req.params.providerId
        );

        return res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        console.error("Get reviews error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to load reviews.",
        });
    }
}
