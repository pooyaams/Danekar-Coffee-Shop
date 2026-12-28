import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex } from "@/lib/utils";

import Coupon from "@/models/coupon";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;
const MAX_VALIDITY_DAYS = 3650;

function getCouponStatus(coupon, now = new Date()) {
    if (!coupon.isActive) return "inactive";

    if (coupon.expiresAt <= now) return "expired";

    if (
        coupon.usedCount + coupon.reservedCount >=
        coupon.usageLimit
    ) {
        return "exhausted";
    }

    return "active";
}

function serializeCoupon(coupon, now) {
    const usedCount = coupon.usedCount ?? 0;
    const reservedCount = coupon.reservedCount ?? 0;
    const usageLimit = coupon.usageLimit ?? 0;

    const normalizedCoupon = {
        ...coupon,
        usedCount,
        reservedCount,
        usageLimit,
    };

    return {
        id: coupon._id.toString(),
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,

        usageLimit,
        usedCount,
        reservedCount,
        remainingUsage: Math.max(
            0,
            usageLimit - usedCount - reservedCount
        ),

        validityDays: coupon.validityDays,
        expiresAt: coupon.expiresAt?.toISOString() || null,

        isActive: coupon.isActive,
        status: getCouponStatus(normalizedCoupon, now),

        minimumPurchase: coupon.minimumPurchase,
        maximumDiscount: coupon.maximumDiscount,

        createdAt: coupon.createdAt?.toISOString() || null,
    };
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Number(searchParams.get("page") || 1);
        const limit = Number(
            searchParams.get("limit") || DEFAULT_LIMIT
        );

        const status = searchParams.get("status") || "all";
        const search = (searchParams.get("search") || "").trim();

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
            !["all", "active", "inactive", "expired"].includes(status)
        ) {
            throw new ApiError("فیلتر وضعیت معتبر نیست.", {
                status: 400,
                code: "INVALID_COUPON_STATUS",
            });
        }

        if (search.length > MAX_SEARCH_LENGTH) {
            throw new ApiError("عبارت جست‌وجو بیش از حد طولانی است.", {
                status: 400,
                code: "SEARCH_TOO_LONG",
            });
        }

        await connectToDB();

        const now = new Date();
        const query = {};

        if (status === "active") {
            query.isActive = true;
            query.expiresAt = { $gt: now };
        } else if (status === "inactive") {
            query.isActive = false;
        } else if (status === "expired") {
            query.expiresAt = { $lte: now };
        }

        if (search) {
            query.code = new RegExp(escapeRegex(search), "i");
        }

        const skip = (page - 1) * limit;

        const [
            coupons,
            total,
            allCount,
            activeCount,
            inactiveCount,
            expiredCount,
            exhaustedCount,
        ] = await Promise.all([
            Coupon.find(query)
                .select(
                    "code discountPercentage usageLimit usedCount reservedCount validityDays expiresAt isActive minimumPurchase maximumDiscount createdAt"
                )
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .skip(skip)
                .limit(limit)
                .lean(),

            Coupon.countDocuments(query),

            Coupon.countDocuments(),

            Coupon.countDocuments({
                isActive: true,
                expiresAt: { $gt: now },
            }),

            Coupon.countDocuments({
                isActive: false,
            }),

            Coupon.countDocuments({
                expiresAt: { $lte: now },
            }),

            Coupon.countDocuments({
                $expr: {
                    $gte: [
                        {
                            $add: [
                                { $ifNull: ["$usedCount", 0] },
                                { $ifNull: ["$reservedCount", 0] },
                            ],
                        },
                        "$usageLimit",
                    ],
                },
            }),
        ]);

        return Response.json({
            success: true,
            data: {
                coupons: coupons.map((coupon) =>
                    serializeCoupon(coupon, now)
                ),

                stats: {
                    total: allCount,
                    active: activeCount,
                    inactive: inactiveCount,
                    expired: expiredCount,
                    exhausted: exhaustedCount,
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

        const {
            code,
            discountPercentage,
            usageLimit,
            validityDays,
            minimumPurchase = 0,
            maximumDiscount = null,
        } = body || {};

        const normalizedCode =
            typeof code === "string" ? code.trim().toUpperCase() : "";

        if (
            normalizedCode.length < 3 ||
            normalizedCode.length > 30 ||
            !/^[A-Z0-9_-]+$/.test(normalizedCode)
        ) {
            throw new ApiError(
                "کد تخفیف باید بین ۳ تا ۳۰ کاراکتر و شامل حروف انگلیسی، عدد، خط تیره یا زیرخط باشد.",
                {
                    status: 400,
                    code: "INVALID_COUPON_CODE",
                }
            );
        }

        if (
            !Number.isSafeInteger(discountPercentage) ||
            discountPercentage < 1 ||
            discountPercentage > 100
        ) {
            throw new ApiError("درصد تخفیف باید بین ۱ تا ۱۰۰ باشد.", {
                status: 400,
                code: "INVALID_DISCOUNT_PERCENTAGE",
            });
        }

        if (
            !Number.isSafeInteger(usageLimit) ||
            usageLimit < 1
        ) {
            throw new ApiError("ظرفیت استفاده باید حداقل ۱ باشد.", {
                status: 400,
                code: "INVALID_USAGE_LIMIT",
            });
        }

        if (
            !Number.isSafeInteger(validityDays) ||
            validityDays < 1 ||
            validityDays > MAX_VALIDITY_DAYS
        ) {
            throw new ApiError(
                "مدت اعتبار باید بین ۱ تا ۳۶۵۰ روز باشد.",
                {
                    status: 400,
                    code: "INVALID_VALIDITY_DAYS",
                }
            );
        }

        if (
            !Number.isSafeInteger(minimumPurchase) ||
            minimumPurchase < 0
        ) {
            throw new ApiError("حداقل خرید معتبر نیست.", {
                status: 400,
                code: "INVALID_MINIMUM_PURCHASE",
            });
        }

        if (
            maximumDiscount !== null &&
            (!Number.isSafeInteger(maximumDiscount) ||
                maximumDiscount < 0)
        ) {
            throw new ApiError("سقف تخفیف معتبر نیست.", {
                status: 400,
                code: "INVALID_MAXIMUM_DISCOUNT",
            });
        }

        await connectToDB();

        const existingCoupon = await Coupon.exists({
            code: normalizedCode,
        });

        if (existingCoupon) {
            throw new ApiError("این کد تخفیف قبلاً ثبت شده است.", {
                status: 409,
                code: "COUPON_CODE_EXISTS",
            });
        }

        const expiresAt = new Date(
            Date.now() + validityDays * 24 * 60 * 60 * 1000
        );

        const coupon = await Coupon.create({
            code: normalizedCode,
            discountPercentage,
            usageLimit,
            validityDays,
            expiresAt,
            minimumPurchase,
            maximumDiscount,
            isActive: true,
        });

        return Response.json(
            {
                success: true,
                message: "کد تخفیف با موفقیت ایجاد شد.",
                data: {
                    coupon: serializeCoupon(
                        coupon.toObject(),
                        new Date()
                    ),
                },
            },
            {
                status: 201,
            }
        );
    } catch (error) {
        if (error?.code === 11000) {
            return apiErrorResponse(
                new ApiError("این کد تخفیف قبلاً ثبت شده است.", {
                    status: 409,
                    code: "COUPON_CODE_EXISTS",
                })
            );
        }

        return apiErrorResponse(error);
    }
}