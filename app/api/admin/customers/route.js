import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex, normalizeQuery } from "@/lib/utils";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { userRole } from "@/lib/constants";

import User from "@/models/user";
import Order from "@/models/order";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || DEFAULT_LIMIT);
        const role = searchParams.get("role") || "all";
        const search = normalizeQuery(searchParams.get("search") || "");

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
            role !== "all" &&
            !Object.hasOwn(userRole, role)
        ) {
            throw new ApiError("نقش انتخاب‌شده معتبر نیست.", {
                status: 400,
                code: "INVALID_USER_ROLE",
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

        if (role !== "all") {
            query.role = role;
        }

        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");

            query.$or = [
                { fullName: regex },
                { phone: regex },
                { email: regex },
            ];
        }

        const skip = (page - 1) * limit;

        const [
            users,
            total,
            allCount,
            customerCount,
            adminCount,
        ] = await Promise.all([
            User.find(query)
                .select("fullName phone email role createdAt")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            User.countDocuments(query),

            User.countDocuments(),
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "admin" }),
        ]);

        const userIds = users.map((user) => user._id);

        const orderStats = userIds.length
            ? await Order.aggregate([
                {
                    $match: {
                        user: { $in: userIds },
                        paymentStatus: "paid",
                    },
                },
                {
                    $group: {
                        _id: "$user",
                        orders: { $sum: 1 },
                        spent: { $sum: "$totalPrice" },
                    },
                },
            ])
            : [];

        const orderStatsMap = new Map(
            orderStats.map((item) => [
                item._id.toString(),
                {
                    orders: item.orders,
                    spent: item.spent,
                },
            ])
        );

        const formattedUsers = users.map((user) => {
            const stats = orderStatsMap.get(user._id.toString());

            return {
                id: user._id.toString(),

                name: user.fullName,
                phone: user.phone || "",
                email: user.email || "",

                role: user.role,

                orders: stats?.orders || 0,
                spent: stats?.spent || 0,

                createdAt: user.createdAt,
                joined: formatPersianDate(user.createdAt),
            };
        });

        return Response.json({
            success: true,
            data: {
                customers: formattedUsers,

                stats: {
                    total: allCount,
                    customers: customerCount,
                    admins: adminCount,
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