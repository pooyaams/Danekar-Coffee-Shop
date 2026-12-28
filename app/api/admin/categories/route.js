import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex } from "@/lib/utils";

import Category from "@/models/category";
import Product from "@/models/product";

const MAX_SEARCH_LENGTH = 100;

function serializeCategory(category, count = 0) {
    return {
        id: category._id.toString(),
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        productType: category.productType,
        requiresGrind: category.requiresGrind,
        isActive: category.isActive,
        status: category.isActive ? "active" : "inactive",
        sortOrder: category.sortOrder,
        count,
        createdAt: category.createdAt?.toISOString() || null,
        updatedAt: category.updatedAt?.toISOString() || null,
    };
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const search = (searchParams.get("search") || "").trim();
        const status = searchParams.get("status") || "all";

        if (!["all", "active", "inactive"].includes(status)) {
            throw new ApiError("فیلتر وضعیت معتبر نیست.", {
                status: 400,
                code: "INVALID_CATEGORY_STATUS",
            });
        }

        if (search.length > MAX_SEARCH_LENGTH) {
            throw new ApiError("عبارت جست‌وجو بیش از حد طولانی است.", {
                status: 400,
                code: "SEARCH_TOO_LONG",
            });
        }

        await connectToDB();

        const query = {};

        if (status === "active") {
            query.isActive = true;
        } else if (status === "inactive") {
            query.isActive = false;
        }

        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");

            query.$or = [{ name: regex }, { slug: regex }];
        }

        const [categories, total, active, inactive, productCounts] =
            await Promise.all([
                Category.find(query)
                    .sort({ sortOrder: 1, createdAt: 1, _id: 1 })
                    .lean(),

                Category.countDocuments(),

                Category.countDocuments({ isActive: true }),

                Category.countDocuments({ isActive: false }),

                Product.aggregate([
                    {
                        $group: {
                            _id: "$category",
                            count: { $sum: 1 },
                        },
                    },
                ]),
            ]);

        const countMap = new Map(
            productCounts.map((item) => [item._id, item.count]),
        );

        return Response.json({
            success: true,
            data: {
                categories: categories.map((category) =>
                    serializeCategory(
                        category,
                        countMap.get(category.name) || 0,
                    ),
                ),

                stats: {
                    total,
                    active,
                    inactive,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}

export async function POST(request) {
    try {
        let body;

        try {
            body = await request.json();
        } catch {
            throw new ApiError("بدنه درخواست معتبر نیست.", {
                status: 400,
                code: "INVALID_REQUEST_BODY",
            });
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new ApiError("اطلاعات دسته‌بندی معتبر نیست.", {
                status: 400,
                code: "INVALID_CATEGORY_DATA",
            });
        }

        const allowedFields = [
            "name",
            "slug",
            "description",
            "productType",
            "requiresGrind",
            "sortOrder",
        ];

        if (Object.keys(body).some((key) => !allowedFields.includes(key))) {
            throw new ApiError("اطلاعات ارسالی شامل فیلد غیرمجاز است.", {
                status: 400,
                code: "INVALID_CATEGORY_FIELDS",
            });
        }

        const name = typeof body.name === "string" ? body.name.trim() : "";

        const slug =
            typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";

        const description =
            typeof body.description === "string" ? body.description.trim() : "";

        const productType = body.productType;
        const requiresGrind = body.requiresGrind ?? false;
        const sortOrder = body.sortOrder ?? 0;

        if (!name || name.length > 100) {
            throw new ApiError(
                "نام دسته‌بندی باید بین ۱ تا ۱۰۰ کاراکتر باشد.",
                {
                    status: 400,
                    code: "INVALID_CATEGORY_NAME",
                },
            );
        }

        if (
            !slug ||
            slug.length > 100 ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
        ) {
            throw new ApiError("شناسه دسته‌بندی معتبر نیست.", {
                status: 400,
                code: "INVALID_CATEGORY_SLUG",
            });
        }

        if (description.length > 500) {
            throw new ApiError("توضیحات دسته‌بندی بیش از حد طولانی است.", {
                status: 400,
                code: "CATEGORY_DESCRIPTION_TOO_LONG",
            });
        }

        if (!["coffee", "equipment"].includes(productType)) {
            throw new ApiError("نوع محصول معتبر نیست.", {
                status: 400,
                code: "INVALID_PRODUCT_TYPE",
            });
        }

        if (typeof requiresGrind !== "boolean") {
            throw new ApiError("وضعیت نیاز به آسیاب معتبر نیست.", {
                status: 400,
                code: "INVALID_GRIND_SETTING",
            });
        }

        if (!Number.isSafeInteger(sortOrder) || sortOrder < 0) {
            throw new ApiError("ترتیب نمایش معتبر نیست.", {
                status: 400,
                code: "INVALID_SORT_ORDER",
            });
        }

        await connectToDB();

        const existingCategory = await Category.findOne({
            $or: [{ name }, { slug }],
        })
            .select("_id name slug")
            .lean();

        if (existingCategory) {
            const duplicateField =
                existingCategory.name === name ? "نام" : "شناسه";

            throw new ApiError(`این ${duplicateField} قبلاً ثبت شده است.`, {
                status: 409,
                code: "CATEGORY_ALREADY_EXISTS",
            });
        }

        const category = await Category.create({
            name,
            slug,
            description,
            productType,
            requiresGrind,
            sortOrder,
        });

        return Response.json(
            {
                success: true,
                message: "دسته‌بندی با موفقیت ایجاد شد.",
                data: {
                    category: serializeCategory(category.toObject()),
                },
            },
            {
                status: 201,
            },
        );
    } catch (error) {
        if (error?.code === 11000) {
            return apiErrorResponse(
                new ApiError("نام یا شناسه این دسته‌بندی قبلاً ثبت شده است.", {
                    status: 409,
                    code: "CATEGORY_ALREADY_EXISTS",
                }),
            );
        }

        return apiErrorResponse(error);
    }
}
