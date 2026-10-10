import {connectToDB} from "@/lib/mongodb";
import Otp from "@/models/otp";
import User from "@/models/user";
import {createToken} from "@/lib/auth";
import {cookies} from "next/headers";

export async function POST(req) {
    try {

        const {phone, code, purpose} = await req.json();

        if (!phone || !code) {
            return Response.json({message: "شماره موبایل و کد تایید الزامی است."}, {status: 400});
        }

        if (!/^09\d{9}$/.test(phone)) {
            return Response.json({message: "شماره موبایل نامعتبر است."}, {status: 400});
        }

        if (!/^\d{5}$/.test(code)) {
            return Response.json({message: "کد تأیید باید ۵ رقمی باشد."}, {status: 400});
        }

        if (purpose !== "login" && purpose !== "register") {
            return Response.json({message: "مقدار purpose باید مساوی login یا register باشد."}, {status: 400});
        }

        await connectToDB();

        const otp = await Otp.findOne({phone, purpose});

        if (!otp) {
            return Response.json({message: "کد تایید اشتباه است."}, {status: 400});
        }

        if (otp.expiresAt < new Date()) {
            await Otp.deleteOne({
                _id: otp._id,
            });

            return Response.json({message: "کد تأیید منقضی شده است."}, {status: 400});
        }

        if (otp.attempts >= 5) {
            await Otp.deleteOne({ _id: otp._id });
            return Response.json({ message: "تعداد تلاش‌ها بیش از حد مجاز است. کد جدید بگیرید." }, { status: 429 });
        }

        if (otp.code !== code) {
            await Otp.updateOne({ _id: otp._id }, { $inc: { attempts: 1 } });
            return Response.json({ message: "کد تایید اشتباه است." }, { status: 400 });
        }

        let mainUser;

        if (otp.purpose === "register") {
            const existingUser = await User.findOne({phone});

            if (existingUser) {
                await Otp.deleteOne({
                    _id: otp._id
                });

                return Response.json({message: "این شماره قبلا ثبت نام کرده است."}, {status: 400});
            }

            mainUser = await User.create({
                fullName: otp.fullName,
                phone: otp.phone,
                isPhoneVerified: true,
            });

        }

        if (otp.purpose === "login") {
            const user = await User.findOne({phone});

            mainUser = user;

            if (!user) {
                return Response.json({message: "کاربر با این شماره موبایل یافت نشد."}, {status: 400});
            }
        }

        await Otp.deleteOne({
            _id: otp._id
        });

        const token = createToken(mainUser._id, mainUser.fullName, mainUser.role)

        const cookieStore = await cookies();

        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return Response.json({message: "شماره موبایل با موفقیت تأیید شد."}, {status: 200});

    } catch (err) {
        console.error("Verify OTP Error:", err);

        return Response.json({message: "خطایی در تأیید کد رخ داد."}, {status: 500});
    }
}