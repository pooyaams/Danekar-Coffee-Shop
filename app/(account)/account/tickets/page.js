"use client";

import { useState } from "react";
import { Plus, ArrowRight, Send, LifeBuoy } from "lucide-react";

// ================= داده‌ی نمونه (در پروژه‌ی واقعی از سرور بگیر) =================
const STATUS = {
  open: { label: "باز", className: "bg-gold-soft-light text-on-gold-soft" },
  answered: { label: "پاسخ داده شد", className: "bg-green text-white" },
  closed: { label: "بسته‌شده", className: "bg-bg-soft text-text-soft border border-border" },
};

const DEPARTMENTS = ["پیگیری سفارش", "مشکل پرداخت", "سوال درباره‌ی محصول", "مرجوعی کالا", "سایر"];

const INITIAL_TICKETS = [
  {
    id: 2041,
    subject: "تاخیر در ارسال سفارش",
    department: "پیگیری سفارش",
    status: "answered",
    updatedAt: "۱۴۰۵/۰۸/۱۷",
    messages: [
      { from: "user", text: "سلام، سفارش من سه روز است ثبت شده ولی هنوز وضعیتش «در حال پردازش» است. لطفاً بررسی کنید.", time: "۱۴۰۵/۰۸/۱۶" },
      { from: "support", text: "سلام و وقت بخیر. سفارش شما امروز برشته و بسته‌بندی شد و تا فردا به پست تحویل داده می‌شود. کد رهگیری پستی برایتان پیامک خواهد شد.", time: "۱۴۰۵/۰۸/۱۷" },
    ],
  },
  {
    id: 1988,
    subject: "مشکل در پرداخت",
    department: "مشکل پرداخت",
    status: "open",
    updatedAt: "۱۴۰۵/۰۸/۱۴",
    messages: [
      { from: "user", text: "مبلغ از حسابم کسر شد ولی صفحه‌ی خطا نشان داد. سفارشی هم در پنل نمی‌بینم.", time: "۱۴۰۵/۰۸/۱۴" },
    ],
  },
  {
    id: 1850,
    subject: "سوال درباره‌ی آسیاب قهوه",
    department: "سوال درباره‌ی محصول",
    status: "closed",
    updatedAt: "۱۴۰۵/۰۷/۲۲",
    messages: [
      { from: "user", text: "برای موکاپات کدام درجه‌ی آسیاب مناسب‌تر است؟", time: "۱۴۰۵/۰۷/۲۱" },
      { from: "support", text: "برای موکاپات آسیاب متوسط‌ریز پیشنهاد می‌شود؛ کمی درشت‌تر از اسپرسو. قهوه را در سبد فشرده نکنید.", time: "۱۴۰۵/۰۷/۲۲" },
    ],
  },
];

const EMPTY_FORM = { subject: "", department: DEPARTMENTS[0], message: "" };

function toFa(value) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

