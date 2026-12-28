import { GRIND_OPTIONS, NO_GRIND_CATEGORIES } from "@/lib/constants";

export function productNeedsGrind(product) {
    if (!product) {
        return false;
    }

    if (typeof product.categoryRef?.requiresGrind === "boolean") {
        return product.categoryRef.requiresGrind;
    }

    // سازگاری موقت با ساختار قدیمی محصولات
    return !NO_GRIND_CATEGORIES.includes(product.category);
}

export function isValidGrindSelection(product, grind) {
    if (!product) {
        return false;
    }

    if (!productNeedsGrind(product)) {
        return !grind;
    }

    return GRIND_OPTIONS.includes(grind);
}

export function findCartVariant(product, variantId) {
    if (!product?.variants || !variantId) {
        return null;
    }

    return (
        product.variants.find(
            (variant) => variant._id?.toString() === variantId.toString(),
        ) ?? null
    );
}

export function validateCartItems(items = []) {
    const stockRequirements = new Map();

    const preparedItems = items.map((item) => {
        const product = item.product;
        const variant = item.variant;

        let validationError = null;

        if (!product) {
            validationError = "product_not_found";
        } else if (!product.isActive) {
            validationError = "product_inactive";
        } else if (!variant) {
            validationError = "variant_not_found";
        } else if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            validationError = "invalid_quantity";
        } else if (!isValidGrindSelection(product, item.grind)) {
            validationError = "invalid_grind";
        }

        if (!validationError) {
            const key = `${product._id}:${variant._id}`;
            const current = stockRequirements.get(key);

            if (current) {
                current.quantity += item.quantity;
            } else {
                stockRequirements.set(key, {
                    quantity: item.quantity,
                    stock: variant.stock,
                });
            }
        }

        return {
            ...item,
            validationError,
        };
    });

    return preparedItems.map((item) => {
        if (item.validationError) {
            return {
                ...item,
                isValid: false,
                hasEnoughStock: false,
            };
        }

        const key = `${item.product._id}:${item.variant._id}`;
        const requirement = stockRequirements.get(key);

        const hasEnoughStock = requirement.quantity <= requirement.stock;

        return {
            ...item,
            isValid: hasEnoughStock,
            hasEnoughStock,
            validationError: hasEnoughStock ? null : "insufficient_stock",
        };
    });
}
