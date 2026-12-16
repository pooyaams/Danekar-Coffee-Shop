import {getCurrentUser} from "@/lib/auth";
import {TICKETS_DEPARTMENTS} from "@/lib/constants";
import {connectToDB} from "@/lib/mongodb";
import Ticket from "@/models/ticket";
import {generateTicketNumber} from "@/lib/utils";

export async function POST(req) {
    try {
        const user = await getCurrentUser();
        const userId = user?.userId;

        if (!userId) {
            return Response.json(
                { message: "برای افزودن محصول ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const {subject, department, message} = await req.json();

        if (typeof subject.trim() !== "string" || !subject.trim().length) {
            return Response.json(
                { message: "مقدار موضوع معتبر نیست." },
                { status: 422 }
            );
        }

        if (typeof message.trim() !== "string" || !message.trim().length) {
            return Response.json(
                { message: "مقدار پیام معتبر نیست." },
                { status: 422 }
            );
        }

        if (!TICKETS_DEPARTMENTS.includes(department)) {
            return Response.json(
                { message: "مقدار دپارتمان معتبر نیست." },
                { status: 422 }
            );
        }

        await connectToDB();

        let ticket;
        let attempts = 0;

        while (!ticket && attempts < 5) {
            attempts++;

            const ticketNumber = await generateTicketNumber();

            try {
                ticket = await Ticket.create({
                    user: userId,
                    ticketNumber,
                    subject: subject.trim(),
                    department,
                    status: "open",
                    messages: [
                        { from: "user", text: message.trim() }
                    ],
                });
            } catch (error) {
                if (error.code !== 11000) {
                    throw error;
                }
            }
        }

        if (!ticket) {
            return Response.json(
                { message: "ساخت شماره پیگیری تیکت ناموفق بود. دوباره تلاش کنید." },
                { status: 500 }
            );
        }

        return Response.json(
            { message: "تیکت با موفقیت ثبت شد.", id: ticket._id },
            { status: 201 }
        );

    }catch (error) {
        console.error("create ticket error:", error);

        return Response.json(
            { message: "خطا در ساختتن تیکت جدید." },
            { status: 500 }
        );
    }
}

export async function GET(req) {
    try {
        const user = await getCurrentUser();

        if (!user?.userId) {
            return Response.json(
                { message: "ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(req.url);

        const page = Math.max(1, Number(searchParams.get("page")) || 1);
        const limit = Math.min(
            20,
            Math.max(1, Number(searchParams.get("limit")) || 10)
        );

        await connectToDB();

        const [tickets, total] = await Promise.all([
            Ticket.find({ user: user.userId })
                .sort({ updatedAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Ticket.countDocuments({ user: user.userId }),
        ]);

        return Response.json({
            tickets,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            hasNextPage: page * limit < total,
        });

    } catch (error) {
        console.error("get user tickets error:", error);

        return Response.json(
            { message: "خطا در دریافت تیکت‌ها." },
            { status: 500 }
        );
    }
}
