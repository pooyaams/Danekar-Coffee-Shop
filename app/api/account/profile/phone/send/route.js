import crypto from "crypto";

import { connectToDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { sendOtpSms } from "@/lib/sms";

import User from "@/models/user";
import Otp from "@/models/otp";

export async function POST(req) {
    try {
        let currentUser;

        try {
            currentUser = await getCurrentUser();
        } catch {
            return Response.json(
                { message: "نشست شما معتبر نیست یا منقضی شده است." },
                { status: 401 }
            );
        }

        if (!currentUser?.userId) {
            return Response.json(
                { message: "ابتدا وارد حساب کاربری خود شوید." },
                { status: 401 }
            );
        }

        const body = await req.json();
        const phone = body.phone;

        if (typeof phone !== "string" || !/^09\d{9}$/.test(phone)) {
            return Response.json(
                { message: "شماره موبایل معتبر نیست." },
                { status: 400 }
            );
        }

        await connectToDB();

        const user = await User.findById(currentUser.userId);

        if (!user) {
            return Response.json(
                { message: "کاربر موردنظر پیدا نشد." },
                { status: 404 }
            );
        }

        if (user.phone) {
            return Response.json(
                { message: "برای حساب شما قبلاً شماره موبایل ثبت شده است." },
                { status: 409 }
            );
        }

        const existingUser = await User.findOne({ phone });

        if (existingUser) {
            return Response.json(
                { message: "این شماره موبایل قبلاً استفاده شده است." },
                { status: 409 }
            );
        }

        const code = crypto.randomInt(10000, 100000).toString();

        const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

        await Otp.deleteMany({
            phone,
            purpose: "add-phone",
        });

        await Otp.create({
            phone,
            userId: user._id,
            code,
            expiresAt,
            purpose: "add-phone",
        });

        await sendOtpSms(phone, code);

        return Response.json(
            { message: "کد تأیید ارسال شد." },
            { status: 200 }
        );
    } catch (error) {
        console.error("Send add-phone OTP error:", error);

        return Response.json(
            { message: "خطا در ارسال کد تأیید." },
            { status: 500 }
        );
    }
}