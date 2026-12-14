import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import {SHIPPING_FEE} from "@/lib/constants";
import ContactForm from "@/components/templates/contactus/ContactFrom"

const CONTACT_INFO = [
    { icon: Phone, title: "تماس تلفنی", value: "۰۱۱-۹۱۰۰۰۰۰۰", note: "شنبه تا چهارشنبه، ۹ تا ۱۸" },
    { icon: Mail, title: "ایمیل", value: "danehkar@gmail.ir", note: "پاسخ‌گویی حداکثر تا ۲۴ ساعت" },
    { icon: MapPin, title: "آدرس", value: "مازندران، ساری ،خیابان شیخ طبرسی", note: "کارگاه و فروشگاه حضوری" },
    { icon: Clock, title: "ساعات کاری", value: "شنبه تا چهارشنبه", note: "۹ صبح تا ۶ عصر" },
];

const FAQ = [
    { q: "هزینه و زمان ارسال چقدر است؟", a: `ارسال به سراسر کشور بین ۱ تا ۳ روز کاری انجام می‌شود و هزینه‌ی ثابت آن ${SHIPPING_FEE.toLocaleString("fa-IR")} تومان است.`},
    { q: "امکان مرجوعی کالا هست؟", a: "تا ۷ روز پس از تحویل، امکان مرجوعی بدون قید و شرط برای بسته‌های باز‌نشده وجود دارد." },
    { q: "چطور می‌توانم سفارش عمده ثبت کنم؟", a: "برای سفارش‌های عمده (کافه، رستوران و شرکت‌ها) از طریق ایمیل یا شماره تماس با ما در ارتباط باشید." },
];

// ================= صفحه تماس با ما =================
export default function ContactPage() {

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان ================= */}
            <div className="max-w-5xl mx-auto px-5 md:px-8 pt-12 md:pt-16 text-center">
                <h1 className="text-2xl md:text-4xl font-extrabold text-text">در تماس باشید</h1>
                <p className="text-sm md:text-base text-text-soft mt-3 max-w-lg mx-auto">
                    سوالی درباره‌ی سفارش، محصولات یا همکاری دارید؟ خوشحال می‌شویم کمک کنیم.
                </p>
            </div>

            {/* ================= کارت‌های اطلاعات تماس ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                {CONTACT_INFO.map(({ icon: Icon, title, value, note }) => (
                    <div key={title} className="rounded-2xl p-5 bg-surface border border-border">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                            <Icon size={17} className="text-on-gold-soft" />
                        </div>
                        <div className="text-xs font-bold text-text-soft">{title}</div>
                        <div className="text-sm font-bold mt-1 text-text">{value}</div>
                        <div className="text-[11px] text-text-soft mt-1">{note}</div>
                    </div>
                ))}
            </section>

            {/* ================= فرم + نقشه ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 grid md:grid-cols-2 gap-8">
                {/* فرم تماس */}
                <ContactForm/>
                {/* نقشه (جایگزین بصری) */}
                <div className="rounded-3xl overflow-hidden bg-surface border border-border flex flex-col">
                    <div className="flex-1 min-h-[240px] flex items-center justify-center bg-bg-soft">
                        <div className="text-center px-6">
                            <MapPin size={28} className="mx-auto text-text-soft" />
                            <p className="text-xs text-text-soft mt-3">نقشه‌ی مسیر (جایگزین با نقشه‌ی واقعی نظیر Neshan یا Google Maps)</p>
                        </div>
                    </div>
                    <div className="p-6 border-t border-border">
                        <div className="font-bold text-sm text-text">کارگاه و فروشگاه حضوری دانه‌کار</div>
                        <p className="text-xs text-text-soft mt-1.5">تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳</p>
                        <div className="flex items-center gap-3 mt-4">
                            <a href="#" aria-label="اینستاگرام" className="w-9 h-9 rounded-full flex items-center justify-center bg-bg-soft text-text">
                                {/*<Instagram size={16} />*/}
                            </a>
                            <a href="#" aria-label="تلگرام" className="w-9 h-9 rounded-full flex items-center justify-center bg-bg-soft text-text">
                                <Send size={16} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= سوالات متداول ================= */}
            <section className="max-w-3xl mx-auto px-5 md:px-8 py-10 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">سوالات پرتکرار</h2>
                <div className="space-y-3">
                    {FAQ.map((item) => (
                        <details key={item.q} className="rounded-2xl p-5 bg-surface border border-border group">
                            <summary className="font-bold text-sm text-text cursor-pointer list-none flex items-center justify-between">
                                {item.q}
                                <span className="text-text-soft group-open:rotate-45 transition">+</span>
                            </summary>
                            <p className="text-sm text-text-soft mt-3 leading-7">{item.a}</p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}