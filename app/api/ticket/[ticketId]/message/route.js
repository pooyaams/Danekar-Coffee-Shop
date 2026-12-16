import {getCurrentUser} from "@/lib/auth";
import Ticket from "@/models/ticket";

export async function POST(req, {params}) {
    try {

        const user = await getCurrentUser();
        const {userId} = user;

        if (!user?.userId) {
            return Response.json(
                { message: "ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const {ticketId} = await params;

        const ticket = await Ticket.findOne({user: userId, _id: ticketId});

        if (!ticket) {
            return Response.json(
                { message: "این تیکت یا وجود ندارد یا متعلق به شما نیست." },
                { status: 404 }
            );
        }

        if (ticket.status === "closed") {
            return Response.json(
                { message: "این تیکت بسته شده است." },
                { status: 409 }
            );
        }

        const {message} = await req.json();

        if (typeof message.trim() !== "string" || !message.trim().length) {
            return Response.json(
                { message: "مقدار پیام معتبر نیست." },
                { status: 422 }
            );
        }

        ticket.messages.push({
            from: "user",
            text: message.trim()
        })

        await ticket.save();

        return Response.json(
            { message: "پاسخ شما به موفقیت ثبت شد." },
            { status: 200 }
        );

    }catch (error) {
        console.error("answer ticket error:", error);

        return Response.json(
            { message: "خطا در ارسال پاسخ." },
            { status: 500 }
        );
    }
}