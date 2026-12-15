import mongoose from "mongoose";
import Review from "@/models/review";
import {connectToDB} from "@/lib/mongodb";
import {REVIEWS_PAGE_SIZE} from "@/lib/constants";
import {getCurrentUser} from "@/lib/auth";

export async function GET(req) {
    const userId = (await getCurrentUser())?.userId;

    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return Response.json(
                {message: "شناسه کاربر معتبر نیست."},
                {status: 400}
            );
        }

        const {searchParams} = new URL(req.url);

        const page = Number(searchParams.get("page") || 1);

        if (!Number.isInteger(page) || page < 1) {
            return Response.json(
                {message: "شماره صفحه معتبر نیست."},
                {status: 400}
            );
        }

        await connectToDB();

        const [reviews, totalReviews] = await Promise.all([
            Review.find({user: userId})
                .populate("product", "name")
                .sort({createdAt: -1})
                .skip((page - 1) * REVIEWS_PAGE_SIZE)
                .limit(REVIEWS_PAGE_SIZE)
                .lean(),
            Review.countDocuments({user: userId})
        ]);

        const totalPages = Math.ceil(totalReviews / REVIEWS_PAGE_SIZE);

        return Response.json({
            reviews,
            currentPage: page,
            totalPages,
            totalReviews,
            hasMore: page < totalPages,
        });

    } catch (err) {
        console.error("Get user reviews error:", err);

        return Response.json(
            {message: "خطا در دریافت نظرات"},
            {status: 500}
        );
    }
}

export async function DELETE(req) {
    try {
        const { searchParams } = new URL(req.url);

        const reviewId = searchParams.get("reviewId") || "";

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return Response.json(
                { message: "شناسه نظر معتبر نیست." },
                { status: 400 }
            );
        }

        const currentUser = await getCurrentUser();

        if (!currentUser) {
            return Response.json(
                { message: "ابتدا وارد حساب کاربری خود شوید." },
                { status: 401 }
            );
        }

        await connectToDB();

        const deletedReview = await Review.findOneAndDelete({
            _id: reviewId,
            user: currentUser.userId,
        });

        if (!deletedReview) {
            return Response.json(
                { message: "نظر موردنظر پیدا نشد." },
                { status: 404 }
            );
        }

        return Response.json({
            message: "نظر با موفقیت حذف شد.",
        });

    } catch (error) {
        console.error("Delete review error:", error);

        return Response.json(
            { message: "خطا در حذف نظر." },
            { status: 500 }
        );
    }
}