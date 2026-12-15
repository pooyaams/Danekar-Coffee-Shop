import { connectToDB } from "@/lib/mongodb";
import { getCurrentUser, hashPassword, comparePassword } from "@/lib/auth";

import User from "@/models/user";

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

        const { currentPassword, newPassword } = await req.json();

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 8
        ) {
            return Response.json(
                { message: "رمز عبور جدید باید حداقل ۸ کاراکتر باشد." },
                { status: 400 }
            );
        }

        await connectToDB();

        const user = await User.findById(currentUser.userId).select("+password");

        if (!user) {
            return Response.json(
                { message: "کاربر موردنظر پیدا نشد." },
                { status: 404 }
            );
        }

        if (!user.email) {
            return Response.json(
                { message: "ابتدا باید ایمیل خود را به حساب اضافه کنید." },
                { status: 400 }
            );
        }

        // اگر کاربر قبلاً رمز عبور داشته باشد، رمز فعلی الزامی است.
        if (user.password) {
            if (
                typeof currentPassword !== "string" ||
                !currentPassword
            ) {
                return Response.json(
                    { message: "رمز عبور فعلی را وارد کنید." },
                    { status: 400 }
                );
            }

            const isPasswordValid = await comparePassword(
                currentPassword,
                user.password
            );

            if (!isPasswordValid) {
                return Response.json(
                    { message: "رمز عبور فعلی اشتباه است." },
                    { status: 400 }
                );
            }

            const isSamePassword = await comparePassword(
                newPassword,
                user.password
            );

            if (isSamePassword) {
                return Response.json(
                    { message: "رمز عبور جدید نباید با رمز فعلی یکسان باشد." },
                    { status: 400 }
                );
            }
        }

        user.password = await hashPassword(newPassword);

        await user.save();

        return Response.json(
            { message: "رمز عبور با موفقیت ثبت شد." },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update password error:", error);

        return Response.json(
            { message: "خطا در ثبت رمز عبور." },
            { status: 500 }
        );
    }
}
