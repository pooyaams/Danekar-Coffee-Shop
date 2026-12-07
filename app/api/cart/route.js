import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";

import Product from "@/models/product";
import Cart from "@/models/cart";

import {
    productNeedsGrind,
    isValidGrindSelection,
    findCartVariant,
    validateCartItems,
} from "@/lib/cartValidation";

import { calculateCartSummary } from "@/lib/cartSummary";

export async function POST(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "برای افزودن محصول ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { productId, variantId, quantity, grind } = await req.json();

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(variantId)
        ) {
            return Response.json(
                { message: "شناسه محصول یا تنوع معتبر نیست." },
                { status: 400 }
            );
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return Response.json(
                { message: "تعداد باید حداقل یک باشد." },
                { status: 400 }
            );
        }

        await connectToDB();

        const product = await Product.findOne({
            _id: productId,
            isActive: true,
        }).lean();

        if (!product) {
            return Response.json(
                { message: "محصول یافت نشد یا غیرفعال است." },
                { status: 404 }
            );
        }

        const variant = findCartVariant(product, variantId);

        if (!variant) {
            return Response.json(
                { message: "تنوع انتخاب‌شده متعلق به این محصول نیست." },
                { status: 400 }
            );
        }

        const needsGrind = productNeedsGrind(product);

        if (needsGrind && !isValidGrindSelection(product, grind)) {
            return Response.json(
                { message: "نوع آسیاب انتخاب‌شده معتبر نیست." },
                { status: 400 }
            );
        }

        const selectedGrind = needsGrind ? grind : undefined;

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: [],
            });
        }

        const duplicateItem = cart.items.some((item) => {
            const sameProduct =
                item.product.toString() === productId;

            const sameVariant =
                item.variantId.toString() === variantId;

            const sameGrind =
                (item.grind || undefined) === selectedGrind;

            return sameProduct && sameVariant && sameGrind;
        });

        if (duplicateItem) {
            return Response.json(
                {
                    message:
                        "این محصول با مشخصات انتخاب‌شده از قبل در سبد خرید موجود است.",
                },
                { status: 409 }
            );
        }

        cart.items.push({
            product: productId,
            variantId,
            quantity,
            grind: selectedGrind,
        });

        await cart.save();

        return Response.json(
            {
                message: "محصول با موفقیت به سبد خرید اضافه شد.",
                cartCount: cart.items.length,
                itemId: cart.items[cart.items.length - 1]._id.toString(),
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("add to cart error:", error);

        return Response.json(
            { message: "خطا در افزودن محصول به سبد خرید." },
            { status: 500 }
        );
    }
}

export async function PATCH(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "لطفاً ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { itemId, quantity } = await req.json();

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return Response.json(
                { message: "شناسه قلم سبد خرید معتبر نیست." },
                { status: 400 }
            );
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return Response.json(
                { message: "تعداد باید حداقل یک باشد." },
                { status: 400 }
            );
        }

        await connectToDB();

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return Response.json(
                { message: "سبد خرید یافت نشد." },
                { status: 404 }
            );
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return Response.json(
                { message: "این قلم در سبد خرید وجود ندارد." },
                { status: 404 }
            );
        }

        // کاهش تعداد همیشه مجاز است؛ حتی اگر موجودی کاهش یافته باشد.
        if (quantity > item.quantity) {
            const product = await Product.findById(item.product)
                .select("isActive variants")
                .lean();

            if (!product || !product.isActive) {
                return Response.json(
                    { message: "این محصول در حال حاضر قابل سفارش نیست." },
                    { status: 409 }
                );
            }

            const variant = findCartVariant(product, item.variantId);

            if (!variant) {
                return Response.json(
                    { message: "تنوع انتخاب‌شده دیگر موجود نیست." },
                    { status: 409 }
                );
            }

            // مجموع تعداد سایر ردیف‌های همین محصول و تنوع
            const otherQuantity = cart.items.reduce(
                (total, cartItem) => {
                    if (cartItem._id.toString() === itemId) {
                        return total;
                    }

                    const sameProduct =
                        cartItem.product.toString() ===
                        item.product.toString();

                    const sameVariant =
                        cartItem.variantId.toString() ===
                        item.variantId.toString();

                    return sameProduct && sameVariant
                        ? total + cartItem.quantity
                        : total;
                },
                0
            );

            if (otherQuantity + quantity > variant.stock) {
                const remainingStock = Math.max(
                    0,
                    variant.stock - otherQuantity
                );

                return Response.json(
                    {
                        message: `حداکثر تعداد قابل انتخاب برای این ردیف ${remainingStock} عدد است.`,
                    },
                    { status: 409 }
                );
            }
        }

        item.quantity = quantity;

        await cart.save();

        return Response.json({
            message: "تعداد با موفقیت به‌روزرسانی شد.",
            quantity: item.quantity,
        });
    } catch (error) {
        console.error("update cart quantity error:", error);

        return Response.json(
            { message: "خطا در به‌روزرسانی تعداد." },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "لطفاً ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        await connectToDB();

        const cart = await Cart.findOne({ user: userId })
            .populate({
                path: "items.product",
                select: "name slug variants images isActive category productType",
            })
            .lean();

        if (!cart || cart.items.length === 0) {
            return Response.json({
                items: [],
                summary: calculateCartSummary([]),
            });
        }

        const items = cart.items.map((item) => {
            const product = item.product;

            const variant = findCartVariant(
                product,
                item.variantId
            );

            return {
                _id: item._id.toString(),
                product,
                variant,
                grind: item.grind,
                quantity: item.quantity,
                totalPrice: variant
                    ? variant.price * item.quantity
                    : 0,
            };
        });

        const validatedItems = validateCartItems(items).map((item) => ({
            ...item,
            totalPrice: item.isValid
                ? item.variant.price * item.quantity
                : 0,
        }));

        return Response.json({
            items: validatedItems,
            summary: calculateCartSummary(validatedItems),
        });
    } catch (error) {
        console.error("get cart error:", error);

        return Response.json(
            { message: "خطا در دریافت اطلاعات سبد خرید." },
            { status: 500 }
        );
    }
}

export async function DELETE(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "لطفاً ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { id } = await req.json();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return Response.json(
                { message: "شناسه قلم سبد خرید معتبر نیست." },
                { status: 400 }
            );
        }

        await connectToDB();

        const cart = await Cart.findOneAndUpdate(
            {
                user: userId,
                "items._id": id,
            },
            {
                $pull: {
                    items: { _id: id },
                },
            },
            { new: true }
        );

        if (!cart) {
            return Response.json(
                { message: "این قلم در سبد خرید وجود ندارد." },
                { status: 404 }
            );
        }

        return Response.json({
            message: "محصول با موفقیت از سبد خرید حذف شد.",
            cartCount: cart.items.length,
        });
    } catch (error) {
        console.error("delete cart item error:", error);

        return Response.json(
            { message: "خطا در حذف محصول از سبد خرید." },
            { status: 500 }
        );
    }
}