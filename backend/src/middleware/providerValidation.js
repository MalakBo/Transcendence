export function validateProfile(req, res, next) {
    const body = req.body;

    if (body == null || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body",
        });
    }

    const allowedFields = [
        "businessName",
        "description",
        "location",
        "websiteUrl",
    ];

    const fields = Object.keys(body);

    if (fields.length === 0 ||
        fields.some(field => !allowedFields.includes(field))) {
        return res.status(400).json({
            success: false,
            message: "No valid fields to update. Allowed fields are: "
                + allowedFields.join(", "),
        });
    }

    for (const field of ["businessName", "location"]) {
        if (body[field] !== undefined &&
        (typeof body[field] !== "string" || !body[field].trim())) {
            return res.status(400).json({
                success: false,
                message: `'${field}' must be a non-empty string.`,
            });
        }
    }

    if (body.description !== undefined && body.description !== null &&
        typeof body.description !== "string") {
        return res.status(400).json({
            success: false,
            message: "description must be a string.",
        });
    }

    if (body.websiteUrl !== undefined && body.websiteUrl !== null) {
        if (typeof body.websiteUrl !== "string") {
            return res.status(400).json({
                success: false,
                message: "websiteUrl must be a valid URL",
            });
        }

        try {
            const url = new URL(body.websiteUrl);

            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("Invalid protocol");
            }
        } catch {
            return res.status(400).json({
                success: false,
                message: "websiteUrl must be a valid HTTP or HTTPS URL",
            });
        }
    }

    next();
}
export function validateCreateService(req, res, next) {
    const {
        categoryId,
        name,
        description,
        price,
        pricingType,
    } = req.body ?? {};

    if (typeof categoryId !== "string" || !categoryId.trim()) {
        return res.status(400).json({
            success: false,
            message: "categoryId is required",
        });
    }

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "name must be a non-empty string",
        });
    }

    if (description != null &&
        typeof description !== "string") {
        return res.status(400).json({
            success: false,
            message: "description must be a string",
        });
    }

    const allowedPricingTypes = [
        "FIXED",
        "PER_HOUR",
        "PER_GUEST",
        "CUSTOM",
    ];

    if (!allowedPricingTypes.includes(pricingType)) {
        return res.status(400).json({
            success: false,
            message: "Invalid pricingType",
        });
    }

    if (typeof price !== "number" ||
        !Number.isFinite(price) ||price < 0) {
        return res.status(400).json({
            success: false,
            message: "Price is required and must be a non-negative number",
        });
    }

    next();
}

export function validateUpdateService(req, res, next) {
    const updates = req.body;

    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request body",
        });
    }

    next();
}

export function validateDiscovery(req, res, next) {
    const allowedParams = [
          "page",
          "limit",
          "search",
          "location",
          "category",
          "sort",
          "minPrice",
          "maxPrice",
        ];
        for(let i = 0; i < allowedParams.length; i++) {
          const param = allowedParams[i];
          if (req.query[param] !== undefined && typeof req.query[param] !== "string")
          {
            return res.status(400).json({
              success: false,
              message: `Invalid ${param} parameter.`,
            });
          }
        }

        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 6);

        const sort = req.query.sort ?? "default";
        const search = req.query.search?.trim();
        const location = req.query.location?.trim();
        const category = req.query.category?.trim();

        let minPrice, maxPrice;
        if(req.query.minPrice !== undefined) {
          minPrice = Number(req.query.minPrice);
        }
        if(req.query.maxPrice !== undefined) {
          maxPrice = Number(req.query.maxPrice);
        }
        if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination.",
            });
        }

        if (
            (minPrice !== undefined &&
                (!Number.isFinite(minPrice) || minPrice < 0)) ||
            (maxPrice !== undefined &&
                (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
            (minPrice !== undefined &&
                maxPrice !== undefined &&
                minPrice > maxPrice)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price range.",
            });
        }

        const allowedSorts = [
          "default",
          "price-low",
          "price-high",
        ];

        if (!allowedSorts.includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting option.",
            });
        }

        req.filters = {
            page,
            limit,
            search,
            location,
            category,
            minPrice,
            maxPrice,
            sort,
    };
    next();
}
