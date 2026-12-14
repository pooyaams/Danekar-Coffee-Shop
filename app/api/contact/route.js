import { connectToDB } from "@/lib/mongodb";
import ContactMessage from "@/models/contactMessage";
import {CONTACT_MESSAGES_SUBJECTS} from "@/lib/constants";

export async function POST(request) {
    try {
        const body = await request.json();

        if (
            typeof body.name !== "string" ||
            typeof body.phone !== "string" ||
            typeof body.subject !== "string" ||
            typeof body.message !== "string"
        ) {
            return Response.json(
                { message: "اطلاعات ارسالی معتبر نیست." },
                { status: 400 }
            );
        }

        const name = body.name?.trim();
        const phone = body.phone?.trim();
        const subject = body.subject;
        const message = body.message?.trim();

        if (!name || !phone || !subject || !message) {
            return Response.json(
                { message: "لطفاً تمام فیلدهای ضروری را تکمیل کنید." },
                { status: 400 }
            );
        }

        if (name.length > 100) {
            return Response.json(
                { message: "نام و نام خانوادگی نباید بیشتر از ۱۰۰ کاراکتر باشد." },
                { status: 400 }
            );
        }

        if (!/^09\d{9}$/.test(phone)) {
            return Response.json(
                { message: "شماره تماس معتبر نیست." },
                { status: 400 }
            );
        }

        if (!CONTACT_MESSAGES_SUBJECTS.includes(subject)) {
            return Response.json(
                { message: "موضوع انتخاب‌شده معتبر نیست." },
                { status: 400 }
            );
        }

        if (message.length > 3000) {
            return Response.json(
                { message: "متن پیام نباید بیشتر از ۳۰۰۰ کاراکتر باشد." },
                { status: 400 }
            );
        }

        await connectToDB();

        await ContactMessage.create({
            name,
            phone,
            subject,
            message,
        });

        return Response.json(
            { message: "پیام شما با موفقیت ثبت شد." },
            { status: 201 }
        );

    } catch (error) {
        console.error("POST /api/contact error:", error);

        return Response.json(
            { message: "خطا در ثبت پیام. لطفاً دوباره تلاش کنید." },
            { status: 500 }
        );
    }
}
