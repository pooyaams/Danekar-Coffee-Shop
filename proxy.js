import { NextResponse } from "next/server";

import { verifyToken } from "@/lib/auth";
import { connectToDB } from "@/lib/mongodb";

import User from "@/models/user";

export async function proxy(request) {
    const token = request.cookies.get("token")?.value;
    const pathname = request.nextUrl.pathname;

    const isAdminApiRoute = pathname.startsWith("/api/admin");

    if (!token) {
        if (isAdminApiRoute) {
            return NextResponse.json(
                {
                    success: false,
                    error: {
                        code: "UNAUTHORIZED",
                        message: "برای دسترسی به این بخش وارد شوید.",
                    },
                },
                { status: 401 }
            );
        }

        return NextResponse.redirect(
            new URL("/login", request.url)
        );
    }

    let decoded;

    try {
        decoded = verifyToken(token);

        if (
            typeof decoded !== "object" ||
            !decoded.userId
        ) {
            throw new Error("Invalid token payload");
        }
    } catch {
        const response = isAdminApiRoute
            ? NextResponse.json(
                {
                    success: false,
                    error: {
                        code: "UNAUTHORIZED",
                        message: "نشست شما معتبر نیست یا منقضی شده است.",
                    },
                },
                { status: 401 }
            )
            : NextResponse.redirect(
                new URL("/login", request.url)
            );

        response.cookies.delete("token");

        return response;
    }

    try {
        await connectToDB();

        const user = await User.findById(decoded.userId)
            .select("role")
            .lean();

        if (!user) {
            const response = isAdminApiRoute
                ? NextResponse.json(
                    {
                        success: false,
                        error: {
                            code: "UNAUTHORIZED",
                            message: "حساب کاربری پیدا نشد.",
                        },
                    },
                    { status: 401 }
                )
                : NextResponse.redirect(
                    new URL("/login", request.url)
                );

            response.cookies.delete("token");

            return response;
        }

        if (user.role !== "admin") {
            if (isAdminApiRoute) {
                return NextResponse.json(
                    {
                        success: false,
                        error: {
                            code: "FORBIDDEN",
                            message: "شما مجوز دسترسی به این بخش را ندارید.",
                        },
                    },
                    { status: 403 }
                );
            }

            return NextResponse.redirect(
                new URL("/account", request.url)
            );
        }

        return NextResponse.next();
    } catch (error) {
        console.error("[ADMIN_PROXY_ERROR]", error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: "AUTHENTICATION_SERVICE_UNAVAILABLE",
                    message: "بررسی دسترسی در حال حاضر امکان‌پذیر نیست.",
                },
            },
            { status: 503 }
        );
    }
}

export const config = {
    matcher: [
        "/account/:path*",
        "/admin-panel/:path*",
        "/api/admin/:path*",
    ],
};