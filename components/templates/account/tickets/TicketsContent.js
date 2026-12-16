"use client";

import {useState} from "react";
import NewTicket from "./NewTicket";
import AllTickets from "./AllTickets";
import TicketDetails from "./TicketDetails";
import {TICKETS_DEPARTMENTS, TICKETS_STATUS, TICKETS_EMPTY_FORM} from "@/lib/constants";
import {toast} from "sonner";
import {useInfiniteQuery} from "@tanstack/react-query";
import {fetchUsersTickets, fetchTicket} from "@/lib/fetchUsersTickets";
import {useQuery} from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";

function toFa(value) {
    return String(value).replace(
        /\d/g,
        (d) => "۰۱۲۳۴۵۶۷۸۹"[d]
    );
}

export default function TicketsContent() {

    const [view, setView] = useState({
        mode: "list",
        id: null,
    });

    const [form, setForm] = useState(TICKETS_EMPTY_FORM);
    const [formError, setFormError] = useState("");
    const [reply, setReply] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        error,
        refetch,
    } = useInfiniteQuery({
        queryKey: ["tickets"],
        queryFn: fetchUsersTickets,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.hasNextPage
                ? lastPage.currentPage + 1
                : undefined,
    });

    const tickets = data?.pages.flatMap((page) => page.tickets) || [];

    const {
        data: current,
        isLoading: isTicketLoading,
        error: ticketError,
        refetch: refetchTicket,
    } = useQuery({
        queryKey: ["ticket", view.id],
        queryFn: () => fetchTicket(view.id),
        enabled: view.mode === "detail" && Boolean(view.id),
    });

    // بروزرسانی فرم
    function updateForm(field, value) {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    }

    // ایجاد تیکت جدید
    async function createTicket() {
        if (
            form.subject.trim().length < 3 ||
            form.message.trim().length < 5
        ) {
            setFormError("موضوع و متن پیام را کامل بنویسید.");
            return;
        }

        setIsCreating(true);

        const res = await fetch("/api/ticket", {
            method: "POST",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                subject: form.subject,
                message: form.message,
                department: form.department
            })
        });

        const data = await res.json();

        if (!res.ok) {
            return setFormError(data.message);
        }

        setForm(TICKETS_EMPTY_FORM);
        setFormError("");
        toast.success(data.message);
        await refetch();

        setView({
            mode: "detail",
            id: data.id,
        });

        setIsCreating(false);
    }

    // ارسال پاسخ
    async function sendReply() {
        const text = reply.trim();

        console.log(reply)

        if (!text) return;

        const res = await fetch(`/api/ticket/${view.id}/message`, {
            method: "POST",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({message: text})
        });

        const data = await res.json();

        if (res.ok) {
            setReply("");
            await refetchTicket();
            return toast.success(data.message);
        }

        if (res.status === 409) {
            await refetchTicket();
            await refetch()
        }

        toast.error(data.message);
    }

    if (view.mode === "new") {
        return (
            <NewTicket
                form={form}
                updateForm={updateForm}
                formError={formError}
                createTicket={createTicket}
                setView={setView}
                DEPARTMENTS={TICKETS_DEPARTMENTS}
                isCreating={isCreating}
            />
        );
    }

    if (view.mode === "detail") {
        if (isTicketLoading) {
            return (
                <div className="flex min-h-72 flex-col items-center justify-center gap-4">
                    <div className="size-10 animate-spin rounded-full border-4 border-border border-t-primary" />

                    <p className="text-sm text-text-secondary">
                        در حال دریافت اطلاعات تیکت...
                    </p>
                </div>
            );
        }

        if (ticketError) {
            return (
                <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                        <AlertCircle size={24} />
                    </div>

                    <p className="font-medium">
                        دریافت تیکت ناموفق بود
                    </p>

                    <p className="text-sm text-text-secondary">
                        {ticketError.message}
                    </p>

                    <button
                        onClick={() => refetchTicket()}
                        className="mt-2 rounded-xl bg-primary px-5 py-2 text-sm text-white transition hover:opacity-90"
                    >
                        تلاش مجدد
                    </button>
                </div>
            );
        }

        if (current) {
            return (
                <TicketDetails
                    current={current}
                    setView={setView}
                    reply={reply}
                    toFa={toFa}
                    setReply={setReply}
                    sendReply={sendReply}
                />
            );
        }

        return null;
    }

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="animate-pulse rounded-2xl border border-border bg-bg-secondary p-5"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-1 items-center gap-3">
                                <div className="size-11 shrink-0 rounded-xl bg-border/60" />

                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-2/5 rounded bg-border/60" />
                                    <div className="h-3 w-1/4 rounded bg-border/60" />
                                </div>
                            </div>

                            <div className="h-6 w-20 rounded-full bg-border/60" />
                        </div>

                        <div className="mt-5 space-y-2">
                            <div className="h-3 w-full rounded bg-border/60" />
                            <div className="h-3 w-3/5 rounded bg-border/60" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border bg-bg-secondary px-6 py-10 text-center">
                <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                    <AlertCircle size={30} />
                </div>

                <h3 className="text-base font-semibold">
                    دریافت تیکت‌ها ناموفق بود
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
                    {error?.message || "در دریافت اطلاعات مشکلی پیش آمد."}
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-6 flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                >
                    <RefreshCw size={16} />
                    تلاش مجدد
                </button>
            </div>
        );
    }

    return (
        <AllTickets
            tickets={tickets}
            setView={setView}
            STATUS={TICKETS_STATUS}
            fetchNextPage={fetchNextPage}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            toFa={toFa}
        />
    );
}