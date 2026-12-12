import { db } from "../../prisma/db.ts";

const categories = [
    {
        name: "Photography",
        description: "Professional event photography",
    },
    {
        name: "Videography",
        description: "Video recording and production",
    },
    {
        name: "Catering",
        description: "Food and catering services",
    },
    {
        name: "Decoration",
        description: "Event decoration and styling",
    },
    {
        name: "Music & DJ",
        description: "DJs, musicians and live music",
    },
    {
        name: "Venue",
        description: "Event venues and reception spaces",
    },
    {
        name: "Beauty & Makeup",
        description: "Makeup, hairstyling and beauty services",
    },
    {
        name: "Event planning",
        description: "Event organization and coordination",
    },
    {
        name: "Transportation",
        description: "Event transportation services",
    },
    {
        name: "Cake & Pastry",
        description: "Custom cakes, desserts and pastries",
    },
    {
        name: "Entertainment",
        description: "Performers, shows and event activities",
    },
    {
        name: "Other",
        description: "Other event-related services",
    },
];

export async function seedCategories() {
    let created = 0;

    for (const category of categories) {
        const existing = await db.orm.public.ServiceCategory
            .where({ name: category.name })
            .select("id")
            .first();

        if (!existing) {
            await db.orm.public.ServiceCategory.create({
                name: category.name,
                description: category.description,
            });

            created++;
        }
    }

    console.log(
        `Service categories initialized: ${created} new categories`
    );
}
