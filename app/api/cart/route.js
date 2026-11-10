import {getCurrentUser} from "@/lib/auth";
import mongoose from "mongoose";
import {connectToDB} from "@/lib/mongodb";
import Product from "@/models/product";
import Cart from "@/models/cart";

const GRIND_OPTIONS = ["دان کامل (بدون آسیاب)", "آسیاب اسپرسو", "آسیاب درسیو / فیلتر", "آسیاب فرنچ‌پرس"];

export async function POST(req) {
    try {
        const {productId, variantId, quantity, grind = ""} = await req.json();

        const userId = (await getCurrentUser()).userId;

        if (!userId) return Response.json({message: "برای افزودن محصول به سبد خرید ابتدا وارد حساب کاربری شوید."}, {status: 401})

        if (!mongoose.Types.ObjectId.isValid(productId)) return Response.json({message: "شناسه محصول معتبر نیست."}, {status: 400});
        if (!mongoose.Types.ObjectId.isValid(variantId)) return Response.json({message: "شناسه نوع محصول معتبر نیست."}, {status: 400})

        if (!Number.isInteger(quantity) || quantity < 1) {
            return Response.json({message: "تعداد نمی تواند کمتر از 1 باشد."}, {status: 400})
        }

        await connectToDB();

        const product = await Product.findOne({_id: productId, isActive: true}).lean();

        if (!product) return Response.json({message: "محصول یافت نشد."}, {status: 404});

        const variant = product.variants.find(
            (item) => item._id.toString() === variantId
        );

        if (!variant) {
            return Response.json({ message: "تنوع انتخاب‌شده متعلق به این محصول نیست." }, { status: 400 });
        }

        if (variant.stock < quantity) {
            return Response.json(
                { message: "موجودی محصول برای این تعداد کافی نیست." },
                { status: 400 }
            );
        }

        const needsGrind = ![
            "لوازم دم‌آوری",
            "کپسول",
        ].includes(product.category);

        if (needsGrind && !GRIND_OPTIONS.includes(grind)) {
            return Response.json(
                { message: "نوع آسیاب انتخاب‌شده معتبر نیست." },
                { status: 400 }
            );
        }

        const selectedGrind = needsGrind
            ? grind
            : "";

        const productExistInCart = await Cart.findOne({
            user: userId,
            items: {
                $elemMatch: {
                    product: productId,
                    variantId,
                    grind: selectedGrind,
                },
            },
        });

        if (productExistInCart) {
            return Response.json(
                { message: "این محصول با مشخصات انتخاب‌شده از قبل در سبد خرید موجود است." },
                { status: 409 }
            );
        }

        let cart = await Cart.findOne({ user: userId });

        const newItem = {
            product: productId,
            variantId,
            quantity,
            grind: selectedGrind,
        };

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: [newItem],
            });
        } else {
            cart.items.push(newItem);

            await cart.save();
        }

        return Response.json({message: "محصول با موفقیت به سبد خرید افزوده شد."}, {status: 201})

    }catch (err) {
        console.error("add to cart error => ", err);
        return Response.json({message: "خطا در افزودن محصول به سبد خرید"}, {status: 500})
    }
}

export async function PATCH(req) {
    try {

        const userId = (await getCurrentUser()).userId;

        if (!userId) return Response.json({message: "لطفا ابتدا وارد حساب کاربری شوید."}, {status: 401});

        const {productId, variantId, quantity, grind = ""} = await req.json();

        if (!mongoose.Types.ObjectId.isValid(productId)) return Response.json({message: "شناسه محصول معتبر نیست."}, {status: 400});
        if (!mongoose.Types.ObjectId.isValid(variantId)) return Response.json({message: "شناسه نوع محصول معتبر نیست."}, {status: 400})

        if (!Number.isInteger(quantity) || quantity < 1) {
            return Response.json({message: "تعداد نمی تواند کمتر از 1 باشد."}, {status: 400})
        }

        await connectToDB();

        const product = await Product.findById(productId).lean();

        if (!product || !product.isActive) {
            return Response.json(
                { message: "محصول یافت نشد." },
                { status: 404 }
            );
        }

        const variant = product.variants.find(
            (item) => item._id.toString() === variantId
        );

        if (!variant) {
            return Response.json(
                { message: "تنوع محصول معتبر نیست." },
                { status: 400 }
            );
        }

        if (quantity > variant.stock) {
            return Response.json(
                { message: "موجودی برای این تعداد کافی نیست." },
                { status: 400 }
            );
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return Response.json(
                { message: "سبد خرید یافت نشد." },
                { status: 404 }
            );
        }

        const item = cart.items.find((item) => {
            return (
                item.product.toString() === productId &&
                item.variantId.toString() === variantId &&
                item.grind === grind
            );
        });

        if (!item) {
            return Response.json(
                { message: "این محصول در سبد خرید وجود ندارد." },
                { status: 404 }
            );
        }

        item.quantity = quantity;

        await cart.save();

        return Response.json({
            message: "تعداد با موفقیت به‌روزرسانی شد.",
            quantity: item.quantity,
        });

    }catch (err) {
        console.error("update quantity error => ", err);
        return Response.json({message: "خطا در بروزرسانی تعداد"}, {status: 500})
    }

}

