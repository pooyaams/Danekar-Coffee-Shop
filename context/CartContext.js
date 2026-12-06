"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
} from "react";

import { toast } from "sonner";

import { validateCartItems } from "@/lib/cartValidation";

const CartContext = createContext(null);

function prepareCartItems(items) {
    return validateCartItems(items).map((item) => ({
        ...item,
        totalPrice: item.isValid && item.variant
            ? item.variant.price * item.quantity
            : 0,
    }));
}

export function CartProvider({ children, initialCartCount = 0 }) {
    const [cartItems, setCartItems] = useState(null);
    const [cartCount, setCartCount] = useState(initialCartCount);

    const pendingItems = useRef(new Set());

    const hydrateCart = useCallback((items) => {
        setCartItems(items);
        setCartCount(items.length);
    }, []);

    const syncCartCount = useCallback((count) => {
        setCartCount(count);
        setCartItems(null);
    }, []);

    const updateQuantity = useCallback(async (item, newQuantity) => {
        const itemId = item?._id;

        if (!itemId) {
            return false;
        }

        if (pendingItems.current.has(itemId)) {
            return false;
        }

        if (!Number.isInteger(newQuantity) || newQuantity < 1) {
            return false;
        }

        const previousQuantity = item.quantity;

        if (newQuantity === previousQuantity) {
            return true;
        }

        pendingItems.current.add(itemId);

        setCartItems((prev) => {
            if (!prev) return prev;

            const updatedItems = prev.map((cartItem) =>
                cartItem._id === itemId
                    ? {
                        ...cartItem,
                        quantity: newQuantity,
                    }
                    : cartItem
            );

            return prepareCartItems(updatedItems);
        });

        try {
            const response = await fetch("/api/cart", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    itemId,
                    quantity: newQuantity,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "تغییر تعداد ناموفق بود."
                );
            }

            return true;
        } catch (error) {
            setCartItems((prev) => {
                if (!prev) return prev;

                const restoredItems = prev.map((cartItem) =>
                    cartItem._id === itemId
                        ? {
                            ...cartItem,
                            quantity: previousQuantity,
                        }
                        : cartItem
                );

                return prepareCartItems(restoredItems);
            });

            toast.error(
                error.message || "تغییر تعداد ناموفق بود."
            );

            return false;
        } finally {
            pendingItems.current.delete(itemId);
        }
    }, []);

    const removeItem = useCallback(async (itemId) => {
        if (!itemId || pendingItems.current.has(itemId)) {
            return false;
        }

        const removedIndex = cartItems?.findIndex(
            (item) => item._id === itemId
        ) ?? -1;

        if (removedIndex === -1) {
            return false;
        }

        const removedItem = cartItems[removedIndex];

        pendingItems.current.add(itemId);

        setCartItems((prev) => {
            if (!prev) return prev;

            return prev.filter(
                (item) => item._id !== itemId
            );
        });

        try {
            const response = await fetch("/api/cart", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id: itemId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "حذف محصول ناموفق بود."
                );
            }

            setCartCount((prev) => Math.max(0, prev - 1));

            return true;
        } catch (error) {
            setCartItems((prev) => {
                if (!prev) return prev;

                const alreadyExists = prev.some(
                    (item) => item._id === itemId
                );

                if (alreadyExists) return prev;

                const restoredItems = [...prev];

                restoredItems.splice(
                    Math.min(removedIndex, restoredItems.length),
                    0,
                    removedItem
                );

                return prepareCartItems(restoredItems);
            });

            toast.error(
                error.message || "حذف محصول ناموفق بود."
            );

            return false;
        } finally {
            pendingItems.current.delete(itemId);
        }
    }, [cartItems]);

    const clearCart = useCallback(() => {
        setCartItems([]);
        setCartCount(0);
    }, []);

    const value = useMemo(() => ({
        cartItems,
        cartCount,
        hydrateCart,
        syncCartCount,
        updateQuantity,
        removeItem,
        clearCart,
    }), [
        cartItems,
        cartCount,
        hydrateCart,
        syncCartCount,
        updateQuantity,
        removeItem,
        clearCart,
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart must be used inside CartProvider");
    }

    return context;
}