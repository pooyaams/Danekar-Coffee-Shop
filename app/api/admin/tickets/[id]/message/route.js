import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";

import Ticket from "@/models/ticket";

const MAX_MESSAGE_LENGTH = 5000;

export async function POST(request, { params }) {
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
            typeof body.message !== "string"
        ) {
            throw new ApiError("متن پاسخ معتبر نیست.", {
                status: 400,
                code: "INVALID_MESSAGE",
            });
        }

        const message = body.message.trim();

        if (!message.length || message.length > MAX_MESSAGE_LENGTH) {
            throw new ApiError(
                "متن پاسخ باید بین ۱ تا ۵۰۰۰ کاراکتر باشد.",
                {
                    status: 400,
                    code: "INVALID_MESSAGE_LENGTH",
                }
            );
        }

        await connectToDB();

        const ticket = await Ticket.findById(id);

        if (!ticket) {
            throw new ApiError("تیکت موردنظر پیدا نشد.", {
                status: 404,
                code: "TICKET_NOT_FOUND",
            });
        }

        if (ticket.status === "closed") {
            throw new ApiError(
                "این تیکت بسته شده است. ابتدا آن را باز کنید.",
                {
                    status: 409,
                    code: "TICKET_CLOSED",
                }
            );
        }

        ticket.messages.push({
            from: "support",
            text: message,
        });

        ticket.status = "answered";

        await ticket.save();

        const savedMessage = ticket.messages.at(-1);

        return Response.json({
            success: true,
            message: "پاسخ با موفقیت ارسال شد.",
            data: {
                message: {
                    id: savedMessage._id.toString(),
                    from: savedMessage.from,
                    text: savedMessage.text,
                    createdAt: savedMessage.createdAt,
                },

                ticket: {
                    id: ticket._id.toString(),
                    status: ticket.status,
                    updatedAt: ticket.updatedAt,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}