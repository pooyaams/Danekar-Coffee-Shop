"use client";

import { useFormContext } from "react-hook-form";
import Field from "@/components/templates/checkout/Field";
import { toToman } from "@/lib/utils";
import {SHIPPING_FEE, PROVINCES} from "@/lib/constants";

const inputClass = (hasError) =>
    `w-full rounded-xl border ${
        hasError
            ? "border-red-500 focus:border-red-500"
            : "border-border focus:border-gold"
    } bg-bg px-4 py-3 text-sm text-text outline-none transition placeholder:text-text-soft`;

function CheckoutForm() {
    const {
        register,
        formState: { errors },
    } = useFormContext();

    return (
        <div className="space-y-6 min-w-0">
            {/* اطلاعات خریدار */}
            <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
                <h2 className="font-bold text-sm md:text-base text-text">
                    اطلاعات خریدار
                </h2>

                <p className="text-xs text-text-soft mt-1 leading-6">
                    اطلاعاتی که قبلاً ثبت کرده‌اید خودکار پر شده است.
                    بقیه را تکمیل کنید.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 mt-5">
                    <Field
                        label="نام و نام خانوادگی"
                        required
                        error={errors.fullName?.message}
                    >
                        <input
                            type="text"
                            {...register("fullName")}
                            placeholder="مثلاً پویا یوسفی"
                            className={inputClass(!!errors.fullName)}
                        />
                    </Field>

                    <Field
                        label="شماره موبایل"
                        required
                        error={errors.phone?.message}
                    >
                        <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={11}
                            dir="ltr"
                            {...register("phone")}
                            placeholder="09123456789"
                            className={`${inputClass(!!errors.phone)} text-left`}
                        />
                    </Field>

                    <div className="sm:col-span-2">
                        <Field
                            label="ایمیل (اختیاری)"
                            error={errors.email?.message}
                        >
                            <input
                                type="email"
                                dir="ltr"
                                {...register("email")}
                                placeholder="you@example.com"
                                className={`${inputClass(!!errors.email)} text-left`}
                            />
                        </Field>
                    </div>
                </div>
            </section>

            {/* آدرس تحویل */}
            <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
                <h2 className="font-bold text-sm md:text-base text-text">
                    آدرس تحویل
                </h2>

                <div className="grid sm:grid-cols-2 gap-4 mt-4">
                    <Field
                        label="استان"
                        required
                        error={errors.province?.message}
                    >
                        <select
                            {...register("province")}
                            className={inputClass(!!errors.province)}
                        >
                            <option value="">انتخاب استان</option>

                            {PROVINCES.map((province) => (
                                <option key={province} value={province}>
                                    {province}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field
                        label="شهر"
                        required
                        error={errors.city?.message}
                    >
                        <input
                            type="text"
                            {...register("city")}
                            placeholder="نام شهر"
                            className={inputClass(!!errors.city)}
                        />
                    </Field>

                    <div className="sm:col-span-2">
                        <Field
                            label="آدرس کامل"
                            required
                            error={errors.address?.message}
                        >
                            <textarea
                                rows={3}
                                {...register("address")}
                                placeholder="خیابان، کوچه و نشانی دقیق"
                                className={inputClass(!!errors.address)}
                            />
                        </Field>
                    </div>

                    <Field
                        label="پلاک"
                        error={errors.plaque?.message}
                    >
                        <input
                            type="text"
                            {...register("plaque")}
                            className={inputClass(!!errors.plaque)}
                        />
                    </Field>

                    <Field
                        label="واحد"
                        error={errors.unit?.message}
                    >
                        <input
                            type="text"
                            {...register("unit")}
                            className={inputClass(!!errors.unit)}
                        />
                    </Field>

                    <div className="sm:col-span-2">
                        <Field
                            label="کد پستی"
                            required
                            error={errors.postalCode?.message}
                        >
                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={10}
                                dir="ltr"
                                {...register("postalCode")}
                                placeholder="۱۰ رقم، بدون خط تیره"
                                className={`${inputClass(!!errors.postalCode)} text-left`}
                            />
                        </Field>
                    </div>
                </div>
            </section>

            {/* روش ارسال */}
            <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
                <h2 className="font-bold text-sm md:text-base text-text">
                    روش ارسال
                </h2>

                <div className="space-y-3 mt-4">
                    <label className="flex items-center gap-3 rounded-xl p-4 cursor-pointer border border-border">
                        <input
                            type="radio"
                            name="shipping"
                            checked
                            readOnly
                            className="w-4 h-4 accent-gold"
                        />

                        <div className="flex-1">
                            <div className="text-sm font-bold text-text">
                                ارسال پستی
                            </div>

                            <div className="text-xs text-text-soft mt-0.5">
                                تحویل ۱ تا ۳ روز کاری به سراسر کشور
                            </div>
                        </div>

                        <span className="text-sm font-bold text-text">
                            {toToman(SHIPPING_FEE)}
                        </span>
                    </label>
                </div>
            </section>

            {/* توضیحات سفارش */}
            <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
                <h2 className="font-bold text-sm md:text-base text-text">
                    توضیحات سفارش (اختیاری)
                </h2>

                <textarea
                    rows={3}
                    {...register("note")}
                    placeholder="مثلاً: لطفاً قبل از ارسال تماس بگیرید."
                    className={`${inputClass(!!errors.note)} mt-4`}
                />

                {errors.note?.message && (
                    <p className="text-xs text-red-500 mt-2">
                        {errors.note.message}
                    </p>
                )}
            </section>
        </div>
    );
}

export default CheckoutForm;
