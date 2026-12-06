import { SHIPPING_FEE } from "@/lib/constants";
import { validateCartItems } from "@/lib/cartValidation";

export function calculateCartSummary(items = [], discountAmount = 0) {
    const validatedItems = validateCartItems(items);

    const validItems = validatedItems.filter(
        (item) => item.isValid
    );

    const subtotal = validItems.reduce(
        (total, item) =>
            total + item.variant.price * item.quantity,
        0
    );

    const discount = Math.min(
        Math.max(0, discountAmount),
        subtotal
    );

    const shippingFee = subtotal > 0
        ? SHIPPING_FEE
        : 0;

    return {
        subtotal,
        discountAmount: discount,
        shippingFee,
        totalPrice: subtotal - discount + shippingFee,
        totalProducts: items.length,
        validProducts: validItems.length,
        hasInvalidItems: validItems.length !== items.length,
    };
}