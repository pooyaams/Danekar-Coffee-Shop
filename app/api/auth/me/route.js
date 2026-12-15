import {cookies} from "next/headers";
import {verifyToken} from "@/lib/auth";
import {connectToDB} from "@/lib/mongodb";
import User from "@/models/user";

export async function GET(req) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return Response.json({message: "لطفا وارد حساب کاربری خود شوید."}, {status: 401});
        }

        let payload;

        try {
            payload = verifyToken(token);
        } catch (err) {
            return Response.json({message: "نشست شما معتبر نیست یا منقضی شده."}, {status: 401});
        }

        await connectToDB();

        const user = await User.findOne({_id: payload.userId}).select("+password").lean();

        if (!user) {
            return Response.json({message: "کاربر یافت نشد."}, {status: 401});
        }

        return Response.json({
            user: {
                id: user._id.toString(),
                fullName: user.fullName,
                phone: user.phone,
                email: user.email,
                role: user.role,
                isPhoneVerified: user.isPhoneVerified,
                isEmailVerified: user.isEmailVerified,
                hasPassword: Boolean(user.password)
            },
        })

    } catch (err) {
        console.error("get me error: ", err);

        return Response.json({message: "خطا در سرور."}, {status: 500});

    }
}