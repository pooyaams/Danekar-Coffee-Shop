
import { connectToDB } from "@/lib/mongodb";
import Product from "@/models/product";
import Category from "@/models/category";
import Article from "@/models/article";
import {
    MIN_SEARCH_LENGTH,
    MAX_SEARCH_LENGTH,
    PRODUCT_LIMIT,
    ARTICLE_LIMIT,
} from "@/lib/constants";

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
        const { searchParams } = new URL(request.url);

        const rawQuery = searchParams.get("q") || "";
        const query = normalizeQuery(rawQuery);

        const queryLength = Array.from(query).length;

        if (queryLength < MIN_SEARCH_LENGTH) {
            return Response.json(
                {
                    message: "عبارت جستجو باید حداقل ۳ کاراکتر باشد.",
                    code: "SEARCH_QUERY_TOO_SHORT",
                },
                { status: 400 }
            );
        }

        if (queryLength > MAX_SEARCH_LENGTH) {
            return Response.json(
                {
                    message: "عبارت جستجو بیش از حد طولانی است.",
                    code: "SEARCH_QUERY_TOO_LONG",
                },
                { status: 400 }
            );
        }

        await connectToDB();

        const regex = new RegExp(escapeRegex(query), "i");

        const matchingCategories = await Category.find({
            name: regex,
            isActive: true,
        })
            .select("_id")
            .lean();

        const productConditions = [
            { name: regex },
            { shortDescription: regex },
            { description: regex },
            { "details.origin": regex },
            { "details.tastingNotes": regex },
        ];

        if (matchingCategories.length) {
            productConditions.push({
                categoryRef: {
                    $in: matchingCategories.map((category) => category._id),
                },
            });
        }

        const [products, articles] = await Promise.all([
            Product.find({
                isActive: true,
                "variants.stock": { $gt: 0 },
                $or: productConditions,
            })
                .select("name slug category categoryRef images variants")
                .populate({
                    path: "categoryRef",
                    select: "name slug productType requiresGrind",
                })
                .sort({ createdAt: -1 })
                .limit(PRODUCT_LIMIT)
                .lean(),

            Article.find({
                isPublished: true,
                $or: [
                    { title: regex },
                    { excerpt: regex },
                    { tags: regex },
                ],
            })
                .select("title slug category excerpt")
                .sort({ publishedAt: -1, _id: -1 })
                .limit(ARTICLE_LIMIT)
                .lean(),
        ]);

        const formattedProducts = products.map((product) => {
            const availableVariants = product.variants
                .filter((variant) => variant.stock > 0)
                .sort((a, b) => a.price - b.price);

            return {
                _id: product._id,
                name: product.name,
                slug: product.slug,
                category: product.category,
                categoryRef: product.categoryRef,
                price: availableVariants[0]?.price ?? null,
                image: product.images?.[0] || null,
            };
        });

        return Response.json(
            {
                products: formattedProducts,
                articles,
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (error) {
        console.error("search error:", error);

        return Response.json(
            { message: "خطا در جستجو." },
            { status: 500 }
        );
    }
}
