import crypto from "crypto";
import {connectToDB} from "@/lib/mongodb";
import Otp from "@/models/otp";
import {sendOtpSms} from "@/lib/sms";

export async function POST(req) {
    const {phone, fullName} = await req.json();

    if (!phone || !fullName) {
        return Response.json({message: "شماره موبایل و نام کامل الزامی است."}, {status: 400});
    }

    if (!/^09\d{9}$/.test(phone)) {
        return Response.json({message: "شماره موبایل نامعتبر است."}, {status: 400});
    }

    if (fullName.trim().length < 3 && fullName.trim().length > 30) {
        return Response.json({message: "نام کامل باید حداقل 3 و حداکثر 30 کاراکتر باشد."}, {status: 400});
    }

    await connectToDB();

    try {
        const code = crypto.randomInt(10000, 100000);

        const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

        await Otp.deleteMany({ phone });

        await Otp.create({fullName, phone, code, expiresAt});

        await sendOtpSms(phone, code);

        return Response.json({message: "کد تایید ارسال شد."}, {status: 200});

    }catch (err) {
        return Response.json({message: "خطا در ارسال کد."}, {status: 500});
    }

}