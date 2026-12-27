
import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import Order from "@/models/order";

const ORDER_STATUSES = [
    "pending",
    "processing",
    "review_required",
    "shipped",
    "delivered",
    "cancelled",
];

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;
        const { status } = await request.json();

        if (!/^[a-f\d]{24}$/i.test(id)) {
            throw new ApiError("شناسه سفارش معتبر نیست.", {
                status: 400,
            });
        }

        if (!ORDER_STATUSES.includes(status)) {
            throw new ApiError("وضعیت سفارش معتبر نیست.", {
                status: 400,
            });
        }

        await connectToDB();

        const order = await Order.findByIdAndUpdate(
            id,
            { status },
            {
                new: true,
                runValidators: true,
            }
        ).select("status");

        if (!order) {
            throw new ApiError("سفارش موردنظر پیدا نشد.", {
                status: 404,
            });
        }

        return Response.json({
            success: true,
            data: {
                status: order.status,
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}
