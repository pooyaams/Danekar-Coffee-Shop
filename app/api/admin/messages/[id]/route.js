import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";

import ContactMessage from "@/models/contactMessage";

const MESSAGE_STATUSES = ["unread", "read"];

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError("شناسه پیام معتبر نیست.", {
                status: 400,
                code: "INVALID_MESSAGE_ID",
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
            !MESSAGE_STATUSES.includes(body.status) ||
            Object.keys(body).length !== 1
        ) {
            throw new ApiError("وضعیت جدید پیام معتبر نیست.", {
                status: 400,
                code: "INVALID_MESSAGE_STATUS",
            });
        }

        await connectToDB();

        const message = await ContactMessage.findById(id);

        if (!message) {
            throw new ApiError("پیام موردنظر پیدا نشد.", {
                status: 404,
                code: "MESSAGE_NOT_FOUND",
            });
        }

        if (message.status !== body.status) {
            message.status = body.status;
            await message.save();
        }

        return Response.json({
            success: true,
            message: "وضعیت پیام با موفقیت تغییر کرد.",
            data: {
                message: {
                    id: message._id.toString(),
                    status: message.status,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}