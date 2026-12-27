import { connectToDB } from "@/lib/mongodb";
import { apiErrorResponse } from "@/lib/api-error";

import Order from "@/models/order";
import Product from "@/models/product";
import User from "@/models/user";
import Review from "@/models/review";
import Ticket from "@/models/ticket";
import PaymentAttempt from "@/models/paymentAttempt";

import {
    getSevenDaysRange,
    formatPersianDate,
    formatPersianChartDate,
} from "@/lib/admin/dashboard";

export async function GET() {
    try {
        await connectToDB();

        const { startDate, now } = getSevenDaysRange();

        const [
            revenue,
            activeOrders,
            customers,
            lowStock,
            pendingReviews,
            openTickets,
            latestOrders,
            salesData,
        ] = await Promise.all([
            Order.aggregate([
                {
                    $match: {
                        paymentStatus: "paid",
                    },
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: "$totalPrice",
                        },
                    },
                },
            ]),

            Order.countDocuments({
                status: {
                    $in: ["pending", "processing"],
                },
            }),

            User.countDocuments({
                role: "user",
            }),

            Product.aggregate([
                {
                    $unwind: "$variants",
                },
                {
                    $match: {
                        "variants.stock": {
                            $lte: 5,
                        },
                    },
                },
                {
                    $count: "total",
                },
            ]),

            Review.countDocuments({
                status: "pending",
            }),

            Ticket.countDocuments({
                status: "open",
            }),

            Order.find()
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .limit(5)
                .select(
                    "trackingCode fullName createdAt totalPrice status paymentStatus",
                )
                .lean(),

            PaymentAttempt.aggregate([
                {
                    $match: {
                        status: "successful",
                        paidAt: {
                            $gte: startDate,
                            $lte: now,
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$paidAt",
                                timezone: "Asia/Tehran",
                            },
                        },
                        total: {
                            $sum: "$amount",
                        },
                    },
                },
                {
                    $sort: {
                        _id: 1,
                    },
                },
            ]),
        ]);

        const salesMap = new Map(
            salesData.map((item) => [item._id, item.total]),
        );

        const sales = Array.from({ length: 7 }, (_, index) => {
            const date = new Date(
                startDate.getTime() + index * 24 * 60 * 60 * 1000,
            );

            const dateKey = date.toLocaleDateString("en-CA", {
                timeZone: "Asia/Tehran",
            });

            return {
                date: formatPersianChartDate(date),
                total: salesMap.get(dateKey) || 0,
            };
        });

        return Response.json({
            success: true,
            data: {
                stats: {
                    revenue: revenue[0]?.total || 0,
                    activeOrders,
                    customers,
                    lowStock: lowStock[0]?.total || 0,
                },

                attention: {
                    pendingOrders: activeOrders,
                    lowStock: lowStock[0]?.total || 0,
                    pendingReviews,
                    openTickets,
                },

                sales,

                latestOrders: latestOrders.map((order) => ({
                    id: order._id.toString(),
                    trackingCode: order.trackingCode,
                    customer: order.fullName,
                    createdAt: formatPersianDate(order.createdAt),
                    totalPrice: order.totalPrice,
                    status: order.status,
                    paymentStatus: order.paymentStatus,
                })),
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
