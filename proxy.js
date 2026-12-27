import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export function proxy(request) {
    const token = request.cookies.get("token")?.value;
    const pathname = request.nextUrl.pathname;

    const isAdminApiRoute = pathname.startsWith("/api/admin");

    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
        const decoded = verifyToken(token);

        if (typeof decoded !== "object" || !decoded.userId) {
            throw new Error("Invalid token payload");
        }

        if (decoded.role !== "admin") {
            if (isAdminApiRoute) {
                return NextResponse.json(
                    { message: "شما مجوز دسترسی به این بخش را ندارید." },
                    { status: 403 },
                );
            }

            return NextResponse.redirect(new URL("/account", request.url));
        }

        return NextResponse.next();
    } catch {
        const response = NextResponse.redirect(new URL("/login", request.url));

        response.cookies.delete("token");

        return response;
    }
}

export const config = {
    matcher: [
        "/account/:path*",
        "/admin-panel/:path*",
        "/api/admin/:path*",
    ],
};
