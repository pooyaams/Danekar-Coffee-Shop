"use client";

import { useState } from "react";
import { Phone, Mail, Eye, EyeOff, CircleCheck } from "lucide-react";

// ================= داده‌ی نمونه =================
// چهار حالت ممکن برای کاربر. در پروژه‌ی واقعی، این اطلاعات از سرور می‌آید.
const PRESETS = {
  email: {
    label: "ثبت‌نام با ایمیل",
    user: { fullName: "پویا یوسفی", phone: "", email: "pooya@example.com", hasPassword: true },
  },
  phone: {
    label: "ثبت‌نام با موبایل",
    user: { fullName: "پویا یوسفی", phone: "09123456789", email: "", hasPassword: false },
  },
  both: {
    label: "هر دو ثبت شده (با رمز عبور)",
    user: { fullName: "پویا یوسفی", phone: "09123456789", email: "pooya@example.com", hasPassword: true },
  },
  bothNoPassword: {
    label: "هر دو ثبت شده (بدون رمز عبور)",
    user: { fullName: "پویا یوسفی", phone: "09123456789", email: "pooya@example.com", hasPassword: false },
  },
};

const INPUT_CLASS =
  "w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft";

// تبدیل ارقام فارسی و عربی به انگلیسی، برای اعتبارسنجی
function normalizeDigits(value) {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

// پیام موفقیت یا خطا
function Feedback({ message }) {
  if (!message) return null;
  return message.ok ? (
    <p role="status" className="flex items-start gap-2 rounded-xl px-4 py-3 mt-3 text-xs leading-6 bg-gold-soft-light text-on-gold-soft">
      <CircleCheck size={15} className="shrink-0 mt-1" />
      {message.text}
    </p>
  ) : (
    <p role="alert" className="rounded-xl px-4 py-3 mt-3 text-xs leading-6 bg-rust text-white">
      {message.text}
    </p>
  );
}

// یک ردیف از راه‌های ورود
function ContactRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-bg-soft">
          <Icon size={16} className="text-text-soft" />
        </div>
        <div className="min-w-0">
          <div className="text-xs text-text-soft">{label}</div>
          {value ? (
            <div dir="ltr" className="text-sm font-bold truncate text-text text-right">{value}</div>
          ) : (
            <div className="text-sm text-text-soft">ثبت نشده</div>
          )}
        </div>
      </div>
      {value && (
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 bg-gold-soft-light text-on-gold-soft">
          تایید‌شده
        </span>
      )}
    </div>
  );
}

