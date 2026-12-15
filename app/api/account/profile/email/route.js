import User from "@/models/user";
import { connectToDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";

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
        const { email } = body;

        if (typeof email !== "string") {
            return Response.json(
                { message: "ایمیل معتبر نیست." },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return Response.json(
                { message: "فرمت ایمیل معتبر نیست." },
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

        if (user.email) {
            return Response.json(
                { message: "برای حساب شما قبلاً ایمیل ثبت شده است." },
                { status: 409 }
            );
        }

        const existingEmail = await User.findOne({
            email: normalizedEmail,
        });

        if (existingEmail) {
            return Response.json(
                { message: "این ایمیل قبلاً استفاده شده است." },
                { status: 409 }
            );
        }

        user.email = normalizedEmail;

        // ایمیل بدون تأیید ذخیره می‌شود.
        user.isEmailVerified = false;

        await user.save();

        return Response.json({
            message: "ایمیل با موفقیت ثبت شد.",
            user: {
                id: user._id.toString(),
                email: user.email,
                isEmailVerified: user.isEmailVerified,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return Response.json(
                { message: "این ایمیل قبلاً استفاده شده است." },
                { status: 409 }
            );
        }

        console.error("Add profile email error:", error);

        return Response.json(
            { message: "خطا در ثبت ایمیل." },
            { status: 500 }
        );
    }
}