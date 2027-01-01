
import { randomUUID } from "crypto";

import { ApiError, apiErrorResponse } from "@/lib/api-error";
import { uploadFile } from "@/lib/storage";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file || typeof file.arrayBuffer !== "function") {
            throw new ApiError("فایلی ارسال نشده است.", {
                status: 400,
                code: "FILE_REQUIRED",
            });
        }

        if (!ALLOWED_TYPES.includes(file.type)) {
            throw new ApiError("فرمت تصویر پشتیبانی نمی‌شود.", {
                status: 400,
                code: "INVALID_FILE_TYPE",
            });
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new ApiError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.", {
                status: 400,
                code: "FILE_TOO_LARGE",
            });
        }

        const extension = file.type.split("/")[1];
        const key = `uploads/${randomUUID()}.${extension}`;

        const url = await uploadFile(file, key);

        return Response.json({
            success: true,
            data: {
                url,
                key,
            },
        });
    } catch (error) {
        console.error("[IMAGE_UPLOAD_ERROR]", error);

        return apiErrorResponse(error);
    }
}
