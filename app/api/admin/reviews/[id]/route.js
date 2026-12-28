
import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";

import Review from "@/models/review";
import Product from "@/models/product";

const REVIEW_STATUSES = ["pending", "approved", "rejected"];

async function updateProductRating(productId) {
    const [result] = await Review.aggregate([
        {
            $match: {
                product: new mongoose.Types.ObjectId(productId),
                status: "approved",
            },
        },
        {
            $group: {
                _id: null,
                ratingAverage: { $avg: "$rating" },
                ratingCount: { $sum: 1 },
            },
        },
    ]);

    await Product.updateOne(
        { _id: productId },
        {
            $set: {
                ratingAverage: result
                    ? Math.round(result.ratingAverage * 100) / 100
                    : 0,

                ratingCount: result?.ratingCount || 0,
            },
        }
    );
}

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError("شناسه نظر معتبر نیست.", {
                status: 400,
                code: "INVALID_REVIEW_ID",
            });
        }

        let body;

        try {
            body = await request.json();
        } catch {
            throw new ApiError("بدنه درخواست معتبر نیست.", {
                status: 400,
                code: "INVALID_REQUEST_BODY",
            });
        }

        if (
            !body ||
            !REVIEW_STATUSES.includes(body.status) ||
            Object.keys(body).length !== 1
        ) {
            throw new ApiError("وضعیت جدید نظر معتبر نیست.", {
                status: 400,
                code: "INVALID_REVIEW_STATUS",
            });
        }

        await connectToDB();

        const review = await Review.findById(id);

        if (!review) {
            throw new ApiError("نظر موردنظر پیدا نشد.", {
                status: 404,
                code: "REVIEW_NOT_FOUND",
            });
        }

        const hasStatusChanged = review.status !== body.status;

        if (hasStatusChanged) {
            review.status = body.status;
            await review.save();

            await updateProductRating(review.product);
        }

        return Response.json({
            success: true,
            message:
                body.status === "approved"
                    ? "نظر با موفقیت تأیید شد."
                    : body.status === "rejected"
                      ? "نظر رد شد."
                      : "نظر به وضعیت در انتظار بررسی تغییر کرد.",

            data: {
                review: {
                    id: review._id.toString(),
                    status: review.status,
                    productId: review.product.toString(),
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
