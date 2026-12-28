"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Headset,
    LoaderCircle,
    Lock,
    MessageSquare,
    Phone,
    Send,
    Ticket,
    Unlock,
    UserRound,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button, Status } from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";

import { ticketStatus } from "@/lib/constants";

async function getTicket(id) {
    const response = await fetch(`/api/admin/tickets/${id}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت اطلاعات تیکت ناموفق بود.",
        );
    }

    return result.data.ticket;
}

async function sendTicketMessage({ id, message }) {
    const response = await fetch(`/api/admin/tickets/${id}/message`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.error?.message || "ارسال پاسخ ناموفق بود.");
    }

    return result.data;
}

async function updateTicketStatus({ id, status }) {
    const response = await fetch(`/api/admin/tickets/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "تغییر وضعیت تیکت ناموفق بود.",
        );
    }

    return result.data.ticket;
}

function InfoItem({ icon: Icon, label, children }) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-bg text-text-soft">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <p className="text-xs text-text-soft">{label}</p>

                <div className="mt-1 break-words text-sm text-text">
                    {children}
                </div>
            </div>
        </div>
    );
}

function MessageBubble({ message }) {
    const isSupport = message.from === "support";

    return (
        <div
            dir="ltr"
            className={`flex w-full ${
                isSupport ? "justify-end" : "justify-start"
            }`}
        >
            <div
                dir="ltr"
                className={`flex max-w-[85%] items-start gap-3 ${
                    isSupport ? "flex-row-reverse" : "flex-row"
                }`}
            >
                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                        isSupport
                            ? "bg-gold/15 text-gold"
                            : "bg-bg-soft text-text-soft"
                    }`}
                >
                    {isSupport ? (
                        <Headset size={19} />
                    ) : (
                        <UserRound size={19} />
                    )}
                </div>

                <div dir="rtl" className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-text">
                            {isSupport ? "پشتیبانی دانه‌کار" : "مشتری"}
                        </span>

                        <span className="text-xs text-text-soft">
                            {message.date}
                        </span>
                    </div>

                    <div
                        className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 ${
                            isSupport
                                ? "rounded-tr-sm bg-gold/10 text-text"
                                : "rounded-tl-sm bg-bg-soft text-text"
                        }`}
                    >
                        {message.text}
                    </div>
                </div>
            </div>
        </div>
    );
}
export default function TicketConversation({ ticketId }) {
    const queryClient = useQueryClient();

    const [message, setMessage] = useState("");

    const queryKey = ["admin", "ticket", ticketId];

    const {
        data: ticket,
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey,
        queryFn: () => getTicket(ticketId),
        enabled: Boolean(ticketId),
    });

    const messageMutation = useMutation({
        mutationFn: sendTicketMessage,

        onSuccess: async () => {
            setMessage("");

            toast.success("پاسخ با موفقیت ارسال شد.");

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey,
                }),

                queryClient.invalidateQueries({
                    queryKey: ["admin", "tickets"],
                }),
            ]);
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const statusMutation = useMutation({
        mutationFn: updateTicketStatus,

        onSuccess: async (result) => {
            toast.success(
                result.status === "closed"
                    ? "تیکت بسته شد."
                    : "تیکت دوباره باز شد.",
            );

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey,
                }),

                queryClient.invalidateQueries({
                    queryKey: ["admin", "tickets"],
                }),
            ]);
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleSendMessage = (event) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || messageMutation.isPending) {
            return;
        }

        if (ticket?.status === "closed") {
            return;
        }

        messageMutation.mutate({
            id: ticketId,
            message: trimmedMessage,
        });
    };

    const handleStatusChange = () => {
        if (!ticket || statusMutation.isPending) {
            return;
        }

        const newStatus = ticket.status === "closed" ? "open" : "closed";

        statusMutation.mutate({
            id: ticketId,
            status: newStatus,
        });
    };

    if (isPending) {
        return <RequestState type="loading" />;
    }

    if (isError) {
        return (
            <RequestState
                type="error"
                message={error.message}
                onRetry={refetch}
            />
        );
    }

    if (!ticket) {
        return <RequestState type="error" message="تیکت موردنظر پیدا نشد." />;
    }

    const isClosed = ticket.status === "closed";

    return (
        <div className="space-y-5">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-bold text-gold">
                            #{ticket.ticketNumber}
                        </span>

                        <Status value={ticket.status} map={ticketStatus} />
                    </div>

                    <h2 className="text-lg font-semibold text-text">
                        {ticket.subject}
                    </h2>

                    <p className="text-xs text-text-soft">
                        {ticket.department}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin-panel/tickets"
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text transition-colors hover:bg-bg-soft"
                    >
                        <ArrowRight size={16} />
                        بازگشت به تیکت‌ها
                    </Link>

                    <Button
                        variant={isClosed ? "primary" : "danger"}
                        onClick={handleStatusChange}
                        disabled={statusMutation.isPending}
                    >
                        {statusMutation.isPending ? (
                            <LoaderCircle size={16} className="animate-spin" />
                        ) : isClosed ? (
                            <Unlock size={16} />
                        ) : (
                            <Lock size={16} />
                        )}

                        {isClosed ? "بازکردن تیکت" : "بستن تیکت"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2 xl:grid-cols-4">
                <InfoItem icon={UserRound} label="نام مشتری">
                    {ticket.customer.name}
                </InfoItem>

                <InfoItem icon={Phone} label="شماره تماس">
                    {ticket.customer.phone ? (
                        <span dir="ltr">{ticket.customer.phone}</span>
                    ) : (
                        "ثبت نشده"
                    )}
                </InfoItem>

                <InfoItem icon={CalendarDays} label="تاریخ ثبت">
                    {ticket.createdDate}
                </InfoItem>

                <InfoItem icon={Clock3} label="آخرین فعالیت">
                    {ticket.updatedDate}
                </InfoItem>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <div className="flex items-center gap-2">
                        <MessageSquare size={18} className="text-gold" />

                        <h3 className="font-semibold text-text">گفت‌وگو</h3>
                    </div>

                    <span className="text-xs text-text-soft">
                        {ticket.messages.length.toLocaleString("fa-IR")}
                        {" پیام"}
                    </span>
                </div>

                <div className="space-y-7 p-5">
                    {ticket.messages.map((item) => (
                        <MessageBubble key={item.id} message={item} />
                    ))}
                </div>

                <div className="border-t border-border bg-bg-soft/50 p-5">
                    {isClosed ? (
                        <div className="flex flex-col items-center gap-3 py-4 text-center">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-bg text-text-soft">
                                <Lock size={21} />
                            </div>

                            <p className="text-sm font-medium text-text">
                                این تیکت بسته شده است.
                            </p>

                            <p className="text-xs text-text-soft">
                                برای ارسال پاسخ، ابتدا تیکت را باز کنید.
                            </p>

                            <Button
                                onClick={handleStatusChange}
                                disabled={statusMutation.isPending}
                            >
                                {statusMutation.isPending ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Unlock size={16} />
                                )}
                                بازکردن تیکت
                            </Button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSendMessage}
                            className="space-y-3"
                        >
                            <label
                                htmlFor="ticket-reply"
                                className="block text-sm font-medium text-text"
                            >
                                پاسخ پشتیبانی
                            </label>

                            <textarea
                                id="ticket-reply"
                                value={message}
                                onChange={(event) =>
                                    setMessage(event.target.value)
                                }
                                rows={5}
                                maxLength={5000}
                                placeholder="پاسخ خود را بنویسید..."
                                className="w-full resize-y rounded-xl border border-border bg-surface p-4 text-sm leading-7 text-text outline-none transition-colors placeholder:text-text-soft focus:border-gold"
                                disabled={messageMutation.isPending}
                            />

                            <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
                                <span className="text-xs text-text-soft">
                                    {message.length.toLocaleString("fa-IR")}
                                    {" / ۵۰۰۰ کاراکتر"}
                                </span>

                                <Button
                                    type="submit"
                                    disabled={
                                        !message.trim() ||
                                        messageMutation.isPending
                                    }
                                >
                                    {messageMutation.isPending ? (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Send size={16} />
                                    )}
                                    ارسال پاسخ
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
