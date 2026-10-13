import {cookies} from "next/headers";

export async function POST(req) {
    try {
        const cookieStore = await cookies();

        cookieStore.set("token", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            expires: new Date(0),
        });

        return Response.json({message: "با موفقیت از حساب خارج شدید."});
    }catch(err) {
        console.error("logout error: ", err);

        return Response.json({message: "خطا در خروج از حساب کاربری"}, {status: 500});
    }
}