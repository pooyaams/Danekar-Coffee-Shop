import React from 'react';
import {
    ArrowLeft
} from "lucide-react";
import ProductCard from "@/components/modules/ProductCard";

const PRODUCTS = [
    {
        id: 1,
        name: "یرگاچف اتیوپی",
        roast: "روشن",
        notes: "زردآلو، یاسمن، چای سیاه",
        price: 285000,
        oldPrice: null,
        rating: 4.8,
        img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=600&auto=format&fit=crop",
        tag: null,
    },
    {
        id: 2,
        name: "هوایرا کلمبیا",
        roast: "متوسط",
        notes: "کاراملی، پرتقال، شکلات شیری",
        price: 245000,
        oldPrice: 275000,
        rating: 4.6,
        img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=600&auto=format&fit=crop",
        tag: "٪۱۱ تخفیف",
    },
    {
        id: 3,
        name: "بلند اسپرسو خانه",
        roast: "تیره",
        notes: "کاکائو، کارامل سوخته، آجیل",
        price: 210000,
        oldPrice: null,
        rating: 4.9,
        img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=600&auto=format&fit=crop",
        tag: "پرفروش",
    },
    {
        id: 4,
        name: "سیدامو اردکار",
        roast: "روشن",
        notes: "توت‌فرنگی، لیموترش، عسل",
        price: 310000,
        oldPrice: null,
        rating: 4.7,
        img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=600&auto=format&fit=crop",
        tag: "محدود",
    },
    {
        id: 5,
        name: "میناس ژرایس برزیل",
        roast: "متوسط",
        notes: "بادام، شکلات تلخ، کارامل",
        price: 225000,
        oldPrice: null,
        rating: 4.5,
        img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop",
        tag: null,
    },
    {
        id: 6,
        name: "دم‌آوری کلد برو",
        roast: "متوسط",
        notes: "آلبالو، وانیل، شکر قهوه‌ای",
        price: 195000,
        oldPrice: 220000,
        rating: 4.4,
        img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600&auto=format&fit=crop",
        tag: "٪۱۱ تخفیف",
    },
];

function RecommendedProducts() {

    return (
        <section id="shop" className="max-w-7xl mx-auto px-5 md:px-8 py-10">
            <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">فروشگاه</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">محصولات پیشنهادی</h2>
                </div>
                <a href="#" className="text-sm font-semibold flex items-center gap-1 text-text-soft">
                    مشاهده همه
                    <ArrowLeft size={14}/>
                </a>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {PRODUCTS.map((product) => {
                    return (<ProductCard {...product} key={product.id} />);
                })}
            </div>
        </section>
    );
}

export default RecommendedProducts;