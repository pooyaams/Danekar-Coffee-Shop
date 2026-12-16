import { getCurrentUser } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";
import Ticket from "@/models/ticket";
import mongoose from "mongoose";

export async function GET(req, { params }) {
    try {
        const user = await getCurrentUser();

        if (!user?.userId) {
            return Response.json(
                { message: "ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { ticketId } = await params;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return Response.json(
                { message: "شناسه تیکت معتبر نیست." },
                { status: 400 }
            );
        }

        await connectToDB();

        const ticket = await Ticket.findOne({
            _id: ticketId,
            user: user.userId,
        }).lean();

        if (!ticket) {
            return Response.json(
                { message: "تیکت موردنظر پیدا نشد." },
                { status: 404 }
            );
        }

        return Response.json({ ticket });

    } catch (error) {
        console.error("get ticket error:", error);

        return Response.json(
            { message: "خطا در دریافت تیکت." },
            { status: 500 }
        );
    }
}