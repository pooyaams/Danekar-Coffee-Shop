
import { connectToDB } from "@/lib/mongodb";
import Product from "@/models/product";
import { PAGE_SIZE } from "@/lib/constants";

const SORT_OPTIONS = {
    newest: { createdAt: -1, _id: -1 },
    popular: { soldCount: -1, _id: -1 },
    cheapest: { minPrice: 1, _id: 1 },
    expensive: { minPrice: -1, _id: -1 },
    rating: { ratingAverage: -1, ratingCount: -1, _id: -1 },
};

function parseArray(value) {
    if (!value) return [];

    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function normalizeQuery(value) {
    return value
        .trim()
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/\s+/g, " ");
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
    try {
        await connectToDB();

        const { searchParams } = new URL(request.url);

        const page = Math.max(
            1,
            Number.parseInt(searchParams.get("page") || "1", 10) || 1
        );

        const search = normalizeQuery(
            searchParams.get("search") || ""
        ).slice(0, 100);

        const categories = parseArray(searchParams.get("categories"));
        const roasts = parseArray(searchParams.get("roasts"));
        const processes = parseArray(searchParams.get("processes"));

        const maxPrice = Number(searchParams.get("maxPrice"));
        const minRating = Number(searchParams.get("minRating")) || 0;

        const sort = searchParams.get("sort") || "newest";
        const sortOption = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

        const filter = {
            isActive: true,
            "variants.0": { $exists: true },
            "variants.stock": { $gt: 0 },
        };

        if (search.length >= 3) {
            const searchRegex = new RegExp(
                escapeRegex(search),
                "i"
            );

            filter.$or = [
                { name: searchRegex },
                { shortDescription: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { "details.origin": searchRegex },
                { "details.tastingNotes": searchRegex },
            ];
        }

        if (categories.length) {
            filter.category = { $in: categories };
        }

        if (roasts.length) {
            filter["details.roast"] = { $in: roasts };
        }

        if (processes.length) {
            filter["details.process"] = { $in: processes };
        }

        if (Number.isFinite(maxPrice) && maxPrice > 0) {
            filter.minPrice = { $lte: maxPrice };
        }

        if (minRating > 0) {
            filter.ratingAverage = { $gte: minRating };
        }

        const skip = (page - 1) * PAGE_SIZE;

        const [products, total] = await Promise.all([
            Product.find(filter)
                .select(
                    "name slug shortDescription category productType details badge images variants minPrice ratingAverage ratingCount soldCount createdAt"
                )
                .sort(sortOption)
                .skip(skip)
                .limit(PAGE_SIZE)
                .lean(),

            Product.countDocuments(filter),
        ]);

        return Response.json({
            products,
            pagination: {
                page,
                pageSize: PAGE_SIZE,
                total,
                totalPages: Math.ceil(total / PAGE_SIZE),
                hasMore: skip + products.length < total,
            },
        });
    } catch (error) {
        console.error("GET /api/product error:", error);

        return Response.json(
            { message: "خطا در دریافت محصولات." },
            { status: 500 }
        );
    }
}
