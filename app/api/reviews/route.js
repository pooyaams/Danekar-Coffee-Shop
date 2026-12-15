import {getCurrentUser} from "@/lib/auth";
import {connectToDB} from "@/lib/mongodb";
import Review from "@/models/review";
import Product from "@/models/product";
import mongoose from "mongoose";

export async function POST(req) {
    try {
        const {rating, comment, productId} = await req.json();

        if(
            typeof rating !== "number" ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return Response.json({message: "امتیاز باید عدد صحیحی بین 1 تا 5 است."}, {status: 400});
        }

        if (
            typeof comment !== "string" ||
            comment.trim().length < 5 ||
            comment.trim().length > 2000
        ) {
            return Response.json({message: "نظر باید حداقل 5 و حداکثر 2000 کاراکتر باشد."}, {status: 400});
        }

        if (
            typeof productId !== "string" ||
            !mongoose.isValidObjectId(productId)
        ) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 }
            );
        }

        const userId = (await getCurrentUser())?.userId;

        if (!userId) {
            return Response.json({message: "برای ثبت نظر باید وارد حساب کاربری شوید."}, {status: 401});
        }

        await connectToDB();

        const product = await Product.findById(productId);

        if (!product) {
            return Response.json({message: "محصول یافت نشد."}, {status: 404});
        }

        await Review.create({
            rating,
            comment,
            product: productId,
            user: userId
        });

        return Response.json({message: "نظر با موفقیت ثبت شد و بعد از تایید نمایش داده میشود."}, {status: 201});

    }catch(err) {
        console.error(err);
        return Response.json({message: "خطا در سرور"}, {status: 500});
    }
}

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);

        const productId = searchParams.get("productId");
        const page = Number(searchParams.get("page") || 1);

        if (!productId || !mongoose.isValidObjectId(productId)) {
            return Response.json(
                { message: "شناسه محصول معتبر نیست." },
                { status: 400 }
            );
        }

        if (!Number.isInteger(page) || page < 1) {
            return Response.json(
                { message: "شماره صفحه معتبر نیست." },
                { status: 400 }
            );
        }

        await connectToDB();

        const limit = 3;
        const skip = (page - 1) * limit;

        const [reviews, totalReviews] = await Promise.all([
            Review.find({product: productId, status: "approved"})
                .populate("user", "fullName")
                .sort({createdAt: -1, })
                .skip(skip)
                .limit(limit)
                .lean(),
            Review.countDocuments({product: productId, status: "approved"})
        ])

        return Response.json({
            reviews,
            pagination: {
                currentPage: page,
                limit,
                totalReviews,
                totalPages: Math.ceil(totalReviews / limit),
                hasNextPage: skip + reviews.length < totalReviews,
            },
        });

    }catch(err) {
        console.error("get reiews error => ",err);
        return Response.json({message: "خطا در سرور"}, {status: 500});
    }
}
