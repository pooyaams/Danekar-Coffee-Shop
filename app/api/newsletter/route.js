import {connectToDB} from "@/lib/mongodb";
import NewsLetter from "@/models/newsLetter";

export async function POST(req) {
    try {
        const {email} = await req.json();

        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return Response.json({message: "لطفا از ایمیل معتبر استفاده کنید."}, {status: 400})
        }

        await connectToDB();

        const normalizedEmail = email.trim().toLowerCase();

        const isEmailExisting = await NewsLetter.findOne({email: normalizedEmail});

        if (isEmailExisting) {
            return Response.json({message: "این ایمیل قبلا عضو شده است."}, {status: 409})
        }

        await NewsLetter.create({email: normalizedEmail})

        return Response.json({message: "ایمیل شما با موفقیت ثبت شد."}, {status: 201})

    }catch (err) {
        console.error("news Letter error: ", err);
        return Response.json({message: "خطای داخلی سرور, لطفا مجدد تلاش کنید."}, {status: 500})
    }
}