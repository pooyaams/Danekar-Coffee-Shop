import {connectToDB} from "@/lib/mongodb";
import User from "@/models/user";
import {comparePassword, createToken} from "@/lib/auth";
import {cookies} from "next/headers";

export async function POST(req) {
    try {
        const {email, password} = await req.json();

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password.trim()
        ) {
            return Response.json({message: "ایمیل و رمزعبور الزامی هستند."}, {status: 400});
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase())) {
            return Response.json({message: "لطفا از ایمیل معتبر استفاده کنید."}, {status: 400});
        }

        await connectToDB();

        const user = await User.findOne({email: email.trim().toLowerCase()}).select("+password");

        if (!user) {
            return Response.json({message: "ایمیل یا رمز عبور صحیح نیست."}, {status: 401});
        }

        if (!(await comparePassword(password, user.password))) {
            return Response.json({message: "ایمیل یا رمز عبور صحیح نیست."}, {status: 401});
        }

        const token = createToken(user._id, user.fullName, user.role);

        const cookieStore = await cookies();

        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return Response.json({message: "ورود با موفقیت انجام شد."}, {status: 200})

    }catch (err) {
        console.error(err);
        return Response.json({message: "خطای داخلی سرور"}, {status: 500});
    }
}