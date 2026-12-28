
import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { paymentAttemptStatus } from "@/lib/constants";
import { escapeRegex } from "@/lib/utils";

import Order from "@/models/order";
import PaymentAttempt from "@/models/paymentAttempt";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || DEFAULT_LIMIT);
        const status = searchParams.get("status") || "all";
        const search = (searchParams.get("search") || "").trim();

        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > MAX_LIMIT
        ) {
            throw new ApiError("اطلاعات صفحه‌بندی معتبر نیست.", {
                status: 400,
                code: "INVALID_PAGINATION",
            });
        }

        if (
            status !== "all" &&
            !Object.hasOwn(paymentAttemptStatus, status)
        ) {
            throw new ApiError("وضعیت تلاش پرداخت معتبر نیست.", {
                status: 400,
                code: "INVALID_PAYMENT_STATUS",
            });
        }

        if (search.length > MAX_SEARCH_LENGTH) {
            throw new ApiError("عبارت جست‌وجو بیش از حد طولانی است.", {
                status: 400,
                code: "SEARCH_TOO_LONG",
            });
        }

        await connectToDB();

        const query = {};

        if (status !== "all") {
            query.status = status;
        }

        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");

            const searchConditions = [
                { referenceId: regex },
                { authority: regex },
            ];

            if (mongoose.Types.ObjectId.isValid(search)) {
                const exactId = new mongoose.Types.ObjectId(search);

                searchConditions.push({ _id: exactId });
            }

            const matchingOrders = await Order.find({
                $or: [
                    { trackingCode: regex },
                    { fullName: regex },
                    { phone: regex },
                    ...(mongoose.Types.ObjectId.isValid(search)
                        ? [{ _id: new mongoose.Types.ObjectId(search) }]
                        : []),
                ],
            })
                .select("_id")
                .lean();

            const orderIds = matchingOrders.map((order) => order._id);

            if (orderIds.length) {
                searchConditions.push({
                    order: { $in: orderIds },
                });
            }

            query.$or = searchConditions;
        }

        const skip = (page - 1) * limit;

        const [attempts, total, statusCounts] = await Promise.all([
            PaymentAttempt.find(query)
                .select(
                    "order amount provider status authority referenceId failureReason paidAt createdAt"
                )
                .populate({
                    path: "order",
                    select: "trackingCode fullName phone",
                })
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .skip(skip)
                .limit(limit)
                .lean(),

            PaymentAttempt.countDocuments(query),

            PaymentAttempt.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 },
                    },
                },
            ]),
        ]);

        const counts = Object.fromEntries(
            statusCounts.map((item) => [item._id, item.count])
        );

        const formattedAttempts = attempts.map((attempt) => ({
            id: attempt._id.toString(),

            orderId: attempt.order?.trackingCode || null,
            orderObjectId: attempt.order?._id?.toString() || null,

            customer: attempt.order?.fullName || "—",
            phone: attempt.order?.phone || "—",

            amount: attempt.amount,
            provider: attempt.provider,
            status: attempt.status,

            authority: attempt.authority,
            referenceId: attempt.referenceId,
            failureReason: attempt.failureReason,

            paidAt: attempt.paidAt?.toISOString() || null,
            createdAt: attempt.createdAt?.toISOString() || null,
            date: formatPersianDate(attempt.createdAt),
        }));

        return Response.json({
            success: true,
            data: {
                attempts: formattedAttempts,

                stats: {
                    total: Object.values(counts).reduce(
                        (sum, count) => sum + count,
                        0
                    ),
                    successful: counts.successful || 0,
                    failed: counts.failed || 0,
                    pending: counts.pending || 0,
                    unknown: counts.unknown || 0,
                },

                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
