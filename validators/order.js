import { z } from "zod";

export const checkoutSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(3, "نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.")
        .max(100, "نام و نام خانوادگی نباید بیشتر از ۱۰۰ کاراکتر باشد."),

    phone: z
        .string()
        .trim()
        .regex(/^09\d{9}$/, "شماره موبایل معتبر نیست."),

    email: z
        .string()
        .trim()
        .email("آدرس ایمیل معتبر نیست.")
        .or(z.literal("")),

    province: z
        .string()
        .min(1, "استان را انتخاب کنید."),

    city: z
        .string()
        .trim()
        .min(2, "نام شهر باید حداقل ۲ کاراکتر باشد.")
        .max(50, "نام شهر بیش از حد طولانی است."),

    address: z
        .string()
        .trim()
        .min(10, "آدرس باید حداقل ۱۰ کاراکتر باشد.")
        .max(500, "آدرس بیش از حد طولانی است."),

    plaque: z
        .string()
        .trim()
        .max(10, "شماره پلاک معتبر نیست."),

    unit: z
        .string()
        .trim()
        .max(10, "شماره واحد معتبر نیست."),

    postalCode: z
        .string()
        .trim()
        .regex(/^\d{10}$/, "کد پستی باید دقیقاً ۱۰ رقم باشد."),

    note: z
        .string()
        .trim()
        .max(500, "توضیحات سفارش نباید بیشتر از ۵۰۰ کاراکتر باشد."),
});