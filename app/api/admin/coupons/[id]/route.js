import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";

import Coupon from "@/models/coupon";
import CouponUsage from "@/models/couponUsage";
import Order from "@/models/order";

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

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        if (!/^[a-f\d]{24}$/i.test(id)) {
            throw new ApiError("شناسه کوپن معتبر نیست.", {
                status: 400,
                code: "INVALID_COUPON_ID",
            });
        }

        let body;

        try {
            body = await request.json();
        } catch {
            throw new ApiError("بدنه درخواست معتبر نیست.", {
                status: 400,
                code: "INVALID_REQUEST_BODY",
            });
        }

        if (
            !body ||
            typeof body.isActive !== "boolean" ||
            Object.keys(body).length !== 1
        ) {
            throw new ApiError(
                "فقط مقدار فعال یا غیرفعال بودن کوپن قابل تغییر است.",
                {
                    status: 400,
                    code: "INVALID_COUPON_UPDATE",
                }
            );
        }

        await connectToDB();

        if (body.isActive) {
            const couponToActivate = await Coupon.findById(id)
                .select("expiresAt usedCount reservedCount usageLimit")
                .lean();

            if (!couponToActivate) {
                throw new ApiError("کوپن موردنظر پیدا نشد.", {
                    status: 404,
                    code: "COUPON_NOT_FOUND",
                });
            }

            const isExpired =
                couponToActivate.expiresAt <= new Date();

            const usedCount = couponToActivate.usedCount ?? 0;
            const reservedCount = couponToActivate.reservedCount ?? 0;

            const isExhausted =
                usedCount + reservedCount >=
                couponToActivate.usageLimit;

            if (isExpired || isExhausted) {
                throw new ApiError(
                    isExpired
                        ? "کوپن منقضی‌شده قابل فعال‌سازی نیست."
                        : "ظرفیت استفاده از این کوپن تکمیل شده است.",
                    {
                        status: 409,
                        code: isExpired
                            ? "COUPON_EXPIRED"
                            : "COUPON_EXHAUSTED",
                    }
                );
            }
        }

        const coupon = await Coupon.findByIdAndUpdate(
            id,
            {
                $set: {
                    isActive: body.isActive,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        )
            .select(
                "code discountPercentage usageLimit usedCount reservedCount validityDays expiresAt isActive minimumPurchase maximumDiscount createdAt"
            )
            .lean();

        if (!coupon) {
            throw new ApiError("کوپن موردنظر پیدا نشد.", {
                status: 404,
                code: "COUPON_NOT_FOUND",
            });
        }

        const usedCount = coupon.usedCount ?? 0;
        const reservedCount = coupon.reservedCount ?? 0;

        const normalizedCoupon = {
            ...coupon,
            usedCount,
            reservedCount,
        };

        return Response.json({
            success: true,
            message: body.isActive
                ? "کوپن فعال شد."
                : "کوپن غیرفعال شد.",
            data: {
                coupon: {
                    id: coupon._id.toString(),
                    code: coupon.code,
                    discountPercentage: coupon.discountPercentage,
                    usageLimit: coupon.usageLimit,
                    usedCount,
                    reservedCount,
                    remainingUsage: Math.max(
                        0,
                        coupon.usageLimit -
                            usedCount -
                            reservedCount
                    ),
                    validityDays: coupon.validityDays,
                    expiresAt: coupon.expiresAt?.toISOString() || null,
                    isActive: coupon.isActive,
                    status: getCouponStatus(normalizedCoupon),
                    minimumPurchase: coupon.minimumPurchase,
                    maximumDiscount: coupon.maximumDiscount,
                    createdAt: coupon.createdAt?.toISOString() || null,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;

        if (!/^[a-f\d]{24}$/i.test(id)) {
            throw new ApiError("شناسه کوپن معتبر نیست.", {
                status: 400,
                code: "INVALID_COUPON_ID",
            });
        }

        await connectToDB();

        const coupon = await Coupon.findById(id)
            .select("usedCount reservedCount")
            .lean();

        if (!coupon) {
            throw new ApiError("کوپن موردنظر پیدا نشد.", {
                status: 404,
                code: "COUPON_NOT_FOUND",
            });
        }

        const usedCount = coupon.usedCount ?? 0;
        const reservedCount = coupon.reservedCount ?? 0;

        if (usedCount > 0 || reservedCount > 0) {
            throw new ApiError(
                "این کوپن مصرف یا رزرو شده است و امکان حذف آن وجود ندارد.",
                {
                    status: 409,
                    code: "COUPON_HAS_USAGE",
                }
            );
        }

        const [existingUsage, existingOrder] = await Promise.all([
            CouponUsage.exists({
                coupon: id,
            }),

            Order.exists({
                coupon: id,
            }),
        ]);

        if (existingUsage || existingOrder) {
            throw new ApiError(
                "برای این کوپن سابقه سفارش یا مصرف ثبت شده است؛ امکان حذف آن وجود ندارد.",
                {
                    status: 409,
                    code: "COUPON_HAS_HISTORY",
                }
            );
        }

        // شرط صفر بودن شمارنده‌ها از حذف هم‌زمان کوپن در حال مصرف جلوگیری می‌کند.
        const deletedCoupon = await Coupon.findOneAndDelete({
            _id: id,
            $and: [
                {
                    $or: [
                        { usedCount: 0 },
                        { usedCount: { $exists: false } },
                    ],
                },
                {
                    $or: [
                        { reservedCount: 0 },
                        { reservedCount: { $exists: false } },
                    ],
                },
            ],
        });

        if (!deletedCoupon) {
            throw new ApiError(
                "کوپن در حال استفاده است یا امکان حذف آن وجود ندارد.",
                {
                    status: 409,
                    code: "COUPON_DELETE_CONFLICT",
                }
            );
        }

        return Response.json({
            success: true,
            message: "کوپن با موفقیت حذف شد.",
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}