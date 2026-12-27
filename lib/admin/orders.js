
import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { formatPersianDate } from "@/lib/admin/dashboard";

import Order from "@/models/order";
import PaymentAttempt from "@/models/paymentAttempt";

export async function getOrderById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }

    await connectToDB();

    const order = await Order.findById(id).lean();

    if (!order) {
        return null;
    }

    const paymentAttempts = await PaymentAttempt.find({
        order: order._id,
    })
        .select(
            "amount provider status authority referenceId failureReason paidAt createdAt"
        )
        .sort({ createdAt: -1 })
        .lean();

    return {
        id: order._id.toString(),
        trackingCode: order.trackingCode,

        createdAt: order.createdAt?.toISOString() || null,
        updatedAt: order.updatedAt?.toISOString() || null,
        date: formatPersianDate(order.createdAt),

        customer: {
            fullName: order.fullName,
            phone: order.phone,
            email: order.email,
        },

        shipping: {
            province: order.province,
            city: order.city,
            address: order.address,
            plaque: order.plaque,
            unit: order.unit,
            postalCode: order.postalCode,
        },

        items: order.items.map((item) => ({
            productId: item.product.toString(),
            variantId: item.variantId.toString(),
            name: item.productName,
            image: item.productImage,
            variant: item.variantLabel,
            weight: item.weight,
            grind: item.grind,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            totalPrice: item.totalPrice,
        })),

        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        shippingFee: order.shippingFee,
        totalPrice: order.totalPrice,

        coupon: order.coupon?.toString() || null,
        couponCode: order.couponCode,

        note: order.note,

        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentReference: order.paymentReference,

        reviewReason: order.reviewReason,
        reviewNote: order.reviewNote,
        reviewedAt: order.reviewedAt?.toISOString() || null,

        paymentAttempts: paymentAttempts.map((attempt) => ({
            id: attempt._id.toString(),
            amount: attempt.amount,
            provider: attempt.provider,
            status: attempt.status,
            authority: attempt.authority,
            referenceId: attempt.referenceId,
            failureReason: attempt.failureReason,
            paidAt: attempt.paidAt?.toISOString() || null,
            createdAt: attempt.createdAt?.toISOString() || null,
        })),
    };
}
