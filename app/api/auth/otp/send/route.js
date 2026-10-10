import crypto from "crypto";
import {connectToDB} from "@/lib/mongodb";
import Otp from "@/models/otp";
import {sendOtpSms} from "@/lib/sms";
import User from "@/models/user";

export async function POST(req) {
    try {

        const {phone, fullName, purpose} = await req.json();

        if (!phone) {
            return Response.json({message: "شماره موبایل الزامی است."}, {status: 400});
        }

        if (!/^09\d{9}$/.test(phone)) {
            return Response.json({message: "شماره موبایل نامعتبر است."}, {status: 400});
        }

        if (purpose !== "login" && purpose !== "register") {
            return Response.json({message: "مقدار purpose باید مساوی login یا register باشد."}, {status: 400});
        }

        await connectToDB();

        const user = await User.findOne({phone});

        if (purpose === "register" && user) {

            return Response.json({message: "این شماره موبایل قبلاً ثبت‌نام کرده است."}, {status: 409});
        }

        if (purpose === "login" && !user) {
            return Response.json({message: "شماره موبایل یافت نشد."}, {status: 404});
        }

        if (purpose === "register" && (fullName.trim().length < 3 || fullName.trim().length > 30)) {
            return Response.json({message: "نام کامل باید حداقل 3 و حداکثر 30 کاراکتر باشد."}, {status: 400});
        }

        const code = Number(crypto.randomInt(10000, 100000));

        const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

        await Otp.deleteMany({ phone, purpose });

        await Otp.create({
            phone,
            fullName: purpose === "register"
                ? fullName.trim()
                : null,
            code,
            expiresAt,
            purpose,
        });

        await sendOtpSms(phone, code);

        return Response.json({message: "کد تایید ارسال شد."}, {status: 200});

    }catch (err) {
        return Response.json({message: "خطا در ارسال کد."}, {status: 500});
    }

}