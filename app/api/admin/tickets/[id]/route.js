import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { formatPersianDate } from "@/lib/admin/dashboard";
import { ticketStatus } from "@/lib/constants";

import Ticket from "@/models/ticket";

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError("شناسه تیکت معتبر نیست.", {
                status: 400,
                code: "INVALID_TICKET_ID",
            });
        }

        await connectToDB();

        const ticket = await Ticket.findById(id)
            .populate("user", "fullName phone")
            .lean();

        if (!ticket) {
            throw new ApiError("تیکت موردنظر پیدا نشد.", {
                status: 404,
                code: "TICKET_NOT_FOUND",
            });
        }

        return Response.json({
            success: true,
            data: {
                ticket: {
                    id: ticket._id.toString(),
                    ticketNumber: ticket.ticketNumber,

                    subject: ticket.subject,
                    department: ticket.department,
                    status: ticket.status,

                    customer: {
                        name: ticket.user?.fullName || "کاربر حذف‌شده",
                        phone: ticket.user?.phone || null,
                    },

                    messages: ticket.messages.map((message) => ({
                        id: message._id.toString(),
                        from: message.from,
                        text: message.text,
                        createdAt: message.createdAt,
                        date: formatPersianDate(message.createdAt),
                    })),

                    createdAt: ticket.createdAt,
                    updatedAt: ticket.updatedAt,

                    createdDate: formatPersianDate(ticket.createdAt),
                    updatedDate: formatPersianDate(ticket.updatedAt),
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError("شناسه تیکت معتبر نیست.", {
                status: 400,
                code: "INVALID_TICKET_ID",
            });
        }

        let body;

        try {
            body = await request.json();
        } catch {
            throw new ApiError("بدنه درخواست معتبر نیست.", {
                status: 400,
                code: "INVALID_REQUEST_BODY",
            });
        }

        if (
            !body ||
            !Object.hasOwn(ticketStatus, body.status) ||
            Object.keys(body).length !== 1
        ) {
            throw new ApiError("وضعیت جدید تیکت معتبر نیست.", {
                status: 400,
                code: "INVALID_TICKET_STATUS",
            });
        }

        await connectToDB();

        const ticket = await Ticket.findById(id);

        if (!ticket) {
            throw new ApiError("تیکت موردنظر پیدا نشد.", {
                status: 404,
                code: "TICKET_NOT_FOUND",
            });
        }

        if (ticket.status !== body.status) {
            ticket.status = body.status;
            await ticket.save();
        }

        return Response.json({
            success: true,
            message: "وضعیت تیکت با موفقیت تغییر کرد.",
            data: {
                ticket: {
                    id: ticket._id.toString(),
                    status: ticket.status,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}