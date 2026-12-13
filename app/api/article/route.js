import { escapeRegex, normalizeQuery } from "@/lib/utils";
import Article from "@/models/article";
import { ARTICLE_PAGE_SIZE } from "@/lib/constants";

export async function GET(req) {
    try {
        const url = new URL(req.url);

        const search = normalizeQuery(
            url.searchParams.get("search") || ""
        );

        const category = url.searchParams.get("category") || "";

        const requestedPage = Number(url.searchParams.get("page"));

        const page =
            Number.isInteger(requestedPage) && requestedPage > 0
                ? requestedPage
                : 1;

        const filters = {
            isPublished: true,
        };

        if (search.length >= 3) {
            const searchRegex = new RegExp(
                escapeRegex(search),
                "i"
            );

            filters.$or = [
                { title: searchRegex },
                { excerpt: searchRegex },
                { category: searchRegex },
                { tags: searchRegex },
            ];
        }

        if (category) {
            filters.category = category;
        }

        const skip = (page - 1) * ARTICLE_PAGE_SIZE;

        const [articles, total] = await Promise.all([
            Article.find(filters)
                .sort({ publishedAt: -1, _id: -1 })
                .skip(skip)
                .limit(ARTICLE_PAGE_SIZE)
                .lean(),

            Article.countDocuments(filters),
        ]);

        return Response.json({
            articles,
            pagination: {
                page,
                pageSize: ARTICLE_PAGE_SIZE,
                total,
                totalPages: Math.ceil(total / ARTICLE_PAGE_SIZE),
                hasMore: skip + articles.length < total,
            },
        });
    } catch (err) {
        console.error("Getting articles failed:", err);

        return Response.json(
            { message: "خطا در دریافت مقالات" },
            { status: 500 }
        );
    }
}
