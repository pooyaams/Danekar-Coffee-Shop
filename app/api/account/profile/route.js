import { cookies } from "next/headers";

import User from "@/models/user";
import { connectToDB } from "@/lib/mongodb";
import { getCurrentUser, createToken } from "@/lib/auth";

export async function PATCH(req) {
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
        const { fullName } = body;

        if (typeof fullName !== "string") {
            return Response.json(
                { message: "نام کامل معتبر نیست." },
                { status: 400 }
            );
        }

        const normalizedName = fullName.trim();

        if (normalizedName.length < 3 || normalizedName.length > 100) {
            return Response.json(
                { message: "نام کامل باید بین ۳ تا ۱۰۰ کاراکتر باشد." },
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

        user.fullName = normalizedName;
        await user.save();

        // به‌روزرسانی توکن برای جلوگیری از باقی ماندن نام قبلی
        const token = createToken(
            user._id,
            user.fullName,
            user.role
        );

        const cookieStore = await cookies();

        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return Response.json({
            message: "نام شما با موفقیت تغییر کرد.",
            user: {
                id: user._id.toString(),
                fullName: user.fullName,
            },
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return Response.json(
            { message: "خطا در تغییر اطلاعات حساب." },
            { status: 500 }
        );
    }
}
