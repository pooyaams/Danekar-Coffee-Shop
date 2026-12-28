
import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex, normalizeQuery } from "@/lib/utils";
import { formatPersianDate } from "@/lib/admin/dashboard";

import Review from "@/models/review";
import User from "@/models/user";
import Product from "@/models/product";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

const REVIEW_STATUSES = ["pending", "approved", "rejected"];

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || DEFAULT_LIMIT);
        const status = searchParams.get("status") || "all";
        const search = normalizeQuery(searchParams.get("search") || "");

        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > MAX_LIMIT
        ) {
            throw new ApiError("اطلاعات صفحه‌بندی معتبر نیست.", {
                status: 400,
                code: "INVALID_PAGINATION",
            });
        }

        if (
            status !== "all" &&
            !REVIEW_STATUSES.includes(status)
        ) {
            throw new ApiError("وضعیت نظر معتبر نیست.", {
                status: 400,
                code: "INVALID_REVIEW_STATUS",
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

        if (status !== "all") {
            query.status = status;
        }

        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");

            const [users, products] = await Promise.all([
                User.find({ fullName: regex }).select("_id").lean(),
                Product.find({ name: regex }).select("_id").lean(),
            ]);

            const searchConditions = [
                { comment: regex },
            ];

            if (users.length) {
                searchConditions.push({
                    user: { $in: users.map((user) => user._id) },
                });
            }

            if (products.length) {
                searchConditions.push({
                    product: {
                        $in: products.map((product) => product._id),
                    },
                });
            }

            query.$or = searchConditions;
        }

        const skip = (page - 1) * limit;

        const [
            reviews,
            total,
            pendingCount,
            approvedCount,
            rejectedCount,
            allCount,
        ] = await Promise.all([
            Review.find(query)
                .populate("user", "fullName phone")
                .populate("product", "name images slug")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Review.countDocuments(query),

            Review.countDocuments({ status: "pending" }),
            Review.countDocuments({ status: "approved" }),
            Review.countDocuments({ status: "rejected" }),
            Review.countDocuments(),
        ]);

        const formattedReviews = reviews.map((review) => ({
            id: review._id.toString(),

            customer: review.user?.fullName || "کاربر حذف‌شده",
            phone: review.user?.phone || null,

            product: review.product?.name || "محصول حذف‌شده",
            productImage: review.product?.images?.[0] || null,
            productId: review.product?._id?.toString() || null,

            rating: review.rating,
            comment: review.comment,

            status: review.status,

            createdAt: review.createdAt,
            date: formatPersianDate(review.createdAt),
        }));

        return Response.json({
            success: true,
            data: {
                reviews: formattedReviews,

                stats: {
                    total: allCount,
                    pending: pendingCount,
                    approved: approvedCount,
                    rejected: rejectedCount,
                },

                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
