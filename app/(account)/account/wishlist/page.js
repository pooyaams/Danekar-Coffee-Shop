"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingCart } from "lucide-react";

// ================= داده‌ی نمونه (در پروژه‌ی واقعی از سرور بگیر) =================
const INITIAL_ITEMS = [
  { id: 1, name: "یرگاچف اتیوپی", slug: "yirgacheffe-ethiopia", price: 285000, rating: 4.8, inStock: true, img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=500&auto=format&fit=crop" },
  { id: 2, name: "هوایرا کلمبیا", slug: "huila-colombia", price: 245000, rating: 4.6, inStock: true, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=500&auto=format&fit=crop" },
  { id: 3, name: "سیدامو اردکار", slug: "sidamo-ethiopia", price: 310000, rating: 4.7, inStock: false, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=500&auto=format&fit=crop" },
  { id: 4, name: "کنیا", slug: "kenya-aa", price: 330000, rating: 4.9, inStock: true, img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=500&auto=format&fit=crop" },
  { id: 5, name: "آسیاب دستی سنگی", slug: "manual-grinder", price: 1850000, rating: 4.8, inStock: true, img: "https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=500&auto=format&fit=crop" },
];

function toToman(n) {
  return n.toLocaleString("fa-IR") + " تومان";
}

function Stars({ rating, size = 12 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"} />
      ))}
    </div>
  );
}

// ================= علاقه‌مندی‌ها =================
export default function WishlistPage() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  // شناسه‌ی محصولاتی که الان توی سبد خریدند (نمونه)
  const [cartIds, setCartIds] = useState(new Set([2]));

  function removeItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function addToCart(id) {
    setCartIds((prev) => new Set(prev).add(id));
  }

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-extrabold text-text">علاقه‌مندی‌ها</h1>
      <p className="text-sm text-text-soft mt-1">
        {items.length.toLocaleString("fa-IR")} محصول ذخیره‌شده
      </p>

      {items.length === 0 ? (
        <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14 mt-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
            <Heart size={20} className="text-on-gold-soft" />
          </div>
          <h2 className="font-bold text-sm text-text">لیست علاقه‌مندی‌های شما خالی است</h2>
          <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
            روی قلب هر محصول بزنید تا برای بعداً اینجا ذخیره شود.
          </p>
          <Link href="/shop" className="mt-5 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold">
            مشاهده فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {items.map((item) => {
            const inCart = cartIds.has(item.id);
            return (
              <div key={item.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                <div className="relative">
                  <Link href={`/shop/${item.slug}`}>
                    <Image
                      src={item.img}
                      alt={item.name}
                      width={400}
                      height={300}
                      className={`w-full h-36 md:h-44 object-cover ${item.inStock ? "" : "opacity-50"}`}
                    />
                  </Link>
                  <button
                    onClick={() => removeItem(item.id)}
                    aria-label="حذف از علاقه‌مندی‌ها"
                    className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-surface/80"
                  >
                    <Heart size={15} className="fill-rust text-rust" />
                  </button>
                </div>

                <div className="p-3.5">
                  <Stars rating={item.rating} />
                  <Link href={`/shop/${item.slug}`} className="block font-bold text-sm mt-1.5 leading-snug text-text">
                    {item.name}
                  </Link>
                  <div className="text-sm font-extrabold mt-2 text-text">{toToman(item.price)}</div>

                  {!item.inStock ? (
                    <button
                      disabled
                      className="w-full mt-3 py-2 rounded-xl text-xs font-bold bg-bg-soft text-text-soft border border-border cursor-not-allowed"
                    >
                      ناموجود
                    </button>
                  ) : inCart ? (
                    <button
                      disabled
                      className="w-full mt-3 py-2 rounded-xl text-xs font-bold bg-gold-soft-light text-on-gold-soft cursor-default"
                    >
                      موجود در سبد خرید
                    </button>
                  ) : (
                    <button
                      onClick={() => addToCart(item.id)}
                      className="w-full mt-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 bg-bg-soft border border-border text-text"
                    >
                      <ShoppingCart size={14} />
                      افزودن به سبد
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
