import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";
import Order from "@/models/order";

import CheckoutResult from "@/components/templates/checkout/checkoutResult";

export const runtime = "nodejs";

export default async function CheckoutResultPage({ searchParams }) {
    const { orderId } = await searchParams;

    if (!orderId) {
        notFound();
    }

    const user = await getCurrentUser();
    const userId = user?.userId;

    if (!userId) {
        notFound();
    }

    await connectToDB();

    const order = await Order.findOne({
        _id: orderId,
        user: userId,
    })
        .select(
            "trackingCode totalPrice paymentStatus status createdAt"
        )
        .lean();

    if (!order) {
        notFound();
    }

    let resultStatus = "pending";

    if (order.paymentStatus === "failed") {
        resultStatus = "failed";
    } else if (order.paymentStatus === "refunded") {
        resultStatus = "refunded";
    } else if (order.paymentStatus === "paid") {
        if (
            ["processing", "shipped", "delivered"].includes(order.status)
        ) {
            resultStatus = "success";
        } else {
            resultStatus = "review";
        }
    }

    const date = new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Tehran",
    }).format(new Date(order.createdAt));

    return (
        <CheckoutResult
            status={resultStatus}
            trackingCode={order.trackingCode}
            amount={order.totalPrice}
            date={date}
        />
    );
}
