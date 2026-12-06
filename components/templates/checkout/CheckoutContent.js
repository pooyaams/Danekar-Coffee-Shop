"use client";

import {useEffect, useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

import OrderSummary from "@/components/templates/checkout/OrderSummary";

import {checkoutSchema} from "@/validators/order";
import {verifyCouponCode} from "@/lib/verifyCoupon";
import CheckoutForm from "@/components/templates/checkout/checkoutForm";
import {useAuth} from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CheckoutContent({initialCartItems, couponCode,}) {
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {user} = useAuth();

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
                }),
            });

            const orderData = await orderResponse.json();

            if (!orderResponse.ok || !orderData.success) {
                throw new Error(
                    orderData.error?.message || "ثبت سفارش ناموفق بود."
                );
            }

            const {
                orderId,
                paymentUrl,
            } = orderData.data;

            if (!orderId || !paymentUrl) {
                throw new Error("اطلاعات پرداخت از سرور دریافت نشد.");
            }

            // انتقال به صفحه پرداخت آزمایشی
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
                <CheckoutForm/>

                <OrderSummary
                    cartItems={initialCartItems}
                    coupon={appliedCoupon}
                    onSubmit={methods.handleSubmit(handleSubmitOrder)}
                    isSubmitting={isSubmitting}
                    isCheckingCoupon={isCheckingCoupon}
                />
            </div>
        </FormProvider>
    );
}