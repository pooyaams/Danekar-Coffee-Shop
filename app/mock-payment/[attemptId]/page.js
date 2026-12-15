import mongoose from "mongoose";
import {notFound} from "next/navigation";

import {getCurrentUser} from "@/lib/auth";
import {connectToDB} from "@/lib/mongodb";

import PaymentAttempt from "@/models/paymentAttempt";
import Order from "@/models/order";

import MockPaymentForm from "@/components/templates/MockPayment/MockPaymentForm";

import {PAYMENT_WINDOW_MS} from "@/lib/constants";

export const runtime = "nodejs";

export default async function MockPaymentPage({params}) {
    const {attemptId} = await params;

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
        notFound();
    }

    const user = await getCurrentUser();
    const userId = user?.userId;

    if (!userId) {
        notFound();
    }

    await connectToDB();

    const attempt = await PaymentAttempt.findOne({
        _id: attemptId,
        user: userId,
        provider: "mock",
    })
        .select("order status")
        .lean();

    if (!attempt) {
        notFound();
    }

    const order = await Order.findOne({
        _id: attempt.order,
        user: userId,
    })
        .select("totalPrice trackingCode status paymentStatus createdAt").lean();

    if (!order) {
        notFound();
    }

    const isExpired =
        order.status === "pending" &&
        order.paymentStatus === "unpaid" &&
        Date.now() >=
        new Date(order.createdAt).getTime() + PAYMENT_WINDOW_MS;

    const isRetry =
        attempt.status === "successful" &&
        order.paymentStatus === "paid" &&
        order.status === "pending";

    const canSubmit =
        !isExpired &&
        order.status === "pending" &&
        (
            (
                order.paymentStatus === "unpaid" &&
                attempt.status === "pending"
            ) ||
            isRetry
        );

    return (
        <main className="min-h-[70vh] flex items-center justify-center px-5 py-12">
            <MockPaymentForm
                attemptId={String(attempt._id)}
                orderId={String(order._id)}
                amount={order.totalPrice}
                trackingCode={order.trackingCode}
                canSubmit={canSubmit}
                isRetry={isRetry}
                orderStatus={order.status}
                paymentStatus={order.paymentStatus}
                isExpired={isExpired}
            />
        </main>
    );
}