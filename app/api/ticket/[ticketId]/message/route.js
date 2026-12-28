import mongoose from "mongoose";

import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";

import { ApiError, apiErrorResponse } from "@/lib/api-error";

import Ticket from "@/models/ticket";

const MAX_MESSAGE_LENGTH = 5000;

export async function POST(request, { params }) {
    try {
        const user = await getCurrentUser();

        if (!user?.userId) {
            throw new ApiError(
                "ابتدا وارد حساب کاربری شوید.",
                {
                    status: 401,
                    code: "UNAUTHORIZED",
                }
            );
        }

        const { ticketId } = await params;

        if (!mongoose.isValidObjectId(ticketId)) {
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
            throw new ApiError("متن پیام معتبر نیست.", {
                status: 400,
                code: "INVALID_MESSAGE",
            });
        }

        const message = body.message.trim();

        if (!message.length || message.length > MAX_MESSAGE_LENGTH) {
            throw new ApiError(
                "متن پیام باید بین ۱ تا ۵۰۰۰ کاراکتر باشد.",
                {
                    status: 400,
                    code: "INVALID_MESSAGE_LENGTH",
                }
            );
        }

        await connectToDB();

        const ticket = await Ticket.findOne({
            _id: ticketId,
            user: user.userId,
        });

        if (!ticket) {
            throw new ApiError(
                "این تیکت پیدا نشد یا متعلق به شما نیست.",
                {
                    status: 404,
                    code: "TICKET_NOT_FOUND",
                }
            );
        }

        if (ticket.status === "closed") {
            throw new ApiError("این تیکت بسته شده است.", {
                status: 409,
                code: "TICKET_CLOSED",
            });
        }

        ticket.messages.push({
            from: "user",
            text: message,
        });

        ticket.status = "open";

        await ticket.save();

        return Response.json({
            success: true,
            message: "پیام شما با موفقیت ثبت شد.",
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}