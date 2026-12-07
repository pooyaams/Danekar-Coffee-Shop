"use client";

import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import OrderSummary from "@/components/templates/checkout/OrderSummary";
import CheckoutForm from "@/components/templates/checkout/checkoutForm";

import { checkoutSchema } from "@/validators/order";
import { verifyCouponCode } from "@/lib/verifyCoupon";
import { useAuth } from "@/context/AuthContext";

export default function CheckoutContent({initialCartItems, couponCode}) {
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { user } = useAuth();
    const router = useRouter();

    const methods = useForm({
        resolver: zodResolver(checkoutSchema),
        mode: "onBlur",
        defaultValues: {
            fullName: user?.fullName ?? "",
            phone: user?.phone ?? "",
            email: user?.email ?? "",
            province: "",
            city: "",
            address: "",
            plaque: "",
            unit: "",
            postalCode: "",
            note: "",
        },
    });

    const cartSnapshot = initialCartItems.map((item) => ({
        itemId: item._id,
        quantity: item.quantity,
        isValid: item.isValid,
        validationError: item.validationError,
        unitPrice: item.isValid ? item.variant.price : null,
    }));

    useEffect(() => {
        if (!couponCode) return;

        const checkCoupon = async () => {
            try {
                setIsCheckingCoupon(true);

                const data = await verifyCouponCode(couponCode);

                setAppliedCoupon(data);
            } catch (error) {
                console.error("Coupon validation error:", error);
                setAppliedCoupon(null);
            } finally {
                setIsCheckingCoupon(false);
            }
        };

        checkCoupon();
    }, [couponCode]);

    const handleSubmitOrder = async (formData) => {
        if (isSubmitting) return;

        try {
            setIsSubmitting(true);

            const orderResponse = await fetch("/api/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...formData,
                    couponCode: appliedCoupon?.coupon?.code ?? null,
                    cartSnapshot,
                }),
            });

            const orderData = await orderResponse.json();

            if (!orderResponse.ok || !orderData.success) {
                if (orderData.error?.code === "CART_CHANGED") {
                    toast.error(
                        "وضعیت سبد خرید تغییر کرده است. لطفاً آن را بررسی کنید."
                    );

                    router.push("/cart");
                    return;
                }

                throw new Error(
                    orderData.error?.message || "ثبت سفارش ناموفق بود."
                );
            }

            const { orderId, paymentUrl } = orderData.data;

            if (!orderId || !paymentUrl) {
                throw new Error("اطلاعات پرداخت از سرور دریافت نشد.");
            }

            window.location.assign(paymentUrl);
        } catch (error) {
            console.error("Checkout error:", error);

            toast.error(
                error.message || "در انجام سفارش خطایی رخ داد."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <FormProvider {...methods}>
            <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
                <CheckoutForm />

                <OrderSummary
                    cartItems={initialCartItems.filter(
                        (item) => item.isValid
                    )}
                    invalidItemsCount={
                        initialCartItems.filter(
                            (item) => !item.isValid
                        ).length
                    }
                    coupon={appliedCoupon}
                    onSubmit={methods.handleSubmit(handleSubmitOrder)}
                    isSubmitting={isSubmitting}
                    isCheckingCoupon={isCheckingCoupon}
                />
            </div>
        </FormProvider>
    );
}
