
"use client";

import React, { useEffect, useState } from "react";
import { ShoppingCart, Stars } from "lucide-react";
import { toToman } from "@/lib/utils";
import Image from "next/image";
import { toast } from "sonner";
import AppSkeleton from "@/components/ui/AppSkeleton";
import useDebounce from "@/hooks/useDebounce";
import { useCart } from "@/context/CartContext";
import { GRIND_OPTIONS } from "@/lib/constants";
import ProductWishBtn from "@/components/modules/ProductWishBtn";

function ProductDetail({ product }) {
    const [activeImage, setActiveImage] = useState(0);

    const category = product.categoryRef;
    const productType = category?.productType || product.productType;

    const requiresGrind = category?.requiresGrind ?? (
        productType === "coffee" && product.category !== "کپسول"
    );

    const [variant, setVariant] = useState(product.variants[0]);

    const [grind, setGrind] = useState(() => {
        return category?.requiresGrind ? GRIND_OPTIONS[0] : undefined;
    });

    const selectedGrind = requiresGrind ? grind : "";

    const [quantity, setQuantity] = useState(1);
    const [cartQuantity, setCartQuantity] = useState(0);
    const [inCart, setInCart] = useState(false);
    const [isCheckingCart, setIsCheckingCart] = useState(false);

    const debouncedQuantity = useDebounce(quantity, 1500);

    const { syncCartCount } = useCart();

    const selectedVariant = product.variants.find(
        (v) => v.label === variant.label
    );

    const isInStock = selectedVariant
        ? selectedVariant.stock > 0
        : false;

    const addToCart = async () => {
        const res = await fetch("/api/cart", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                productId: product._id,
                variantId: variant._id,
                quantity,
                grind: selectedGrind,
            }),
        });

        const data = await res.json();

        if (res.ok) {
            toast.success(data.message);
            setCartQuantity(quantity);
            setInCart(true);
            syncCartCount(data.cartCount);
        } else {
            toast.error(data.message);
        }
    };

    useEffect(() => {
        if (!selectedVariant?._id) {
            setInCart(false);
            return;
        }

        const controller = new AbortController();

        async function checkCart() {
            setIsCheckingCart(true);

            try {
                const params = new URLSearchParams({
                    productId: product._id,
                    variantId: selectedVariant._id,
                    grind: selectedGrind,
                });

                const res = await fetch(`/api/cart/isInCart?${params}`, {
                    signal: controller.signal,
                    cache: "no-store",
                });

                if (!res.ok) {
                    throw new Error("بررسی سبد خرید ناموفق بود.");
                }

                const data = await res.json();

                setInCart(data.isInCart);

                const initialQuantity = data.isInCart ? data.quantity : 1;

                setQuantity(initialQuantity);
                setCartQuantity(data.isInCart ? data.quantity : 0);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error(err);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsCheckingCart(false);
                }
            }
        }

        checkCart();

        return () => controller.abort();
    }, [product._id, selectedVariant?._id, selectedGrind]);

    const updateCartQuantity = async (newQuantity) => {
        const res = await fetch("/api/cart", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                productId: product._id,
                variantId: variant._id,
                grind: selectedGrind,
                quantity: newQuantity,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            toast.error(data.message);
            setQuantity(cartQuantity);
            return;
        }

        toast.success(data.message);
        setCartQuantity(data.quantity);

        return true;
    };

    const handleQuantityChange = (newQuantity) => {
        setQuantity(newQuantity);
    };

    useEffect(() => {
        if (
            !inCart ||
            isCheckingCart ||
            debouncedQuantity === cartQuantity
        ) {
            return;
        }

        updateCartQuantity(debouncedQuantity);
    }, [debouncedQuantity]);

    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pt-6 pb-16 grid md:grid-cols-2 gap-10 md:gap-14">

            {/* تصاویر محصول */}
            <div>
                <div className="rounded-3xl overflow-hidden bg-surface border border-border mb-3">
                    <Image
                        src={product.images[activeImage]}
                        alt={product.name}
                        width={200}
                        height={640}
                        className="w-full h-80 md:h-104 object-cover"
                    />
                </div>

                <div className="grid grid-cols-4 gap-3">
                    {product.images.slice(0, 3).map((img, i) => (
                        <button
                            key={img}
                            onClick={() => setActiveImage(i)}
                            className={`rounded-xl overflow-hidden border-2 ${
                                i === activeImage
                                    ? "border-gold"
                                    : "border-transparent"
                            }`}
                        >
                            <Image
                                src={img}
                                alt={`تصویر ${i + 1}`}
                                width={200}
                                height={160}
                                className="w-full h-20 object-cover"
                            />
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="flex items-center gap-2 mb-3">
                    {isInStock ? (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-green text-white">
                            موجود در انبار
                        </span>
                    ) : (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                            ناموجود
                        </span>
                    )}

                    {productType === "coffee" && (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                            رست {product.details.roast}
                        </span>
                    )}
                </div>

                <h1 className="text-2xl md:text-3xl font-extrabold leading-snug text-text">
                    {product.name}
                </h1>

                <div className="flex items-center gap-2 mt-3">
                    <Stars rating={product.rating} />

                    <span className="text-sm font-bold text-text">
                        {product.ratingAverage.toLocaleString("fa-IR")}
                    </span>

                    <span className="text-xs text-text-soft hover:text-text">
                        ({product.ratingCount.toLocaleString("fa-IR")} نظر)
                    </span>
                </div>

                <p className="text-sm text-text-soft leading-7 mt-4">
                    {product.shortDescription}
                </p>

                <div className="grid grid-cols-3 gap-2 mt-5">
                    {productType === "coffee" ? (
                        <>
                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    مبدأ
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.origin}
                                </div>
                            </div>

                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    فرآوری
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.process}
                                </div>
                            </div>

                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    ارتفاع
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.altitude}m
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    ظرفیت
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.capacity}
                                </div>
                            </div>

                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    جنس
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.material}
                                </div>
                            </div>

                            <div className="rounded-xl py-3 text-center bg-bg-soft">
                                <div className="text-[10px] text-text-soft">
                                    رنگ
                                </div>
                                <div className="text-xs font-bold mt-1 text-text">
                                    {product.details.color}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex items-baseline gap-3 mt-6">
                    <span className="text-2xl font-extrabold text-text">
                        {isInStock ? toToman(variant.price) : "ناموجود"}
                    </span>

                    <span className="text-sm text-text-soft">
                        / {variant.label}
                    </span>
                </div>

                <div className="mt-5">
                    <div className="text-xs font-bold mb-2 text-text-soft">
                        {productType === "coffee" ? "وزن بسته‌بندی" : "نوع"}
                    </div>

                    <div className="flex gap-2">
                        {product.variants.map((v) => (
                            <button
                                key={v.label}
                                onClick={() => setVariant(v)}
                                className={`px-4 py-2 rounded-full text-xs font-bold border-2 ${
                                    variant.label === v.label
                                        ? "border-gold text-text"
                                        : "border-border text-text-soft"
                                }`}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                {requiresGrind && (
                    <div className="mt-5">
                        <label className="text-xs font-bold mb-2 block text-text-soft">
                            نوع آسیاب
                        </label>

                        <select
                            value={grind || ""}
                            onChange={(e) => setGrind(e.target.value)}
                            className="w-full sm:w-64 px-4 py-2.5 rounded-xl text-sm bg-surface border border-border outline-none text-text"
                        >
                            {GRIND_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* تعداد و دکمه‌ها */}
                <div className="flex flex-wrap items-center gap-3 mt-7">
                    {isCheckingCart ? (
                        <AppSkeleton className="flex-1 min-w-20 h-10" />
                    ) : (
                        <div className="flex items-center rounded-full border border-border overflow-hidden">
                            <button
                                onClick={() =>
                                    handleQuantityChange(
                                        Math.min(variant.stock, quantity + 1)
                                    )
                                }
                                className="w-10 h-10 flex items-center justify-center font-bold hover:bg-bg-soft text-text"
                            >
                                +
                            </button>

                            <span className="w-10 text-center font-bold text-sm text-text">
                                {quantity.toLocaleString("fa-IR")}
                            </span>

                            <button
                                onClick={() =>
                                    handleQuantityChange(
                                        Math.max(1, quantity - 1)
                                    )
                                }
                                className="w-10 h-10 flex items-center justify-center font-bold hover:bg-bg-soft text-text"
                            >
                                −
                            </button>
                        </div>
                    )}

                    {isCheckingCart ? (
                        <div className="flex-1">
                            <AppSkeleton className="flex-1 min-w-40 h-10" />
                        </div>
                    ) : inCart ? (
                        <button
                            disabled
                            className="flex-1 min-w-[10rem] py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold-soft-light text-on-gold-soft cursor-default"
                        >
                            موجود در سبد خرید
                        </button>
                    ) : (
                        <button
                            onClick={addToCart}
                            disabled={!isInStock}
                            className="flex-1 min-w-[10rem] py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold text-on-gold disabled:opacity-50"
                        >
                            <ShoppingCart size={16} />
                            افزودن به سبد خرید
                        </button>
                    )}

                    <ProductWishBtn
                        isWished={product?.isWished}
                        id={product?._id.toString()}
                        size="big"
                    />
                </div>

                <div className="flex items-center gap-6 mt-7 pt-6 border-t border-border text-xs text-text-soft">
                    <span>ارسال ۱ تا ۳ روز کاری</span>
                    <span>۷ روز ضمانت بازگشت</span>
                </div>
            </div>
        </section>
    );
}

export default ProductDetail;
