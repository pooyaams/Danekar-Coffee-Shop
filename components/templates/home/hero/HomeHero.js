import React from 'react';
import {
    ArrowLeft, Leaf, Star
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

async function HomeHero({data}) {

    const {product, stats} = data;

    return (
        <section

            className="max-w-7xl mx-auto px-5 md:px-8 pt-12 md:pt-20 pb-16 grid md:grid-cols-2 gap-10 items-center">
            <div>
                <div
                    className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 bg-gold-soft-light text-on-gold-soft">
                    <Leaf size={13}/>
                    برشته‌کاری روزانه، ارسال تازه
                </div>

                <h1 className="font-black leading-[1.15] mb-6 text-4xl md:text-6xl text-text">
                    قهوه‌ای که
                    <br/>
                    <span className="text-gold">داستان مزرعه</span> را
                    <br/>
                    به فنجان می‌آورد
                </h1>

                <p className="text-base md:text-lg mb-8 max-w-md text-text-soft">
                    دانه‌های تک‌مبدأ، رست‌شده در دسته‌های کوچک و ارسال‌شده کمتر از ۴۸ ساعت پس از برشته‌کاری. طعمی که
                    هر بار تازه است.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                    <Link href="/shop"
                          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                        مشاهده فروشگاه
                        <ArrowLeft size={16}/>
                    </Link>
                    <Link href="/aboutus" className="text-sm font-semibold underline underline-offset-4 text-text">
                        داستان ما را بخوانید
                    </Link>
                </div>

                <div className="flex items-center gap-6 mt-10 pt-8 border-t border-border">
                    {stats.map((stat) => (
                        <div key={stat.label}>
                            <div className="text-xl font-extrabold text-text">{stat.value}</div>
                            <div className="text-xs text-text-soft">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative flex justify-center">
                <div
                    className="w-full max-w-sm rounded-3xl overflow-hidden relative bg-surface border border-border shadow-2xl">

                    <Image
                        src={product?.images[0]}
                        alt={product?.name}
                        width={700}
                        height={400}
                        className="w-full h-56 object-cover"
                    />

                    <div className="relative">
                        <div className="absolute right-0 left-0 -top-2.5 flex justify-between px-3">
                            {Array.from({length: 12}).map((_, i) => (
                                <span key={i} className="w-2.5 h-2.5 rounded-full block bg-bg"/>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 pt-8">
                        <div className="flex items-center justify-between mb-1">
                            {
                                product?.badge ? (
                                    <span
                                    className="text-xs font-bold px-2.5 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                                        {product?.badge}
                                    </span>) : (<span></span>)
                            }
                            <div className="flex items-center gap-0.5">
                                {Array.from({length: 5 - Math.floor(product?.ratingAverage)}).map((_, index) => (
                                    <Star key={`empty-${index}`} size={13}
                                          className={"text-yellow"}/>
                                ))}
                                {Array.from({length: Math.floor(product?.ratingAverage)}).map((_, index) => (
                                    <Star key={`fill-${index}`} size={13}
                                          className={"text-yellow fill-yellow"}/>
                                ))}
                            </div>
                        </div>

                        <h3 className="text-xl font-extrabold mt-3 text-text">{product?.name}</h3>
                        <p className="text-sm mt-1 text-text-soft"> مبدأ: {product?.origin}</p>

                        <div className="grid grid-cols-3 gap-2 mt-4 text-center">

                            <div className="rounded-xl py-2 bg-bg-soft">
                                <div className="text-[10px] text-text-soft">رست</div>
                                <div className="text-xs font-bold mt-0.5 text-text">{product?.roast}</div>
                            </div>
                            <div className="rounded-xl py-2 bg-bg-soft">
                                <div className="text-[10px] text-text-soft">فرآوری</div>
                                <div className="text-xs font-bold mt-0.5 text-text">{product?.process}</div>
                            </div>
                            <div className="rounded-xl py-2 bg-bg-soft">
                                <div className="text-[10px] text-text-soft">ارتفاع</div>
                                <div className="text-xs font-bold mt-0.5 text-text">{product?.altitude}</div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-5">
                            <span
                                className="text-lg font-extrabold text-text">{product?.variants[0].price.toLocaleString("fa-IR")} تومان </span>
                            <button className="text-xs font-bold px-4 py-2 rounded-full bg-gold text-on-gold">افزودن
                                به سبد
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HomeHero;