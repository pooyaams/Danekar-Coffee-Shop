import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";
import { generateTrackingCode } from "@/lib/generateTrackingCode";
import { createMockPayment } from "@/lib/mockPayment";

import {
    ApiError,
    apiErrorResponse,
} from "@/lib/api-error";

import { checkoutSchema } from "@/validators/order";

import Cart from "@/models/cart";
import Product from "@/models/product";
import Order from "@/models/order";
import Coupon from "@/models/coupon";
import CouponUsage from "@/models/couponUsage";
import PaymentAttempt from "@/models/paymentAttempt";

import {
    findCartVariant,
    validateCartItems,
} from "@/lib/cartValidation";

import { SHIPPING_FEE } from "@/lib/constants";

export async function POST(req) {
    let session;

    try {
        if (
            process.env.NODE_ENV === "production" ||
            process.env.MOCK_PAYMENTS_ENABLED !== "true"
        ) {
            throw new ApiError(
                "در حال حاضر امکان ثبت سفارش وجود ندارد.",
                {
                    status: 503,
                    code: "PAYMENT_UNAVAILABLE",
                }
            );
        }

        const baseUrl = process.env.APP_URL;

        if (!baseUrl) {
            throw new ApiError(
                "آدرس اصلی برنامه تنظیم نشده است.",
                {
                    status: 500,
                    code: "APP_URL_NOT_CONFIGURED",
                }
            );
        }

        // احراز هویت
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            throw new ApiError(
                "برای ثبت سفارش ابتدا وارد حساب کاربری شوید.",
                {
                    status: 401,
                    code: "UNAUTHORIZED",
                }
            );
        }

        // دریافت اطلاعات درخواست
        let body;

        try {
            body = await req.json();
        } catch {
            throw new ApiError(
                "اطلاعات ارسالی معتبر نیست.",
                {
                    status: 400,
                    code: "INVALID_JSON",
                }
            );
        }

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            throw new ApiError(
                "ساختار اطلاعات ارسالی معتبر نیست.",
                {
                    status: 400,
                    code: "INVALID_REQUEST_BODY",
                }
            );
        }

        // اعتبارسنجی اطلاعات فرم
        const validation = checkoutSchema.safeParse(body);

        if (!validation.success) {
            throw new ApiError(
                "اطلاعات فرم معتبر نیست.",
                {
                    status: 422,
                    code: "VALIDATION_ERROR",
                    details: validation.error.flatten(),
                }
            );
        }

        const {
            fullName,
            phone,
            email,
            province,
            city,
            address,
            plaque,
            unit,
            postalCode,
            note,
        } = validation.data;

        // اعتبارسنجی کد تخفیف
        if (
            body.couponCode !== undefined &&
            body.couponCode !== null &&
            typeof body.couponCode !== "string"
        ) {
            throw new ApiError(
                "کد تخفیف معتبر نیست.",
                {
                    status: 422,
                    code: "INVALID_COUPON_CODE",
                }
            );
        }

        const couponCode = body.couponCode
            ? body.couponCode.trim().toUpperCase()
            : "";

        if (couponCode.length > 30) {
            throw new ApiError(
                "طول کد تخفیف معتبر نیست.",
                {
                    status: 422,
                    code: "INVALID_COUPON_CODE",
                }
            );
        }

        if (!Array.isArray(body.cartSnapshot)) {
            throw new ApiError(
                "اطلاعات سبد خرید معتبر نیست.",
                {
                    status: 400,
                    code: "INVALID_CART_SNAPSHOT",
                }
            );
        }

        await connectToDB();

        session = await mongoose.startSession();

        let createdOrderId = null;
        let createdAttemptId = null;
        let orderTotalPrice = 0;
        let createdTrackingCode = null;

        // ایجاد سفارش و تلاش پرداخت در یک تراکنش
        await session.withTransaction(async () => {
            const cart = await Cart.findOne({
                user: userId,
            })
                .session(session)
                .lean();

            if (!cart || !cart.items?.length) {
                throw new ApiError(
                    "سبد خرید شما خالی است.",
                    {
                        status: 400,
                        code: "EMPTY_CART",
                    }
                );
            }

            const products = await Product.find({
                _id: {
                    $in: cart.items.map((item) => item.product),
                },
            }).session(session);

            const productMap = new Map(
                products.map((product) => [
                    product._id.toString(),
                    product,
                ])
            );

            const preparedItems = cart.items.map((item) => {
                const product = productMap.get(item.product.toString());

                return {
                    _id: item._id.toString(),
                    product,
                    variant: findCartVariant(product, item.variantId),
                    grind: item.grind,
                    quantity: item.quantity,
                };
            });

            const validatedItems = validateCartItems(preparedItems);

            const currentSnapshot = validatedItems.map((item) => ({
                itemId: item._id,
                quantity: item.quantity,
                isValid: item.isValid,
                validationError: item.validationError,
                unitPrice: item.isValid ? item.variant.price : null,
            }));

            const normalizeSnapshot = (snapshot) =>
                snapshot
                    .map((item) => ({
                        itemId: String(item.itemId),
                        quantity: item.quantity,
                        isValid: item.isValid,
                        validationError: item.validationError ?? null,
                        unitPrice: item.unitPrice ?? null,
                    }))
                    .sort((a, b) => a.itemId.localeCompare(b.itemId));

            const expectedSnapshot = normalizeSnapshot(body.cartSnapshot);
            const actualSnapshot = normalizeSnapshot(currentSnapshot);

            const snapshotChanged =
                JSON.stringify(expectedSnapshot) !==
                JSON.stringify(actualSnapshot);

            if (snapshotChanged) {
                throw new ApiError(
                    "وضعیت یا قیمت سبد خرید تغییر کرده است. لطفاً سبد خرید را دوباره بررسی کنید.",
                    {
                        status: 409,
                        code: "CART_CHANGED",
                    }
                );
            }

            const validItems = validatedItems.filter(
                (item) => item.isValid
            );

            if (validItems.length === 0) {
                throw new ApiError(
                    "هیچ محصول معتبری برای ثبت سفارش وجود ندارد.",
                    {
                        status: 400,
                        code: "NO_VALID_ITEMS",
                    }
                );
            }

            const orderItems = [];
            const stockRequirements = new Map();

            let subtotal = 0;

            for (const item of validItems) {
                const { product, variant, quantity } = item;

                const stockKey = `${product._id}:${variant._id}`;
                const currentRequirement = stockRequirements.get(stockKey);

                if (currentRequirement) {
                    currentRequirement.quantity += quantity;
                } else {
                    stockRequirements.set(stockKey, {
                        productName: product.name,
                        quantity,
                        availableStock: variant.stock ?? 0,
                    });
                }

                const itemTotalPrice = variant.price * quantity;

                subtotal += itemTotalPrice;

                orderItems.push({
                    product: product._id,
                    productName: product.name,
                    productImage: product.images?.[0] || "",
                    variantId: variant._id,
                    variantLabel: variant.label,
                    weight: variant.weight,
                    grind: item.grind,
                    unitPrice: variant.price,
                    quantity,
                    totalPrice: itemTotalPrice,
                });
            }

            // بررسی موجودی تجمیع‌شده
            for (const requirement of stockRequirements.values()) {
                if (
                    requirement.quantity >
                    requirement.availableStock
                ) {
                    throw new ApiError(
                        `موجودی محصول ${requirement.productName} کافی نیست.`,
                        {
                            status: 409,
                            code: "INSUFFICIENT_STOCK",
                            details: {
                                requestedQuantity: requirement.quantity,
                                availableStock: requirement.availableStock,
                            },
                        }
                    );
                }
            }

            // بررسی و محاسبه تخفیف
            let coupon = null;
            let discountAmount = 0;

            if (couponCode) {
                coupon = await Coupon.findOne({
                    code: couponCode,
                }).session(session);

                if (!coupon) {
                    throw new ApiError(
                        "کد تخفیف پیدا نشد.",
                        {
                            status: 404,
                            code: "COUPON_NOT_FOUND",
                        }
                    );
                }

                const now = new Date();

                if (!coupon.isActive) {
                    throw new ApiError(
                        "این کد تخفیف غیرفعال است.",
                        {
                            status: 409,
                            code: "COUPON_INACTIVE",
                        }
                    );
                }

                if (
                    !coupon.expiresAt ||
                    coupon.expiresAt <= now
                ) {
                    throw new ApiError(
                        "اعتبار این کد تخفیف به پایان رسیده است.",
                        {
                            status: 409,
                            code: "COUPON_EXPIRED",
                        }
                    );
                }

                if (coupon.usedCount >= coupon.usageLimit) {
                    throw new ApiError(
                        "ظرفیت استفاده از این کد تخفیف تکمیل شده است.",
                        {
                            status: 409,
                            code: "COUPON_USAGE_LIMIT_REACHED",
                        }
                    );
                }

                // بررسی مصرف قبلی کوپن توسط همین کاربر
                const previousUsage = await CouponUsage.findOne({
                    coupon: coupon._id,
                    user: userId,
                }).session(session);

                if (previousUsage) {
                    throw new ApiError(
                        "شما قبلاً از این کد تخفیف استفاده کرده‌اید.",
                        {
                            status: 409,
                            code: "COUPON_ALREADY_USED",
                        }
                    );
                }

                if (subtotal < coupon.minimumPurchase) {
                    throw new ApiError(
                        "مبلغ سفارش برای استفاده از این کد تخفیف کافی نیست.",
                        {
                            status: 400,
                            code: "COUPON_MINIMUM_PURCHASE",
                            details: {
                                minimumPurchase: coupon.minimumPurchase,
                                currentSubtotal: subtotal,
                            },
                        }
                    );
                }

                discountAmount = Math.floor(
                    (subtotal * coupon.discountPercentage) / 100
                );

                discountAmount = Math.min(
                    discountAmount,
                    coupon.maximumDiscount ?? Infinity
                );
            }

            // محاسبه مبلغ نهایی
            const shippingFee = subtotal > 0
                ? SHIPPING_FEE
                : 0;

            const totalPrice =
                subtotal - discountAmount + shippingFee;

            // لغو سفارش‌های قبلی که هنوز پرداخت نشده‌اند
            const previousPendingOrders = await Order.find({
                user: userId,
                status: "pending",
                paymentStatus: "unpaid",
            })
                .select("_id")
                .session(session)
                .lean();

            if (previousPendingOrders.length > 0) {
                const previousOrderIds = previousPendingOrders.map(
                    (order) => order._id
                );

                // لغو سفارش‌های پرداخت‌نشده قبلی
                const cancelResult = await Order.updateMany(
                    {
                        _id: { $in: previousOrderIds },
                        user: userId,
                        status: "pending",
                        paymentStatus: "unpaid",
                    },
                    {
                        $set: {
                            status: "cancelled",
                        },
                    },
                    { session }
                );

                if (
                    cancelResult.modifiedCount !== previousPendingOrders.length
                ) {
                    throw new ApiError(
                        "وضعیت سفارش قبلی تغییر کرده است. لطفاً دوباره تلاش کنید.",
                        {
                            status: 409,
                            code: "PREVIOUS_ORDER_STATE_CHANGED",
                        }
                    );
                }

                // بستن تلاش‌های پرداخت مربوط به سفارش‌های لغوشده
                await PaymentAttempt.updateMany(
                    {
                        order: { $in: previousOrderIds },
                        user: userId,
                        status: "pending",
                    },
                    {
                        $set: {
                            status: "failed",
                            failureReason:
                                "سفارش به دلیل ثبت سفارش جدید لغو شد.",
                        },
                    },
                    { session }
                );
            }

            const trackingCode = generateTrackingCode();

            // ایجاد سفارش موقت
            const [order] = await Order.create(
                [
                    {
                        trackingCode,

                        user: userId,

                        fullName,
                        phone,
                        email,
                        province,
                        city,
                        address,
                        plaque,
                        unit,
                        postalCode,

                        items: orderItems,

                        subtotal,
                        discountAmount,
                        shippingFee,
                        totalPrice,

                        coupon: coupon?._id ?? null,
                        couponCode: coupon?.code ?? null,

                        note,

                        status: "pending",
                        paymentStatus: "unpaid",
                    },
                ],
                {
                    session,
                }
            );

            // ایجاد تلاش پرداخت
            const [paymentAttempt] = await PaymentAttempt.create(
                [
                    {
                        order: order._id,
                        user: userId,
                        amount: totalPrice,
                        provider: "mock",
                        status: "pending",
                    },
                ],
                {
                    session,
                }
            );

            createdOrderId = order._id.toString();
            createdAttemptId = paymentAttempt._id.toString();
            orderTotalPrice = totalPrice;
            createdTrackingCode = order.trackingCode;
        });

        // تراکنش با موفقیت commit شده است.
        // ساخت لینک پرداخت خارج از تراکنش انجام می‌شود.
        const mockPayment = await createMockPayment({
            attemptId: createdAttemptId,
            baseUrl,
        });

        // ذخیره authority مربوط به پرداخت آزمایشی
        const attemptUpdate = await PaymentAttempt.updateOne(
            {
                _id: createdAttemptId,
                order: createdOrderId,
                user: userId,
                provider: "mock",
                status: "pending",
            },
            {
                $set: {
                    authority: mockPayment.authority,
                },
            }
        );

        if (attemptUpdate.matchedCount !== 1) {
            throw new ApiError(
                "ایجاد اطلاعات پرداخت با مشکل مواجه شد.",
                {
                    status: 500,
                    code: "PAYMENT_ATTEMPT_UPDATE_FAILED",
                }
            );
        }

        return Response.json(
            {
                success: true,
                message: "سفارش با موفقیت ثبت شد.",
                data: {
                    orderId: createdOrderId,
                    attemptId: createdAttemptId,
                    totalPrice: orderTotalPrice,
                    trackingCode: createdTrackingCode,
                    paymentUrl: mockPayment.paymentUrl,
                },
            },
            {
                status: 201,
            }
        );

    } catch (error) {
        return apiErrorResponse(error);

    } finally {
        if (session) {
            await session.endSession();
        }
    }
}
