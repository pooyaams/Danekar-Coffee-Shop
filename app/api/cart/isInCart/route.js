import { getCurrentUser } from "@/lib/auth";
import mongoose from "mongoose";
import { connectToDB } from "@/lib/mongodb";
import Product from "@/models/product";
import Cart from "@/models/cart";

export async function GET(req) {
    try {
        const user = await getCurrentUser();

        if (!user?.userId) {
            return Response.json({
                isInCart: false,
                quantity: 0,
            });
        }

        const { searchParams } = new URL(req.url);

        const productId = searchParams.get("productId");
        const variantId = searchParams.get("variantId");
        const grind = searchParams.get("grind");

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(variantId)
        ) {
            return Response.json(
                { message: "شناسه محصول یا تنوع معتبر نیست." },
                { status: 400 }
            );
        }

        await connectToDB();

        const product = await Product.findById(productId)
            .select("productType")
            .lean();

        if (!product) {
            return Response.json(
                { message: "محصول یافت نشد." },
                { status: 404 }
            );
        }

        const needsGrind = product.productType === "coffee";

        const cart = await Cart.findOne({
            user: user.userId,
        }).lean();

        const cartItem = cart?.items.find((item) => {
            const sameProduct =
                item.product.toString() === productId;

            const sameVariant =
                item.variantId.toString() === variantId;

            const sameGrind = needsGrind
                ? item.grind === grind
                : !item.grind;

            return sameProduct && sameVariant && sameGrind;
        });

        return Response.json({
            isInCart: Boolean(cartItem),
            quantity: cartItem?.quantity ?? 0,
            itemId: cartItem?._id?.toString() ?? null,
        });

    } catch (err) {
        console.error("Check cart error:", err);

        return Response.json(
            { message: "خطا در بررسی سبد خرید." },
            { status: 500 }
        );
    }
}