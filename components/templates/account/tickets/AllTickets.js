"use client";

import {Plus, LifeBuoy} from "lucide-react";

export default function AllTickets({tickets, setView, STATUS, hasNextPage, fetchNextPage, isFetchingNextPage, toFa}) {
    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl md:text-2xl font-extrabold text-text">
                        تیکت‌های پشتیبانی
                    </h1>

                    <p className="text-sm text-text-soft mt-1">
                        پیگیری درخواست‌ها و گفتگو با پشتیبانی
                    </p>
                </div>

                <button
                    onClick={() => setView({mode: "new", id: null})}
                    className="px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 bg-gold text-on-gold"
                >
                    <Plus size={15}/>
                    تیکت جدید
                </button>
            </div>

            {tickets.length === 0 ? (
                <div
                    className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14 mt-6">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                        <LifeBuoy
                            size={20}
                            className="text-on-gold-soft"
                        />
                    </div>

                    <h2 className="font-bold text-sm text-text">
                        هنوز تیکتی ارسال نکرده‌اید
                    </h2>

                    <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
                        اگر درباره‌ی سفارش یا محصولی سوال دارید، یک تیکت جدید بسازید.
                    </p>
                </div>
            ) : (
                <div className="space-y-3 mt-6">
                    {tickets.map((ticket) => (
                        <button
                            key={ticket._id}
                            onClick={() =>
                                setView({mode: "detail", id: ticket._id})
                            }
                            className="w-full text-right rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-text">
                                    {ticket.subject}
                                </span>

                                <span
                                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS[ticket.status].className}`}
                                >
                                    {STATUS[ticket.status].label}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-soft mt-2">
                                <span>
                                    تیکت شماره {toFa(ticket.ticketNumber)}
                                </span>

                                <span>-</span>

                                <span>{ticket.department}</span>

                                <span>-</span>

                                <span>
                                    آخرین بروزرسانی: {(new Date(ticket.updatedAt).toLocaleDateString("fa-IR"))}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {hasNextPage && (
                <button
                    type="button"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-bg-secondary px-4 py-3 text-sm font-medium text-text transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isFetchingNextPage ? (
                        <>
                            <LoaderCircle size={18} className="animate-spin"/>
                            در حال دریافت تیکت‌ها...
                        </>
                    ) : (
                        "نمایش تیکت‌های بیشتر"
                    )}
                </button>
            )}
        </div>
    );
}