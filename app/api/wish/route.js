import mongoose from "mongoose";

import Product from "@/models/product";
import Wishlist from "@/models/wishlist";
import { getCurrentUser } from "@/lib/auth";

export async function PUT(req) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return Response.json(
                { message: "لطفا وارد حساب کاربری خود شوید." },
                { status: 401 }
            );
        }

        const { id } = await req.json();

        if (!mongoose.isValidObjectId(id)) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 }
            );
        }

        const product = await Product.findById(id).select("_id").lean();

        if (!product) {
            return Response.json(
                { message: "محصول مورد نظر پیدا نشد." },
                { status: 404 }
            );
        }

        let result;

        try {
            result = await Wishlist.updateOne(
                { user: user.userId },
                {
                    $addToSet: {
                        products: product._id,
                    },
                },
                { upsert: true }
            );
        } catch (err) {
            if (err.code !== 11000) throw err;

            result = await Wishlist.updateOne(
                { user: user.userId },
                {
                    $addToSet: {
                        products: product._id,
                    },
                }
            );
        }

        if (result.modifiedCount === 0 && result.upsertedCount === 0) {
            return Response.json(
                { message: "محصول در لیست علاقه‌مندی‌ها وجود دارد." },
                { status: 409 }
            );
        }

        return Response.json(
            { message: "محصول به علاقه‌مندی‌ها اضافه شد." },
            { status: 200 }
        );

    } catch (err) {
        console.error("Add wishlist failed:", err);

        return Response.json(
            { message: "خطا در افزودن محصول به علاقه‌مندی‌ها." },
            { status: 500 }
        );
    }
}

export async function DELETE(req) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return Response.json(
                { message: "لطفا وارد حساب کاربری خود شوید." },
                { status: 401 }
            );
        }

        const { id } = await req.json();

        if (!mongoose.isValidObjectId(id)) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 }
            );
        }

        const result = await Wishlist.updateOne(
            { user: user.userId },
            {
                $pull: {
                    products: new mongoose.Types.ObjectId(id),
                },
            }
        );

        if (result.matchedCount === 0 || result.modifiedCount === 0) {
            return Response.json(
                { message: "محصول در لیست علاقه‌مندی‌ها وجود ندارد." },
                { status: 404 }
            );
        }

        return Response.json(
            { message: "محصول از لیست علاقه‌مندی‌ها حذف شد." },
            { status: 200 }
        );

    } catch (err) {
        console.error("Remove wishlist failed:", err);

        return Response.json(
            { message: "خطا در حذف محصول از علاقه‌مندی‌ها." },
            { status: 500 }
        );
    }
}
