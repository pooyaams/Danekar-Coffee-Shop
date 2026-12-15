import { connectToDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";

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

        const { phone, code } = await req.json();

        if (typeof phone !== "string" || !/^09\d{9}$/.test(phone)) {
            return Response.json(
                { message: "شماره موبایل معتبر نیست." },
                { status: 400 }
            );
        }

        if (typeof code !== "string" || !/^\d{5}$/.test(code)) {
            return Response.json(
                { message: "کد تأیید باید ۵ رقم باشد." },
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

        const otp = await Otp.findOne({
            phone,
            userId: user._id,
            purpose: "add-phone",
        });

        if (!otp) {
            return Response.json(
                { message: "کد تأیید پیدا نشد یا منقضی شده است." },
                { status: 404 }
            );
        }

        if (otp.expiresAt <= new Date()) {
            await otp.deleteOne();

            return Response.json(
                { message: "مهلت استفاده از کد تأیید به پایان رسیده است." },
                { status: 400 }
            );
        }

        if (otp.attempts >= 5) {
            await otp.deleteOne();

            return Response.json(
                { message: "تعداد دفعات ورود کد اشتباه بیش از حد مجاز است." },
                { status: 429 }
            );
        }

        if (otp.code !== code) {
            otp.attempts += 1;

            if (otp.attempts >= 5) {
                await otp.deleteOne();

                return Response.json(
                    { message: "تعداد دفعات ورود کد اشتباه بیش از حد مجاز است." },
                    { status: 429 }
                );
            }

            await otp.save();

            return Response.json(
                { message: "کد تأیید اشتباه است." },
                { status: 400 }
            );
        }

        const existingUser = await User.findOne({ phone });

        if (existingUser) {
            await otp.deleteOne();

            return Response.json(
                { message: "این شماره موبایل قبلاً استفاده شده است." },
                { status: 409 }
            );
        }

        user.phone = phone;
        user.isPhoneVerified = true;

        await user.save();

        await Otp.deleteMany({
            userId: user._id,
            purpose: "add-phone",
        });

        return Response.json(
            { message: "شماره موبایل با موفقیت به حساب شما اضافه شد." },
            { status: 200 }
        );
    } catch (error) {
        if (error.code === 11000) {
            return Response.json(
                { message: "این شماره موبایل قبلاً استفاده شده است." },
                { status: 409 }
            );
        }

        console.error("Verify add-phone OTP error:", error);

        return Response.json(
            { message: "خطا در تأیید شماره موبایل." },
            { status: 500 }
        );
    }
}