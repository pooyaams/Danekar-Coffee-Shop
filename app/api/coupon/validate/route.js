
import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";
import Coupon from "@/models/coupon";
import CouponUsage from "@/models/couponUsage";
import Cart from "@/models/cart";

export async function POST(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { valid: false, message: "برای استفاده از کد تخفیف وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { code } = await req.json();


        if (!code || typeof code !== "string") {
            return Response.json(
                { valid: false, message: "کد تخفیف را وارد کنید." },
                { status: 400 }
            );
        }

        await connectToDB();

        const normalizedCode = code.trim().toUpperCase();

        const coupon = await Coupon.findOne({
            code: normalizedCode,
        }).lean();

        if (!coupon) {
            return Response.json(
                { valid: false, message: "کد تخفیف معتبر نیست." },
                { status: 404 }
            );
        }

        if (!coupon.isActive) {
            return Response.json(
                { valid: false, message: "این کد تخفیف غیرفعال است." },
                { status: 400 }
            );
        }

        if (new Date() >= new Date(coupon.expiresAt)) {
            return Response.json(
                { valid: false, message: "مهلت استفاده از این کد تخفیف به پایان رسیده است." },
                { status: 400 }
            );
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            return Response.json(
                { valid: false, message: "ظرفیت استفاده از این کد تخفیف به پایان رسیده است." },
                { status: 400 }
            );
        }

        const previousUsage = await CouponUsage.exists({
            coupon: coupon._id,
            user: userId,
        });

        if (previousUsage) {
            return Response.json(
                { valid: false, message: "شما قبلاً از این کد تخفیف استفاده کرده‌اید." },
                { status: 400 }
            );
        }

        const cart = await Cart.findOne({ user: userId })
            .populate({
                path: "items.product",
                select: "variants isActive",
            })
            .lean();

        if (!cart || cart.items.length === 0) {
            return Response.json(
                { valid: false, message: "سبد خرید شما خالی است." },
                { status: 400 }
            );
        }

        let totalPrice = 0;

        for (const item of cart.items) {
            const product = item.product;

            if (!product?.isActive) continue;

            const variant = product.variants.find(
                (variant) =>
                    variant._id.toString() === item.variantId.toString()
            );

            if (!variant || variant.stock < item.quantity) continue;

            totalPrice += variant.price * item.quantity;
        }

        if (totalPrice < coupon.minimumPurchase) {
            return Response.json(
                {
                    valid: false,
                    message: `حداقل مبلغ خرید برای استفاده از این کد ${coupon.minimumPurchase.toLocaleString("fa-IR")} تومان است.`,
                },
                { status: 400 }
            );
        }

        const discountAmount = Math.min(
            Math.floor(totalPrice * coupon.discountPercentage / 100),
            coupon.maximumDiscount ?? Infinity
        );

        return Response.json({
            valid: true,
            message: "کد تخفیف با موفقیت اعمال شد.",
            coupon: {
                code: coupon.code,
                discountPercentage: coupon.discountPercentage,
            },
            totalPrice,
            discountAmount,
            finalPrice: totalPrice - discountAmount,
        });

    } catch (error) {
        console.error("validate coupon error =>", error);

        return Response.json(
            { valid: false, message: "خطا در بررسی کد تخفیف." },
            { status: 500 }
        );
    }
}
