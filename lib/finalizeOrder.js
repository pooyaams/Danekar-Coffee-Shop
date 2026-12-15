import mongoose from "mongoose";
import Order from "@/models/order";
import PaymentAttempt from "@/models/paymentAttempt";
import Cart from "@/models/cart";
import Product from "@/models/product";
import Coupon from "@/models/coupon";
import CouponUsage from "@/models/couponUsage";
import { PAYMENT_WINDOW_MS } from "@/lib/constants";

class FulfillmentError extends Error {
    constructor(message, reason) {
        super(message);
        this.name = "FulfillmentError";
        this.reason = reason;
    }
}

export async function finalizeOrder({
                                        orderId,
                                        attemptId,
                                        userId,
                                        referenceId,
                                    }) {
    if (!orderId || !attemptId || !userId) {
        throw new Error("اطلاعات نهایی‌سازی سفارش ناقص است.");
    }

    if (
        !mongoose.Types.ObjectId.isValid(orderId) ||
        !mongoose.Types.ObjectId.isValid(attemptId) ||
        !mongoose.Types.ObjectId.isValid(userId)
    ) {
        throw new Error("شناسه‌های ارسالی نامعتبر هستند.");
    }

    const session = await mongoose.startSession();

    try {
        let paymentData;

        let paymentExpired = false;

        // مرحله اول: ثبت مستقل موفقیت پرداخت
        await session.withTransaction(async () => {
            const order = await Order.findOne({
                _id: orderId,
                user: userId,
            }).session(session);

            if (!order) {
                const error = new Error("سفارش پیدا نشد.");
                error.statusCode = 404;
                throw error;
            }

            // سفارش لغوشده نباید امکان پرداخت داشته باشد.
            if (order.status === "cancelled") {
                const error = new Error(
                    "این سفارش لغو شده و امکان پرداخت آن وجود ندارد."
                );
                error.statusCode = 409;
                throw error;
            }

            const attempt = await PaymentAttempt.findOne({
                _id: attemptId,
                order: order._id,
                user: userId,
                provider: "mock",
            }).session(session);

            if (!attempt) {
                const error = new Error("تلاش پرداخت پیدا نشد.");
                error.statusCode = 404;
                throw error;
            }

            if (attempt.amount !== order.totalPrice) {
                throw new Error(
                    "مبلغ تلاش پرداخت با مبلغ سفارش مطابقت ندارد."
                );
            }

            if (!attempt.authority) {
                throw new Error("اطلاعات پرداخت آزمایشی ناقص است.");
            }

            if (
                order.status === "pending" &&
                order.paymentStatus === "unpaid" &&
                Date.now() >= order.createdAt.getTime() + PAYMENT_WINDOW_MS
            ) {
                order.status = "cancelled";

                attempt.status = "failed";
                attempt.failureReason = "مهلت پرداخت سفارش به پایان رسیده است.";

                await order.save({ session });
                await attempt.save({ session });

                paymentExpired = true;
                return;
            }

            // اگر پرداخت قبلاً ثبت شده، دوباره ثبت نشود.
            if (order.paymentStatus === "paid") {
                if (attempt.status !== "successful") {
                    throw new Error(
                        "وضعیت سفارش و تلاش پرداخت با یکدیگر مطابقت ندارند."
                    );
                }

                paymentData = {
                    orderId: order._id,
                    trackingCode: order.trackingCode,
                    totalPrice: order.totalPrice,
                    paymentReference:
                        order.paymentReference ||
                        attempt.referenceId ||
                        attempt.authority,
                };

                return;
            }

            if (
                order.status !== "pending" ||
                order.paymentStatus !== "unpaid"
            ) {
                const error = new Error(
                    "وضعیت سفارش برای ثبت پرداخت معتبر نیست."
                );
                error.statusCode = 409;
                throw error;
            }

            if (!["pending", "successful"].includes(attempt.status)) {
                const error = new Error(
                    "این تلاش پرداخت قابل تأیید نیست."
                );
                error.statusCode = 409;
                throw error;
            }

            const paymentReference =
                referenceId ||
                attempt.referenceId ||
                attempt.authority;

            attempt.status = "successful";
            attempt.referenceId = paymentReference;
            attempt.paidAt = attempt.paidAt || new Date();
            attempt.failureReason = null;

            order.paymentStatus = "paid";
            order.paymentReference = paymentReference;

            await attempt.save({ session });
            await order.save({ session });

            paymentData = {
                orderId: order._id,
                trackingCode: order.trackingCode,
                totalPrice: order.totalPrice,
                paymentReference,
            };
        });

        if (paymentExpired) {
            const error = new Error(
                "مهلت پرداخت این سفارش به پایان رسیده است. لطفاً سفارش جدیدی ثبت کنید."
            );

            error.statusCode = 409;
            throw error;
        }

        // مرحله دوم: پاک‌سازی مستقل سبد خرید پس از پرداخت موفق
        await session.withTransaction(async () => {
            const order = await Order.findOne({
                _id: orderId,
                user: userId,
                paymentStatus: "paid",
            }).session(session);

            if (!order) {
                throw new Error(
                    "سفارش پرداخت‌شده برای پاک‌سازی سبد خرید پیدا نشد."
                );
            }

            // جلوگیری از پاک‌سازی مجدد در درخواست‌های تکراری
            if (order.cartClearedAt) {
                return;
            }

            await Cart.updateOne(
                {
                    user: userId,
                },
                {
                    $set: {
                        items: [],
                    },
                },
                {
                    session,
                }
            );

            order.cartClearedAt = new Date();

            await order.save({ session });
        });

        // مرحله سوم: تأمین سفارش در تراکنشی مستقل
        try {
            let fulfillmentResult;

            await session.withTransaction(async () => {
                const order = await Order.findOne({
                    _id: orderId,
                    user: userId,
                }).session(session);

                if (!order) {
                    throw new Error("سفارش پیدا نشد.");
                }

                // جلوگیری از اجرای مجدد تأمین سفارش
                if (order.status === "processing") {
                    fulfillmentResult = "completed";
                    return;
                }

                if (order.status === "review_required") {
                    fulfillmentResult = "review_required";
                    return;
                }

                if (
                    order.status !== "pending" ||
                    order.paymentStatus !== "paid"
                ) {
                    throw new Error(
                        "وضعیت سفارش برای تأمین معتبر نیست."
                    );
                }

                const attempt = await PaymentAttempt.findOne({
                    _id: attemptId,
                    order: order._id,
                    user: userId,
                    provider: "mock",
                    status: "successful",
                }).session(session);

                if (!attempt) {
                    throw new Error(
                        "تلاش پرداخت موفق برای این سفارش پیدا نشد."
                    );
                }

                // تجمیع تعداد موردنیاز هر محصول و ورینت
                const inventoryQuantities = new Map();

                for (const item of order.items) {
                    const productId = String(item.product);
                    const variantId = String(item.variantId);
                    const key = `${productId}:${variantId}`;

                    inventoryQuantities.set(
                        key,
                        (inventoryQuantities.get(key) || 0) +
                        item.quantity
                    );
                }

                // کاهش اتمیک موجودی و افزایش تعداد فروش
                for (const [key, quantity] of inventoryQuantities) {
                    const [productId, variantId] = key.split(":");

                    const inventoryUpdate = await Product.updateOne(
                        {
                            _id: productId,
                            isActive: true,
                            variants: {
                                $elemMatch: {
                                    _id: variantId,
                                    stock: { $gte: quantity },
                                },
                            },
                        },
                        {
                            $inc: {
                                "variants.$.stock": -quantity,
                                soldCount: quantity,
                            },
                        },
                        { session }
                    );

                    if (inventoryUpdate.modifiedCount !== 1) {
                        throw new FulfillmentError(
                            "موجودی یکی از محصولات سفارش کافی نیست یا محصول غیرفعال شده است.",
                            "insufficient_stock"
                        );
                    }
                }

                // مصرف کوپن
                if (order.coupon) {
                    const existingUsage = await CouponUsage.exists({
                        coupon: order.coupon,
                        user: userId,
                    }).session(session);

                    if (existingUsage) {
                        throw new FulfillmentError(
                            "این کوپن قبلاً توسط شما استفاده شده است.",
                            "coupon_unavailable"
                        );
                    }

                    const couponUpdate = await Coupon.updateOne(
                        {
                            _id: order.coupon,
                            isActive: true,
                            expiresAt: { $gt: new Date() },
                            minimumPurchase: {
                                $lte: order.subtotal,
                            },
                            $expr: {
                                $lt: ["$usedCount", "$usageLimit"],
                            },
                        },
                        {
                            $inc: {
                                usedCount: 1,
                            },
                        },
                        { session }
                    );

                    if (couponUpdate.modifiedCount !== 1) {
                        throw new FulfillmentError(
                            "کوپن دیگر معتبر نیست یا ظرفیت استفاده از آن تکمیل شده است.",
                            "coupon_unavailable"
                        );
                    }

                    try {
                        await CouponUsage.create(
                            [
                                {
                                    coupon: order.coupon,
                                    user: userId,
                                    order: order._id,
                                    discountAmount: order.discountAmount,
                                },
                            ],
                            { session }
                        );
                    } catch (error) {
                        if (error.code === 11000) {
                            throw new FulfillmentError(
                                "این کوپن قبلاً استفاده شده است.",
                                "coupon_unavailable"
                            );
                        }

                        throw error;
                    }
                }

                // تکمیل سفارش
                order.status = "processing";
                await order.save({ session });

                fulfillmentResult = "completed";
            });

            return {
                ...paymentData,
                paymentStatus: "paid",
                orderStatus:
                    fulfillmentResult === "completed"
                        ? "processing"
                        : "review_required",
                reviewRequired:
                    fulfillmentResult === "review_required",
                alreadyPaid: true,
            };
        } catch (error) {
            // فقط خطاهای تجاری به بررسی دستی منتقل می‌شوند.
            // خطاهای فنی باید امکان تلاش مجدد داشته باشند.
            if (!(error instanceof FulfillmentError)) {
                throw error;
            }

            const reviewedOrder = await Order.findOneAndUpdate(
                {
                    _id: orderId,
                    user: userId,
                    status: "pending",
                    paymentStatus: "paid",
                },
                {
                    $set: {
                        status: "review_required",
                        reviewReason: error.reason,
                        reviewNote: error.message,
                    },
                },
                { new: true }
            );

            // ممکن است درخواست هم‌زمان دیگری سفارش را پردازش کرده باشد.
            const currentOrder =
                reviewedOrder ||
                (await Order.findOne({
                    _id: orderId,
                    user: userId,
                }));

            if (!currentOrder) {
                throw new Error(
                    "سفارش پس از ثبت پرداخت پیدا نشد."
                );
            }

            return {
                ...paymentData,
                paymentStatus: "paid",
                orderStatus: currentOrder.status,
                reviewRequired:
                    currentOrder.status === "review_required",
                alreadyPaid: true,
            };
        }
    } finally {
        await session.endSession();
    }
}
