"use client"
import Link from "next/link";
import {ShoppingBag, Heart, MessageSquare, LifeBuoy, ArrowLeft, Info} from "lucide-react";
import {ORDER_STATUS} from "@/lib/constants";
import {toToman} from "@/lib/utils"
import {useAuth} from "@/context/AuthContext";

function DashboardContent({lastOrders, accountStatus}) {
    const {user} = useAuth();

    const isProfileCompleted = Boolean(user?.phone && user?.email);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-text">سلام {user?.fullName}، خوش آمدی</h1>
                <p className="text-sm text-text-soft mt-1">خلاصه‌ای از فعالیت‌های حساب کاربری شما</p>
            </div>

            {!isProfileCompleted && (
                <div
                    className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl p-4 bg-gold-soft-light text-on-gold-soft">
                    <Info size={18} className="shrink-0"/>
                    <p className="flex-1 text-sm leading-6">
                        برای ورود راحت‌تر، راه ورود دیگری (شماره موبایل یا ایمیل) را هم به حساب خود اضافه کنید.
                    </p>
                    <Link
                        href="/account/profile"
                        className="self-start sm:self-auto px-4 py-2 rounded-full text-xs font-bold bg-gold text-on-gold"
                    >
                        تکمیل اطلاعات
                    </Link>
                </div>
            )}

            {/* آمار */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/account/orders" className="rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                        <ShoppingBag size={18} className="text-on-gold-soft" />
                    </div>
                    <div className="text-xs text-text-soft">سفارش‌های من</div>
                    <div className="text-lg font-bold mt-1">{accountStatus.ordersCount}</div>
                </Link>

                <Link href="/account/wishlist" className="rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                        <Heart size={18} className="text-on-gold-soft" />
                    </div>
                    <div className="text-xs text-text-soft">علاقه‌مندی‌ها</div>
                    <div className="text-lg font-bold mt-1">{accountStatus.wishedCount}</div>
                </Link>

                <Link href="/account/reviews" className="rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                        <MessageSquare size={18} className="text-on-gold-soft" />
                    </div>
                    <div className="text-xs text-text-soft">نظرهای ثبت‌شده</div>
                    <div className="text-lg font-bold mt-1">{accountStatus.reviewsCount}</div>
                </Link>

                <Link href="/account/tickets" className="rounded-2xl p-4 bg-surface border border-border hover:bg-bg-soft transition">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                        <LifeBuoy size={18} className="text-on-gold-soft" />
                    </div>
                    <div className="text-xs text-text-soft">تیکت‌های پشتیبانی</div>
                    <div className="text-lg font-bold mt-1">{accountStatus.ticketsCount}</div>
                </Link>
            </div>
            {/* آخرین سفارش‌ها */}
            <div className="rounded-2xl p-5 bg-surface border border-border">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-sm md:text-base text-text">آخرین سفارش‌ها</h2>
                    <Link href="/account/orders"
                          className="flex items-center gap-1 text-xs font-semibold text-text-soft hover:text-text">
                        مشاهده همه
                        <ArrowLeft size={14}/>
                    </Link>
                </div>

                <div className="divide-y divide-border">
                    {lastOrders?.map((order) => (
                        <div key={order?.trackingCode}
                             className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                            <div>
                                <div dir="ltr" className="text-sm font-bold text-text text-right">{order?.trackingCode}</div>
                                <div className="text-xs text-text-soft mt-0.5">
                                    {(new Date(order?.createdAt)).toLocaleDateString("fa-IR")} · {order?.items.length.toLocaleString("fa-IR")} کالا
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${ORDER_STATUS[order?.status].className}`}>
                              {ORDER_STATUS[order?.status].label}
                            </span>
                                <span className="text-sm font-extrabold text-text">{toToman(order?.totalPrice)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default DashboardContent;