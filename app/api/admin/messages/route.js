import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { escapeRegex, normalizeQuery } from "@/lib/utils";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { contactMessageSubject } from "@/lib/constants";

import ContactMessage from "@/models/contactMessage";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

const MESSAGE_STATUSES = ["unread", "read"];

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
            !MESSAGE_STATUSES.includes(status)
        ) {
            throw new ApiError("وضعیت پیام معتبر نیست.", {
                status: 400,
                code: "INVALID_MESSAGE_STATUS",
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

            const matchingSubjects = Object.entries(contactMessageSubject)
                .filter(([, label]) => regex.test(label))
                .map(([value]) => value);

            const searchConditions = [
                { name: regex },
                { phone: regex },
                { message: regex },
                { subject: regex },
            ];

            if (matchingSubjects.length) {
                searchConditions.push({
                    subject: { $in: matchingSubjects },
                });
            }

            query.$or = searchConditions;
        }

        const skip = (page - 1) * limit;

        const [
            messages,
            total,
            allCount,
            unreadCount,
            readCount,
        ] = await Promise.all([
            ContactMessage.find(query)
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            ContactMessage.countDocuments(query),

            ContactMessage.countDocuments(),
            ContactMessage.countDocuments({ status: "unread" }),
            ContactMessage.countDocuments({ status: "read" }),
        ]);

        const formattedMessages = messages.map((message) => ({
            id: message._id.toString(),

            name: message.name,
            phone: message.phone,

            subject: message.subject,
            subjectLabel:
                contactMessageSubject[message.subject] || "نامشخص",

            message: message.message,
            status: message.status,

            createdAt: message.createdAt,
            date: formatPersianDate(message.createdAt),
        }));

        return Response.json({
            success: true,
            data: {
                messages: formattedMessages,

                stats: {
                    total: allCount,
                    unread: unreadCount,
                    read: readCount,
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