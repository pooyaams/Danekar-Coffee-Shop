
import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";
import { finalizeOrder } from "@/lib/finalizeOrder";
import PaymentAttempt from "@/models/paymentAttempt";

export const runtime = "nodejs";

export async function POST(req) {
    try {
        if (
            process.env.NODE_ENV === "production" ||
            process.env.MOCK_PAYMENTS_ENABLED !== "true"
        ) {
            return Response.json(
                {
                    success: false,
                    message: "تأیید پرداخت آزمایشی غیرفعال است.",
                },
                { status: 503 }
            );
        }

        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                {
                    success: false,
                    message: "برای تأیید پرداخت ابتدا وارد حساب کاربری شوید.",
                },
                { status: 401 }
            );
        }

        const body = await req.json().catch(() => null);
        const attemptId = body?.attemptId;

        if (
            !attemptId ||
            !mongoose.Types.ObjectId.isValid(attemptId)
        ) {
            return Response.json(
                {
                    success: false,
                    message: "شناسه تلاش پرداخت نامعتبر است.",
                },
                { status: 400 }
            );
        }

        await connectToDB();

        const attempt = await PaymentAttempt.findOne({
            _id: attemptId,
            user: userId,
            provider: "mock",
        }).select("order");

        if (!attempt) {
            return Response.json(
                {
                    success: false,
                    message: "تلاش پرداخت پیدا نشد.",
                },
                { status: 404 }
            );
        }

        const result = await finalizeOrder({
            orderId: attempt.order,
            attemptId,
            userId,
            referenceId: `MOCK-${attemptId}`,
        });

        return Response.json(
            {
                success: true,
                message: result.reviewRequired
                    ? "پرداخت موفق بود؛ سفارش برای بررسی دستی ثبت شد."
                    : "پرداخت و ثبت سفارش با موفقیت انجام شد.",
                data: result,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Payment verification error:", error);

        const statusCode =
            Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 &&
            error.statusCode < 600
                ? error.statusCode
                : 500;

        return Response.json(
            {
                success: false,
                message:
                    statusCode === 500
                        ? "خطایی در تأیید پرداخت رخ داد."
                        : error.message,
            },
            { status: statusCode }
        );
    }
}
