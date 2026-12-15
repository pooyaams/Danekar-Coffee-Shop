import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export function proxy(request) {
    const token = request.cookies.get("token")?.value;

    if (!token) {
        return NextResponse.redirect(
            new URL("/login", request.url)
        );
    }

    try {
        const decoded = verifyToken(token);

        if (
            typeof decoded !== "object" ||
            !decoded.userId
        ) {
            throw new Error("Invalid token payload");
        }

        return NextResponse.next();

    } catch {
        const response = NextResponse.redirect(
            new URL("/login", request.url)
        );

        response.cookies.delete("token");

        return response;
    }
}

export const config = {
    matcher: ["/account/:path*"],
};