// ================= بخش‌های صفحه‌ی اطلاعات حساب =================
function ProfileSections({ initialUser }) {
  const [user, setUser] = useState(initialUser);

  // نام
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [nameMsg, setNameMsg] = useState(null);

  // افزودن شماره موبایل (دو مرحله: شماره، کد تایید)
  const [phoneStep, setPhoneStep] = useState(1);
  const [phoneInput, setPhoneInput] = useState("");
  const [code, setCode] = useState("");
  const [phoneMsg, setPhoneMsg] = useState(null);

  // افزودن ایمیل
  const [emailInput, setEmailInput] = useState("");
  const [emailPending, setEmailPending] = useState(false);
  const [emailMsg, setEmailMsg] = useState(null);

  // رمز عبور
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  function saveName() {
    if (fullName.trim().length < 3) {
      setNameMsg({ ok: false, text: "نام و نام خانوادگی را کامل وارد کنید." });
      return;
    }
    // درخواست ذخیره‌ی نام را اینجا بزن
    setUser((prev) => ({ ...prev, fullName: fullName.trim() }));
    setNameMsg({ ok: true, text: "نام شما با موفقیت ذخیره شد." });
  }

  function sendPhoneCode() {
    if (!/^09\d{9}$/.test(normalizeDigits(phoneInput.trim()))) {
      setPhoneMsg({ ok: false, text: "شماره موبایل معتبر نیست. شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد." });
      return;
    }
    // ارسال کد تایید به شماره را اینجا بزن
    setPhoneMsg(null);
    setCode("");
    setPhoneStep(2);
  }

  function verifyPhone() {
    if (normalizeDigits(code.trim()).length !== 4) {
      setPhoneMsg({ ok: false, text: "کد تایید چهار رقم است." });
      return;
    }
    // بررسی کد در سرور را اینجا بزن
    setUser((prev) => ({ ...prev, phone: normalizeDigits(phoneInput.trim()) }));
    setPhoneMsg({ ok: true, text: "شماره موبایل با موفقیت به حساب شما اضافه شد." });
  }

  function submitEmail() {
    if (!/^\S+@\S+\.\S+$/.test(emailInput.trim())) {
      setEmailMsg({ ok: false, text: "ایمیل واردشده معتبر نیست." });
      return;
    }
    // ارسال لینک تایید به ایمیل را اینجا بزن
    setEmailPending(true);
    setEmailMsg({
      ok: true,
      text: "لینک تایید به ایمیل شما ارسال شد. بعد از تایید، ایمیل به حساب شما اضافه می‌شود.",
    });
  }

  function submitPassword() {
    if (user.hasPassword && !currentPassword) {
      setPasswordMsg({ ok: false, text: "رمز عبور فعلی را وارد کنید." });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ ok: false, text: "رمز عبور جدید باید حداقل ۸ کاراکتر باشد." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ ok: false, text: "رمز عبور جدید و تکرار آن یکسان نیستند." });
      return;
    }
    // درخواست تغییر یا تعیین رمز عبور را اینجا بزن
    setPasswordMsg({
      ok: true,
      text: user.hasPassword ? "رمز عبور با موفقیت تغییر کرد." : "رمز عبور با موفقیت تعیین شد.",
    });
    setUser((prev) => ({ ...prev, hasPassword: true }));
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  const hasPhone = Boolean(user.phone);
  const hasEmail = Boolean(user.email);

  return (
    <div className="space-y-6 max-w-2xl">
      {/* ===== نام و نام خانوادگی ===== */}
      <div className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
        <h2 className="font-bold text-sm md:text-base text-text">اطلاعات شخصی</h2>
        <label className="text-xs font-bold text-text-soft block mt-4 mb-2">نام و نام خانوادگی</label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            setNameMsg(null);
          }}
          className={INPUT_CLASS}
        />
        <Feedback message={nameMsg} />
        <button onClick={saveName} className="mt-4 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold">
          ذخیره‌ی تغییرات
        </button>
      </div>

      {/* ===== راه‌های ورود ===== */}
      <div className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
        <h2 className="font-bold text-sm md:text-base text-text">راه‌های ورود</h2>
        <p className="text-xs text-text-soft mt-1 leading-6">
          با هر کدام از این راه‌ها می‌توانید وارد حساب خود شوید.
        </p>

        <div className="divide-y divide-border mt-4">
          <ContactRow icon={Phone} label="شماره موبایل" value={user.phone} />
          <ContactRow icon={Mail} label="ایمیل" value={user.email} />
        </div>

        {/* ثبت‌نام با ایمیل: افزودن شماره موبایل */}
        {hasEmail && !hasPhone && (
          <div className="mt-5 pt-5 border-t border-border">
            <h3 className="text-sm font-bold text-text">افزودن شماره موبایل</h3>

            {phoneStep === 1 ? (
              <>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  dir="ltr"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setPhoneMsg(null);
                  }}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  className={`${INPUT_CLASS} mt-3 text-left`}
                />
                <button onClick={sendPhoneCode} className="mt-3 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold">
                  دریافت کد تایید
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-text-soft mt-3 leading-6">
                  کد چهار رقمی ارسال‌شده به{" "}
                  <span dir="ltr" className="font-bold text-text inline-block">{phoneInput}</span> را وارد کنید.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  dir="ltr"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setPhoneMsg(null);
                  }}
                  placeholder="••••"
                  className={`${INPUT_CLASS} mt-3 text-center tracking-widest`}
                />
                <div className="flex items-center gap-3 mt-3">
                  <button onClick={verifyPhone} className="px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold">
                    تایید و ثبت
                  </button>
                  <button
                    onClick={() => {
                      setPhoneStep(1);
                      setPhoneMsg(null);
                    }}
                    className="text-xs font-semibold text-text-soft hover:text-text"
                  >
                    ویرایش شماره
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ثبت‌نام با موبایل: افزودن ایمیل */}
        {hasPhone && !hasEmail && !emailPending && (
          <div className="mt-5 pt-5 border-t border-border">
            <h3 className="text-sm font-bold text-text">افزودن ایمیل</h3>
            <input
              type="email"
              dir="ltr"
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                setEmailMsg(null);
              }}
              placeholder="you@example.com"
              className={`${INPUT_CLASS} mt-3 text-left`}
            />
            <button onClick={submitEmail} className="mt-3 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold">
              ثبت ایمیل
            </button>
          </div>
        )}

        {/* هر دو ثبت شده */}
        {hasPhone && hasEmail && (
          <p className="mt-5 pt-5 border-t border-border text-xs text-text-soft leading-6">
            هر دو راه ورود برای حساب شما ثبت شده است.
          </p>
        )}

        <Feedback message={phoneMsg} />
        <Feedback message={emailMsg} />
      </div>

      {/* ===== رمز عبور ===== */}
      <div className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
        <h2 className="font-bold text-sm md:text-base text-text">
          {user.hasPassword ? "تغییر رمز عبور" : "تعیین رمز عبور"}
        </h2>

        {!hasEmail ? (
          <p className="text-xs text-text-soft mt-2 leading-6">
            رمز عبور برای ورود با ایمیل استفاده می‌شود. برای تعیین آن، ابتدا ایمیل خود را در بخش بالا ثبت کنید.
          </p>
        ) : (
          <>
            {!user.hasPassword && (
              <p className="text-xs text-text-soft mt-2 leading-6">
                هنوز رمز عبوری برای حساب شما تعیین نشده است. با تعیین آن می‌توانید با ایمیل هم وارد شوید.
              </p>
            )}

            <div className="space-y-4 mt-4">
              {user.hasPassword && (
                <div>
                  <label className="text-xs font-bold text-text-soft block mb-2">رمز عبور فعلی</label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    dir="ltr"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      setPasswordMsg(null);
                    }}
                    className={`${INPUT_CLASS} text-left`}
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-text-soft block mb-2">رمز عبور جدید</label>
                <input
                  type={showPasswords ? "text" : "password"}
                  dir="ltr"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordMsg(null);
                  }}
                  placeholder="حداقل ۸ کاراکتر"
                  className={`${INPUT_CLASS} text-left`}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-text-soft block mb-2">تکرار رمز عبور جدید</label>
                <input
                  type={showPasswords ? "text" : "password"}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordMsg(null);
                  }}
                  className={`${INPUT_CLASS} text-left`}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="flex items-center gap-2 text-xs font-semibold text-text-soft hover:text-text"
              >
                {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                {showPasswords ? "مخفی کردن رمزها" : "نمایش رمزها"}
              </button>
            </div>

            <Feedback message={passwordMsg} />
            <button onClick={submitPassword} className="mt-4 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold">
              {user.hasPassword ? "تغییر رمز عبور" : "تعیین رمز عبور"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ================= صفحه‌ی اطلاعات حساب =================
export default function ProfilePage() {
  // فقط برای پیش‌نمایش حالت‌های مختلف؛ در پروژه‌ی واقعی این بخش و PRESETS را حذف کن
  const [preset, setPreset] = useState("email");

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-extrabold text-text">اطلاعات حساب</h1>
      <p className="text-sm text-text-soft mt-1">مدیریت نام، راه‌های ورود و رمز عبور</p>

      {/* ===== فقط برای پیش‌نمایش ===== */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border bg-bg-soft px-4 py-3 mt-5 mb-6 max-w-2xl">
        <span className="text-xs font-bold text-text-soft">پیش‌نمایش حالت کاربر:</span>
        <select
          value={preset}
          onChange={(e) => setPreset(e.target.value)}
          className="px-3 py-1.5 rounded-lg text-xs bg-surface border border-border outline-none text-text"
        >
          {Object.entries(PRESETS).map(([key, item]) => (
            <option key={key} value={key}>{item.label}</option>
          ))}
        </select>
      </div>

      {/* با عوض شدن key، همه‌ی state ها از نو ساخته می‌شوند */}
      <ProfileSections key={preset} initialUser={PRESETS[preset].user} />
    </div>
  );
}