// ================= تیکت‌ها =================
export default function TicketsPage() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  // mode: "list" | "new" | "detail"
  const [view, setView] = useState({ mode: "list", id: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [reply, setReply] = useState("");

  const current = tickets.find((ticket) => ticket.id === view.id);

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function createTicket() {
    if (form.subject.trim().length < 3 || form.message.trim().length < 5) {
      setFormError("موضوع و متن پیام را کامل بنویسید.");
      return;
    }
    const id = tickets.reduce((max, t) => Math.max(max, t.id), 2000) + 1;
    const ticket = {
      id,
      subject: form.subject.trim(),
      department: form.department,
      status: "open",
      updatedAt: "همین الان",
      messages: [{ from: "user", text: form.message.trim(), time: "همین الان" }],
    };
    setTickets((prev) => [ticket, ...prev]);
    setForm(EMPTY_FORM);
    setFormError("");
    setView({ mode: "detail", id });
  }

  function sendReply() {
    const text = reply.trim();
    if (!text) return;
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === view.id
          ? {
              ...ticket,
              status: "open",
              updatedAt: "همین الان",
              messages: [...ticket.messages, { from: "user", text, time: "همین الان" }],
            }
          : ticket
      )
    );
    setReply("");
  }

  function closeTicket() {
    setTickets((prev) =>
      prev.map((ticket) => (ticket.id === view.id ? { ...ticket, status: "closed" } : ticket))
    );
  }

  // ---------- فرم تیکت جدید ----------
  if (view.mode === "new") {
    return (
      <div>
        <button
          onClick={() => setView({ mode: "list", id: null })}
          className="flex items-center gap-1.5 text-xs font-semibold text-text-soft hover:text-text mb-4"
        >
          <ArrowRight size={14} />
          بازگشت به تیکت‌ها
        </button>

        <h1 className="text-xl md:text-2xl font-extrabold text-text">ارسال تیکت جدید</h1>

        <div className="rounded-2xl p-5 md:p-6 bg-surface border border-border mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-text-soft block mb-2">موضوع</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => updateForm("subject", e.target.value)}
              placeholder="مثلاً: تاخیر در ارسال سفارش"
              className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-text-soft block mb-2">بخش مربوطه</label>
            <select
              value={form.department}
              onChange={(e) => updateForm("department", e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text"
            >
              {DEPARTMENTS.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-text-soft block mb-2">پیام</label>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => updateForm("message", e.target.value)}
              placeholder="مشکل یا سوال خود را با جزئیات بنویسید..."
              className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
            />
          </div>

          {formError && (
            <p role="alert" className="rounded-xl px-4 py-3 text-xs bg-rust text-white">{formError}</p>
          )}

          <button
            onClick={createTicket}
            className="px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 bg-gold text-on-gold"
          >
            <Send size={15} />
            ارسال تیکت
          </button>
        </div>
      </div>
    );
  }

  // ---------- جزئیات و گفتگوی یک تیکت ----------
  if (view.mode === "detail" && current) {
    const isClosed = current.status === "closed";
    return (
      <div>
        <button
          onClick={() => setView({ mode: "list", id: null })}
          className="flex items-center gap-1.5 text-xs font-semibold text-text-soft hover:text-text mb-4"
        >
          <ArrowRight size={14} />
          بازگشت به تیکت‌ها
        </button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg md:text-xl font-extrabold text-text">{current.subject}</h1>
            <p className="text-xs text-text-soft mt-1">
              تیکت شماره {toFa(current.id)} · {current.department}
            </p>
          </div>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS[current.status].className}`}>
            {STATUS[current.status].label}
          </span>
        </div>

        {/* پیام‌ها */}
        <div className="flex flex-col gap-3 mt-6">
          {current.messages.map((message, i) => (
            <div
              key={i}
              className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                message.from === "user"
                  ? "self-start bg-gold-soft-light text-on-gold-soft"
                  : "self-end bg-surface border border-border text-text"
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1.5">
                <span className="text-[11px] font-bold">
                  {message.from === "user" ? "شما" : "پشتیبانی دانه‌کار"}
                </span>
                <span className="text-[10px] opacity-70">{message.time}</span>
              </div>
              <p className="text-sm leading-7">{message.text}</p>
            </div>
          ))}
        </div>

        {/* پاسخ یا پیام بسته‌بودن */}
        {isClosed ? (
          <p className="text-center text-xs text-text-soft rounded-2xl border border-dashed border-border bg-bg-soft py-4 mt-6">
            این تیکت بسته شده است. برای موضوع جدید، تیکت تازه‌ای ارسال کنید.
          </p>
        ) : (
          <div className="rounded-2xl p-4 bg-surface border border-border mt-6">
            <textarea
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="پاسخ خود را بنویسید..."
              className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
            />
            <div className="flex items-center justify-between mt-3">
              <button
                onClick={sendReply}
                className="px-5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 bg-gold text-on-gold"
              >
                <Send size={13} />
                ارسال پاسخ
              </button>
              <button onClick={closeTicket} className="text-xs font-semibold text-text-soft hover:text-text">
                بستن تیکت
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- فهرست تیکت‌ها ----------
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-text">تیکت‌های پشتیبانی</h1>
          <p className="text-sm text-text-soft mt-1">پیگیری درخواست‌ها و گفتگو با پشتیبانی</p>
        </div>
        <button
          onClick={() => setView({ mode: "new", id: null })}
          className="px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 bg-gold text-on-gold"
        >
          <Plus size={15} />
          تیکت جدید
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14 mt-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
            <LifeBuoy size={20} className="text-on-gold-soft" />
          </div>
          <h2 className="font-bold text-sm text-text">هنوز تیکتی ارسال نکرده‌اید</h2>
          <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
            اگر درباره‌ی سفارش یا محصولی سوال دارید، یک تیکت جدید بسازید.
          </p>
        </div>
      ) : (
        <div className="space-y-3 mt-6">
          {tickets.map((ticket) => (
            <button
              key={ticket.id}
              onClick={() => setView({ mode: "detail", id: ticket.id })}
              className="w-full text-right rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-sm text-text">{ticket.subject}</span>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS[ticket.status].className}`}>
                  {STATUS[ticket.status].label}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-soft mt-2">
                <span>تیکت شماره {toFa(ticket.id)}</span>
                <span>{ticket.department}</span>
                <span>آخرین بروزرسانی: {ticket.updatedAt}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
