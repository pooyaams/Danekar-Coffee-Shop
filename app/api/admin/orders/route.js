
import { connectToDB } from "@/lib/mongodb";
import { apiErrorResponse, ApiError } from "@/lib/api-error";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { orderStatus } from "@/lib/constants";

import Order from "@/models/order";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);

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
            throw new ApiError(
                "اطلاعات صفحه‌بندی معتبر نیست.",
                {
                    status: 400,
                    code: "INVALID_PAGINATION",
                }
            );
        }

        // اعتبارسنجی وضعیت سفارش
        if (
            status !== "all" &&
            !Object.hasOwn(orderStatus, status)
        ) {
            throw new ApiError(
                "وضعیت سفارش معتبر نیست.",
                {
                    status: 400,
                    code: "INVALID_ORDER_STATUS",
                }
            );
        }

        // اعتبارسنجی عبارت جست‌وجو
        if (search.length > MAX_SEARCH_LENGTH) {
            throw new ApiError(
                "عبارت جست‌وجو بیش از حد طولانی است.",
                {
                    status: 400,
                    code: "SEARCH_TOO_LONG",
                }
            );
        }

        await connectToDB();

        const query = {};

        if (status !== "all") {
            query.status = status;
        }

        if (search) {
            const regex = new RegExp(
                escapeRegex(search),
                "i"
            );

            query.$or = [
                { trackingCode: regex },
                { fullName: regex },
                { phone: regex },
            ];
        }

        const skip = (page - 1) * limit;

        const [orders, total] = await Promise.all([
            Order.find(query)
                .select(
                    "trackingCode fullName phone createdAt totalPrice status paymentStatus"
                )
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(query),
        ]);

        const formattedOrders = orders.map((order) => ({
            id: order._id.toString(),
            trackingCode: order.trackingCode,
            fullName: order.fullName,
            phone: order.phone,
            createdAt: order.createdAt,
            date: formatPersianDate(order.createdAt),
            totalPrice: order.totalPrice,
            status: order.status,
            paymentStatus: order.paymentStatus,
        }));

        return Response.json({
            success: true,
            data: {
                orders: formattedOrders,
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
