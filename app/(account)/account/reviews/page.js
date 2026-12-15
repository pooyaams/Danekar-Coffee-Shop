"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Star, Trash2 } from "lucide-react";

// ================= داده‌ی نمونه (در پروژه‌ی واقعی از سرور بگیر) =================
const STATUS = {
  approved: { label: "تایید‌شده", className: "bg-green text-white" },
  pending: { label: "در انتظار تایید", className: "bg-gold-soft-light text-on-gold-soft" },
  rejected: { label: "رد‌شده", className: "bg-rust text-white" },
};

const FILTERS = [
  { key: "all", label: "همه" },
  { key: "product", label: "محصولات" },
  { key: "article", label: "مقالات" },
];

const INITIAL_REVIEWS = [
  { id: 1, type: "product", title: "یرگاچف اتیوپی", href: "/shop/yirgacheffe-ethiopia", rating: 5, status: "approved", date: "۱۴۰۵/۰۸/۱۰", text: "فوق‌العاده بود! نت‌های میوه‌ای خیلی واضح احساس می‌شد و بسته‌بندی هم عالی بود." },
  { id: 2, type: "product", title: "هوایرا کلمبیا", href: "/shop/huila-colombia", rating: 4, status: "pending", date: "۱۴۰۵/۰۸/۱۴", text: "طعم متعادل و شیرینی داشت، فقط دوست داشتم کمی پررنگ‌تر باشد." },
  { id: 3, type: "article", title: "تفاوت روست روشن و تیره در یک فنجان", href: "/articles/light-vs-dark-roast", rating: null, status: "approved", date: "۱۴۰۵/۰۷/۲۹", text: "خیلی روون توضیح دادین، بالاخره فهمیدم چرا اسپرسوهای قدیمی‌مون این‌قدر تلخ بودن!" },
  { id: 4, type: "product", title: "دم‌آوری کلد برو", href: "/shop/cold-brew-blend", rating: 2, status: "rejected", date: "۱۴۰۵/۰۷/۱۵", text: "نظر شما با قوانین انتشار نظرها هم‌خوانی نداشت." },
];

function Stars({ rating, size = 13 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={rating >= i ? "fill-yellow text-yellow" : "text-yellow"} />
      ))}
    </div>
  );
}

// ================= نظرهای من =================
export default function ReviewsPage() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [filter, setFilter] = useState("all");

  const visible = filter === "all" ? reviews : reviews.filter((review) => review.type === filter);

  function deleteReview(id) {
    // قبل از حذف نهایی، از سرور هم پاک کن
    setReviews((prev) => prev.filter((review) => review.id !== id));
  }

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-extrabold text-text">نظرهای من</h1>
      <p className="text-sm text-text-soft mt-1">نظرهایی که برای محصولات و مقالات ثبت کرده‌اید</p>

      <div className="flex items-center gap-2 mt-5 mb-6 overflow-x-auto pb-1">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={
              filter === item.key
                ? "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full bg-text text-bg"
                : "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full bg-bg-soft text-text-soft border border-border"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
            <MessageSquare size={20} className="text-on-gold-soft" />
          </div>
          <h2 className="font-bold text-sm text-text">نظری ثبت نکرده‌اید</h2>
          <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
            بعد از خرید یا مطالعه‌ی مقاله‌ها، تجربه‌ی خود را با دیگران به اشتراک بگذارید.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((review) => (
            <div key={review.id} className="rounded-2xl p-5 bg-surface border border-border">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-bg-soft text-text-soft border border-border">
                      {review.type === "product" ? "محصول" : "مقاله"}
                    </span>
                    <Link href={review.href} className="text-sm font-bold truncate text-text hover:opacity-70">
                      {review.title}
                    </Link>
                  </div>
                  {review.rating && (
                    <div className="mt-2">
                      <Stars rating={review.rating} />
                    </div>
                  )}
                </div>

                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS[review.status].className}`}>
                  {STATUS[review.status].label}
                </span>
              </div>

              <p className="text-sm text-text-soft leading-7 mt-3">{review.text}</p>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                <span className="text-xs text-text-soft">{review.date}</span>
                <button
                  onClick={() => deleteReview(review.id)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-rust hover:opacity-70"
                >
                  <Trash2 size={14} />
                  حذف نظر
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
