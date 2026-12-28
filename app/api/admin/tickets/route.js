import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex, normalizeQuery } from "@/lib/utils";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { ticketStatus } from "@/lib/constants";

import Ticket from "@/models/ticket";
import User from "@/models/user";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Number(searchParams.get("page") || 1);
        const limit = Number(searchParams.get("limit") || DEFAULT_LIMIT);
        const status = searchParams.get("status") || "all";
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
            status !== "all" &&
            !Object.hasOwn(ticketStatus, status)
        ) {
            throw new ApiError("وضعیت تیکت معتبر نیست.", {
                status: 400,
                code: "INVALID_TICKET_STATUS",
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

            const users = await User.find({
                $or: [
                    { fullName: regex },
                    { phone: regex },
                ],
            })
                .select("_id")
                .lean();

            const searchConditions = [
                { subject: regex },
                { department: regex },
                { "messages.text": regex },
            ];

            if (/^\d+$/.test(search)) {
                const ticketNumber = Number(search);

                if (Number.isSafeInteger(ticketNumber)) {
                    searchConditions.push({ ticketNumber });
                }
            }

            if (users.length) {
                searchConditions.push({
                    user: {
                        $in: users.map((user) => user._id),
                    },
                });
            }

            query.$or = searchConditions;
        }

        const skip = (page - 1) * limit;

        const [
            tickets,
            total,
            openCount,
            answeredCount,
            closedCount,
            allCount,
        ] = await Promise.all([
            Ticket.find(query)
                .populate("user", "fullName phone")
                .sort({ updatedAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Ticket.countDocuments(query),

            Ticket.countDocuments({ status: "open" }),
            Ticket.countDocuments({ status: "answered" }),
            Ticket.countDocuments({ status: "closed" }),
            Ticket.countDocuments(),
        ]);

        const formattedTickets = tickets.map((ticket) => {
            const lastMessage = ticket.messages.at(-1);

            return {
                id: ticket._id.toString(),
                ticketNumber: ticket.ticketNumber,

                customer: ticket.user?.fullName || "کاربر حذف‌شده",
                phone: ticket.user?.phone || null,

                subject: ticket.subject,
                department: ticket.department,
                status: ticket.status,

                messageCount: ticket.messages.length,
                lastMessage: lastMessage
                    ? {
                        from: lastMessage.from,
                        text: lastMessage.text,
                        createdAt: lastMessage.createdAt,
                    }
                    : null,

                createdAt: ticket.createdAt,
                updatedAt: ticket.updatedAt,

                date: formatPersianDate(ticket.updatedAt),
            };
        });

        return Response.json({
            success: true,
            data: {
                tickets: formattedTickets,

                stats: {
                    total: allCount,
                    open: openCount,
                    answered: answeredCount,
                    closed: closedCount,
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