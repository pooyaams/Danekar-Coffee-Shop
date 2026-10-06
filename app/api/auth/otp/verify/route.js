import {connectToDB} from "@/lib/mongodb";
import Otp from "@/models/otp";
import User from "@/models/user";

export async function POST(req) {
    const {phone, code } = await req.json();

    if(!phone || !code ) {
        return Response.json({message: "شماره موبایل و کد تایید الزامی است."}, {status: 400});
    }

    if (!/^09\d{9}$/.test(phone)) {
        return Response.json({message: "شماره موبایل نامعتبر است."}, {status: 400});
    }

    if (!/^\d{5}$/.test(code)) {
        return Response.json({message: "کد تأیید باید ۵ رقمی باشد."}, {status: 400});
    }

    try {
        await connectToDB();

        const otp = await Otp.findOne({phone, code});

        if (!otp) {
            return Response.json({message: "کد تایید اشتباه است."}, {status: 400});
        }

        if (otp.expiresAt < new Date()) {
            await Otp.deleteOne({
                _id: otp._id,
            });

            return Response.json({message: "کد تأیید منقضی شده است."}, {status: 400});
        }

        const user = await User.create({
            fullName: otp.fullName,
            phone: otp.phone,
            isPhoneVerified: true,
        });

        await Otp.deleteOne({
            _id: otp._id
        });

        return Response.json({message: "شماره موبایل با موفقیت تأیید شد."}, {status: 200});

    } catch (err) {
        console.error("Verify OTP Error:", err);

        return Response.json({message: "خطایی در تأیید کد رخ داد."}, {status: 500});
    }
}