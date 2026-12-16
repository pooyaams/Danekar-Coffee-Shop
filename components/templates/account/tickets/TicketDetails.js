"use client";

import { ArrowRight, Send } from "lucide-react";
import { TICKETS_STATUS } from "@/lib/constants";

export default function TicketDetails({current, setView, toFa, reply, setReply, sendReply}) {
    const isClosed = current.status === "closed";

    return (
        <div>
            <button
                onClick={() => setView({ mode: "list", id: null })}
                className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-text-soft hover:text-text"
            >
                <ArrowRight size={14} />
                بازگشت به تیکت‌ها
            </button>

            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-lg font-extrabold text-text md:text-xl">
                        {current.subject}
                    </h1>

                    <p className="mt-1 text-xs text-text-soft">
                        تیکت شماره {toFa(current.ticketNumber)} · {current.department}
                    </p>
                </div>

                <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${TICKETS_STATUS[current.status].className}`}
                >
                    {TICKETS_STATUS[current.status].label}
                </span>
            </div>

            {/* پیام‌ها */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex items-center justify-between border-b border-border px-4 py-4">
                    <h3 className="text-sm font-bold text-text">
                        گفت‌وگوی تیکت
                    </h3>

                    <span className="text-xs text-text-soft">
                        {toFa(current.messages.length)} پیام
                    </span>
                </div>

                <div className="flex max-h-[500px] min-h-64 flex-col gap-5 overflow-y-auto p-4 sm:p-6">
                    {current.messages.map((message, i) => (
                        <div
                            key={message._id || i}
                            className={`flex ${
                                message.from === "user"
                                    ? "justify-start"
                                    : "justify-end"
                            }`}
                        >
                            <div
                                className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                                    message.from === "user"
                                        ? "rounded-tr-sm bg-gold-soft-light text-on-gold-soft"
                                        : "rounded-tl-sm border border-border bg-bg-soft text-text"
                                }`}
                            >
                                <div className="mb-1.5 flex items-center justify-between gap-4">
                                    <span className="text-[11px] font-bold">
                                        {message.from === "user"
                                            ? "شما"
                                            : "پشتیبانی دانه‌کار"}
                                    </span>

                                    <span className="text-[10px] opacity-70">
                                        {new Date(message.createdAt).toLocaleString(
                                            "fa-IR",
                                            {
                                                dateStyle: "short",
                                                timeStyle: "short"
                                            }
                                        )}
                                    </span>
                                </div>

                                <p className="whitespace-pre-wrap break-words text-sm leading-7">
                                    {message.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* پاسخ یا پیام بسته‌بودن */}
            {isClosed ? (
                <p className="mt-6 rounded-2xl border border-dashed border-border bg-bg-soft py-4 text-center text-xs text-text-soft">
                    این تیکت بسته شده است. برای موضوع جدید، تیکت تازه‌ای ارسال کنید.
                </p>
            ) : (
                <div className="mt-6 rounded-2xl border border-border bg-surface p-4">
                    <textarea
                        rows={3}
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder="پاسخ خود را بنویسید..."
                        className="w-full rounded-xl border border-border bg-bg-soft px-4 py-3 text-sm text-text outline-none placeholder:text-text-soft"
                    />

                    <div className="mt-3 flex items-center justify-between">
                        <button
                            onClick={sendReply}
                            className="flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-xs font-bold text-on-gold"
                        >
                            <Send size={13} />
                            ارسال پاسخ
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
