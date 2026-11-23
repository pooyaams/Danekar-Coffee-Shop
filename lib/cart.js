import Cart from "@/models/cart";
import Product from "@/models/product";
import {connectToDB} from "@/lib/mongodb";
import {getCurrentUser} from "@/lib/auth";

const SHIPPING_FEE = 150_000;

export async function getCart(userId) {
    await connectToDB();

    const cart = await Cart.findOne({user: userId})
        .populate({
            path: "items.product",
            select: "name slug variants images isActive productType",
        })
        .lean();

    if (!cart || cart.items.length === 0) {
        return {
            items: [],
            summary: {
                totalPrice: 0,
                shippingFee: 0,
                totalProducts: 0,
            },
        };
    }

    const items = cart.items.map((item) => {
        const product = item.product;

        const variant = product?.variants?.find(
            (variant) =>
                variant._id.toString() === item.variantId.toString()
        );

        const hasEnoughStock = Boolean(
            variant && variant.stock >= item.quantity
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
            hasEnoughStock,
        };
    });

    const totalPrice = items.reduce((price, item) => {
        if (item.product?.isActive && item.hasEnoughStock) {
            return price + item.totalPrice;
        }

        return price;
    }, 0);

    return {
        items,
        summary: {
            totalPrice,
            shippingFee: totalPrice > 0 ? SHIPPING_FEE : 0,
            totalProducts: items.length,
        },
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


