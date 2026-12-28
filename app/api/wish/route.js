import mongoose from "mongoose";
import Product from "@/models/product";
import Wishlist from "@/models/wishlist";
import { getCurrentUser } from "@/lib/auth";
import { WISHLIST_PAGE_SIZE } from "@/lib/constants";
import { connectToDB } from "@/lib/mongodb";

export async function PUT(req) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return Response.json(
                { message: "لطفا وارد حساب کاربری خود شوید." },
                { status: 401 },
            );
        }

        const { id } = await req.json();

        if (!mongoose.isValidObjectId(id)) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 },
            );
        }

        const product = await Product.findById(id).select("_id").lean();

        if (!product) {
            return Response.json(
                { message: "محصول مورد نظر پیدا نشد." },
                { status: 404 },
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
                { upsert: true },
            );
        } catch (err) {
            if (err.code !== 11000) throw err;

            result = await Wishlist.updateOne(
                { user: user.userId },
                {
                    $addToSet: {
                        products: product._id,
                    },
                },
            );
        }

        if (result.modifiedCount === 0 && result.upsertedCount === 0) {
            return Response.json(
                { message: "محصول در لیست علاقه‌مندی‌ها وجود دارد." },
                { status: 409 },
            );
        }

        return Response.json(
            { message: "محصول به علاقه‌مندی‌ها اضافه شد." },
            { status: 200 },
        );
    } catch (err) {
        console.error("Add wishlist failed:", err);

        return Response.json(
            { message: "خطا در افزودن محصول به علاقه‌مندی‌ها." },
            { status: 500 },
        );
    }
}

export async function DELETE(req) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return Response.json(
                { message: "لطفا وارد حساب کاربری خود شوید." },
                { status: 401 },
            );
        }

        const { id } = await req.json();

        if (!mongoose.isValidObjectId(id)) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 },
            );
        }

        const result = await Wishlist.updateOne(
            { user: user.userId },
            {
                $pull: {
                    products: new mongoose.Types.ObjectId(id),
                },
            },
        );

        if (result.matchedCount === 0 || result.modifiedCount === 0) {
            return Response.json(
                { message: "محصول در لیست علاقه‌مندی‌ها وجود ندارد." },
                { status: 404 },
            );
        }

        return Response.json(
            { message: "محصول از لیست علاقه‌مندی‌ها حذف شد." },
            { status: 200 },
        );
    } catch (err) {
        console.error("Remove wishlist failed:", err);

        return Response.json(
            { message: "خطا در حذف محصول از علاقه‌مندی‌ها." },
            { status: 500 },
        );
    }
}

export async function GET(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "لطفاً ابتدا وارد حساب کاربری شوید." },
                { status: 401 },
            );
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return Response.json(
                { message: "شناسه کاربر معتبر نیست." },
                { status: 400 },
            );
        }

        const { searchParams } = new URL(req.url);
        const pageParam = searchParams.get("page");

        const page = pageParam === null ? 1 : Number(pageParam);

        if (!Number.isSafeInteger(page) || page < 1) {
            return Response.json(
                { message: "شماره صفحه معتبر نیست." },
                { status: 400 },
            );
        }

        await connectToDB();

        const wishlist = await Wishlist.findOne({
            user: userId,
        }).populate({
            path: "products",
            select: "name slug shortDescription category categoryRef productType images variants minPrice ratingAverage ratingCount badge isActive",
            populate: {
                path: "categoryRef",
                select: "name slug productType requiresGrind isActive",
            },
        });

        const allProducts = wishlist?.products ?? [];

        const totalProducts = allProducts.length;
        const totalPages = Math.ceil(totalProducts / WISHLIST_PAGE_SIZE);

        const products = allProducts.slice(
            (page - 1) * WISHLIST_PAGE_SIZE,
            page * WISHLIST_PAGE_SIZE,
        );

        return Response.json({
            products,
            currentPage: page,
            totalPages,
            totalProducts,
            hasMore: page < totalPages,
        });
    } catch (error) {
        console.error("get wishlist error:", error);

        return Response.json(
            { message: "خطا در دریافت لیست علاقه‌مندی‌ها." },
            { status: 500 },
        );
    }
}
