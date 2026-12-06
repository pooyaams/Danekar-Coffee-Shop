"use server"

import Cart from "@/models/cart";
import {connectToDB} from "@/lib/mongodb";
import {getCurrentUser} from "@/lib/auth";
import { calculateCartSummary } from "@/lib/cartSummary";

export async function getCart() {

    const userId = (await getCurrentUser())?.userId;

    if (!userId) {
        return {
            items: [],
            summary: calculateCartSummary([])
        }
    }

    await connectToDB();

    const cart = await Cart.findOne({ user: userId })
        .populate({
            path: "items.product",
            select: "name slug variants images isActive productType",
        })
        .lean();

    if (!cart || cart.items.length === 0) {
        return {
            items: [],
            summary: calculateCartSummary(),
        };
    }

    const items = cart.items.map((item) => {
        const product = item.product;

        const variant = product?.variants?.find(
            (variant) =>
                variant._id.toString() === item.variantId.toString()
        );

        return {
            _id: item._id.toString(),
            product,
            variant: variant || null,
            grind: item.grind,
            quantity: item.quantity,
            totalPrice: variant
                ? variant.price * item.quantity
                : 0,
            hasEnoughStock: Boolean(
                variant && variant.stock >= item.quantity
            ),
        };
    });

    return {
        items,
        summary: calculateCartSummary(items),
    };
}

export async function getCartItemsCount() {
    await connectToDB();

    const user = await getCurrentUser();

    if (!user?.userId) {
        return 0;
    }

    const cart = await Cart.findOne({
        user: user.userId,
    }).select("items");

    return cart?.items.length ?? 0;
}


