import User from "@/models/user";
import {createToken, hashPassword} from "@/lib/auth";
import {cookies} from "next/headers";
import {connectToDB} from "@/lib/mongodb";

export async function POST(req) {
    try {
        const {fullName, email, password} = await req.json();

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !fullName.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return Response.json({message: "لطفا همه موارد را تکمیل کنید."}, {status: 400});
        }

        if (fullName.trim().length < 3 || fullName.trim().length > 30) {
            return Response.json({message: "نام کامل باید حداقل 3 و حداکثر 30 کاراکتر باشد."}, {status: 400});
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return Response.json({message: "لطفا از ایمیل معتبر استفاده کنید."}, {status: 400});
        }

        await connectToDB()

        const existingUser = await User.findOne({email});

        if (existingUser) {
            return Response.json({message: "این ایمیل قبلا ثبت نام کرده است."}, {status: 409});
        }

        const hashedPassword = await hashPassword(password);

        const user = await User.create({fullName, email, password: hashedPassword, isEmailVerified: true});

        const token = createToken(user._id, user.fullName, user.role);

        const cookieStore = await cookies();

        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });

        return Response.json({message: "ثبت نام با موفقیت انجام شد."}, {status: 201})

    }catch (err) {
        console.error(err);
        return Response.json({message: "خطا در سرور"}, {status: 500});
    }
}