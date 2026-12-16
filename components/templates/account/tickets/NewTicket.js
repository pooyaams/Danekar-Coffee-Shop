"use client";

import { ArrowRight, Send } from "lucide-react";

export default function NewTickets({form, updateForm, formError, createTicket, setView, DEPARTMENTS, isCreating}) {
    return (
        <div>
            <button
                onClick={() => setView({ mode: "list", id: null })}
                className="flex items-center gap-1.5 text-xs font-semibold text-text-soft hover:text-text mb-4"
            >
                <ArrowRight size={14} />
                بازگشت به تیکت‌ها
            </button>

            <h1 className="text-xl md:text-2xl font-extrabold text-text">
                ارسال تیکت جدید
            </h1>

            <div className="rounded-2xl p-5 md:p-6 bg-surface border border-border mt-5 space-y-4">
                <div>
                    <label className="text-xs font-bold text-text-soft block mb-2">
                        موضوع
                    </label>

                    <input
                        type="text"
                        value={form.subject}
                        onChange={(e) => updateForm("subject", e.target.value)}
                        placeholder="مثلاً: تاخیر در ارسال سفارش"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-text-soft block mb-2">
                        بخش مربوطه
                    </label>

                    <select
                        value={form.department}
                        onChange={(e) => updateForm("department", e.target.value)}
                        className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text"
                    >
                        {DEPARTMENTS.map((department) => (
                            <option key={department} value={department}>
                                {department}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="text-xs font-bold text-text-soft block mb-2">
                        پیام
                    </label>

                    <textarea
                        rows={5}
                        value={form.message}
                        onChange={(e) => updateForm("message", e.target.value)}
                        placeholder="مشکل یا سوال خود را با جزئیات بنویسید..."
                        className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                    />
                </div>

                {formError && (
                    <p
                        role="alert"
                        className="rounded-xl px-4 py-3 text-xs bg-rust text-white"
                    >
                        {formError}
                    </p>
                )}

                <button
                    onClick={createTicket}
                    disabled={isCreating}
                    className="px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 bg-gold text-on-gold"
                >
                    <Send size={15} />
                    ارسال تیکت
                </button>
            </div>
        </div>
    );
}