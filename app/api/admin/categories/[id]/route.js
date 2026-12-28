import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";

import Category from "@/models/category";
import Product from "@/models/product";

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

function validateId(id) {
    if (!/^[a-f\d]{24}$/i.test(id)) {
        throw new ApiError("شناسه دسته‌بندی معتبر نیست.", {
            status: 400,
            code: "INVALID_CATEGORY_ID",
        });
    }
}

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        validateId(id);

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
            "isActive",
        ];

        const keys = Object.keys(body);

        if (!keys.length || keys.some((key) => !allowedFields.includes(key))) {
            throw new ApiError("فیلدهای ارسالی معتبر نیستند.", {
                status: 400,
                code: "INVALID_CATEGORY_FIELDS",
            });
        }

        await connectToDB();

        const category = await Category.findById(id);

        if (!category) {
            throw new ApiError("دسته‌بندی موردنظر پیدا نشد.", {
                status: 404,
                code: "CATEGORY_NOT_FOUND",
            });
        }

        const update = {};

        if ("name" in body) {
            if (typeof body.name !== "string") {
                throw new ApiError("نام دسته‌بندی معتبر نیست.", {
                    status: 400,
                    code: "INVALID_CATEGORY_NAME",
                });
            }

            const name = body.name.trim();

            if (!name || name.length > 100) {
                throw new ApiError(
                    "نام دسته‌بندی باید بین ۱ تا ۱۰۰ کاراکتر باشد.",
                    {
                        status: 400,
                        code: "INVALID_CATEGORY_NAME",
                    },
                );
            }

            if (name !== category.name) {
                const hasProducts = await Product.exists({
                    category: category.name,
                });

                if (hasProducts) {
                    throw new ApiError(
                        "این دسته‌بندی محصول دارد و تا زمان اتصال محصولات به شناسه دسته، امکان تغییر نام آن وجود ندارد.",
                        {
                            status: 409,
                            code: "CATEGORY_HAS_PRODUCTS",
                        },
                    );
                }
            }

            update.name = name;
        }

        if ("slug" in body) {
            if (
                typeof body.slug !== "string" ||
                !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
                    body.slug.trim().toLowerCase(),
                ) ||
                body.slug.trim().length > 100
            ) {
                throw new ApiError("شناسه دسته‌بندی معتبر نیست.", {
                    status: 400,
                    code: "INVALID_CATEGORY_SLUG",
                });
            }

            update.slug = body.slug.trim().toLowerCase();
        }

        if ("description" in body) {
            if (
                typeof body.description !== "string" ||
                body.description.trim().length > 500
            ) {
                throw new ApiError("توضیحات دسته‌بندی معتبر نیست.", {
                    status: 400,
                    code: "INVALID_CATEGORY_DESCRIPTION",
                });
            }

            update.description = body.description.trim();
        }

        if ("productType" in body) {
            if (!["coffee", "equipment"].includes(body.productType)) {
                throw new ApiError("نوع محصول معتبر نیست.", {
                    status: 400,
                    code: "INVALID_PRODUCT_TYPE",
                });
            }

            update.productType = body.productType;
        }

        if ("requiresGrind" in body) {
            if (typeof body.requiresGrind !== "boolean") {
                throw new ApiError("وضعیت نیاز به آسیاب معتبر نیست.", {
                    status: 400,
                    code: "INVALID_GRIND_SETTING",
                });
            }

            update.requiresGrind = body.requiresGrind;
        }

        if ("sortOrder" in body) {
            if (!Number.isSafeInteger(body.sortOrder) || body.sortOrder < 0) {
                throw new ApiError("ترتیب نمایش معتبر نیست.", {
                    status: 400,
                    code: "INVALID_SORT_ORDER",
                });
            }

            update.sortOrder = body.sortOrder;
        }

        if ("isActive" in body) {
            if (typeof body.isActive !== "boolean") {
                throw new ApiError("وضعیت دسته‌بندی معتبر نیست.", {
                    status: 400,
                    code: "INVALID_CATEGORY_STATUS",
                });
            }

            update.isActive = body.isActive;
        }

        const duplicate = await Category.findOne({
            _id: { $ne: id },
            $or: [
                { name: update.name ?? category.name },
                { slug: update.slug ?? category.slug },
            ],
        })
            .select("_id")
            .lean();

        if (duplicate) {
            throw new ApiError(
                "نام یا شناسه دسته‌بندی قبلاً استفاده شده است.",
                {
                    status: 409,
                    code: "CATEGORY_ALREADY_EXISTS",
                },
            );
        }

        Object.assign(category, update);

        await category.save();

        const count = await Product.countDocuments({
            category: category.name,
        });

        return Response.json({
            success: true,
            message: "دسته‌بندی با موفقیت ویرایش شد.",
            data: {
                category: serializeCategory(category.toObject(), count),
            },
        });
    } catch (error) {
        if (error?.code === 11000) {
            return apiErrorResponse(
                new ApiError("نام یا شناسه دسته‌بندی قبلاً استفاده شده است.", {
                    status: 409,
                    code: "CATEGORY_ALREADY_EXISTS",
                }),
            );
        }

        return apiErrorResponse(error);
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;

        validateId(id);

        await connectToDB();

        const category = await Category.findById(id).select("name").lean();

        if (!category) {
            throw new ApiError("دسته‌بندی موردنظر پیدا نشد.", {
                status: 404,
                code: "CATEGORY_NOT_FOUND",
            });
        }

        const hasProducts = await Product.exists({
            category: category.name,
        });

        if (hasProducts) {
            throw new ApiError(
                "این دسته‌بندی به محصولات متصل است. ابتدا آن را غیرفعال کنید.",
                {
                    status: 409,
                    code: "CATEGORY_HAS_PRODUCTS",
                },
            );
        }

        const deletedCategory = await Category.findOneAndDelete({
            _id: id,
        });

        if (!deletedCategory) {
            throw new ApiError("دسته‌بندی حذف نشد. لطفاً دوباره تلاش کنید.", {
                status: 409,
                code: "CATEGORY_DELETE_CONFLICT",
            });
        }

        return Response.json({
            success: true,
            message: "دسته‌بندی با موفقیت حذف شد.",
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
