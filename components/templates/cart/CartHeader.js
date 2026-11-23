"use client"
import React from 'react';
import {useCart} from "@/context/CartContext";

function CartHeader() {

    const {cartCount} = useCart();

    return (
        <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8 pb-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-text">سبد خرید</h1>
            <p className="text-sm text-text-soft mt-1">
                {cartCount.toLocaleString("fa-IR")} محصول در سبد شما
            </p>
        </div>
    );
}

export default CartHeader;