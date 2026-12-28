import mongoose from "mongoose";

import { connectToDB } from "@/lib/mongodb";
import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { getCurrentUser } from "@/lib/auth";
import { userRole } from "@/lib/constants";

import User from "@/models/user";

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError("شناسه کاربر معتبر نیست.", {
                status: 400,
                code: "INVALID_USER_ID",
            });
        }

        let body;

        try {
            body = await request.json();
        } catch {
            throw new ApiError("بدنه درخواست معتبر نیست.", {
                status: 400,
                code: "INVALID_REQUEST_BODY",
            });
        }

        if (
            !body ||
            !Object.hasOwn(userRole, body.role) ||
            Object.keys(body).length !== 1
        ) {
            throw new ApiError("نقش انتخاب‌شده معتبر نیست.", {
                status: 400,
                code: "INVALID_USER_ROLE",
            });
        }

        const currentUser = await getCurrentUser();

        if (!currentUser?.userId) {
            throw new ApiError("برای انجام این عملیات باید وارد شوید.", {
                status: 401,
                code: "UNAUTHORIZED",
            });
        }

        await connectToDB();

        const requester = await User.findById(currentUser.userId)
            .select("role")
            .lean();

        if (!requester || requester.role !== "admin") {
            throw new ApiError("اجازه انجام این عملیات را ندارید.", {
                status: 403,
                code: "FORBIDDEN",
            });
        }

        if (currentUser.userId === id) {
            throw new ApiError("امکان تغییر نقش حساب خودتان وجود ندارد.", {
                status: 403,
                code: "SELF_ROLE_CHANGE",
            });
        }

        const targetUser = await User.findById(id);

        if (!targetUser) {
            throw new ApiError("کاربر موردنظر پیدا نشد.", {
                status: 404,
                code: "USER_NOT_FOUND",
            });
        }

        if (targetUser.role === body.role) {
            return Response.json({
                success: true,
                data: {
                    user: {
                        id: targetUser._id.toString(),
                        role: targetUser.role,
                    },
                },
            });
        }

        // جلوگیری از حذف آخرین مدیر
        if (
            targetUser.role === "admin" &&
            body.role === "user"
        ) {
            const adminCount = await User.countDocuments({
                role: "admin",
            });

            if (adminCount <= 1) {
                throw new ApiError(
                    "امکان لغو دسترسی آخرین مدیر وجود ندارد.",
                    {
                        status: 409,
                        code: "LAST_ADMIN",
                    }
                );
            }
        }

        targetUser.role = body.role;
        await targetUser.save();

        return Response.json({
            success: true,
            message:
                body.role === "admin"
                    ? "دسترسی مدیریت با موفقیت فعال شد."
                    : "دسترسی مدیریت لغو شد.",

            data: {
                user: {
                    id: targetUser._id.toString(),
                    role: targetUser.role,
                },
            },
        });
    } catch (error) {
        return apiErrorResponse(error);
    }
}