import React from 'react';
import FeatureItem from "@/components/templates/home/features/FeatureItem";
import {Award, Leaf, RotateCcw, Truck} from "lucide-react";

const FEATURES_PROPS = [
    {id: 1, icon: Leaf, title: "برشته‌کاری تازه", desc: "کمتر از ۴۸ ساعت پس از رست، درب منزل شماست"},
    {id: 2, icon: Truck, title: "ارسال سریع", desc: "تحویل به سراسر کشور در ۱ تا ۳ روز کاری"},
    {id: 3, icon: RotateCcw, title: "ضمانت بازگشت", desc: "تا ۷ روز امکان مرجوعی بدون قید و شرط"},
    {id: 4, icon: Award, title: "کیفیت مبدأ", desc: "دان‌های انتخابی از بهترین مزارع جهان"},
];

function Features(props) {
    return (
        <section className="py-14 bg-bg-soft border-t border-b border-border">
            <div className="max-w-7xl mx-auto px-5 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                {FEATURES_PROPS.map((feature) => (
                    <FeatureItem {...feature} key={feature.id}/>
                ))}
            </div>
        </section>
    );
}

export default Features;