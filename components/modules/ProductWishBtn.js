"use client"
import React, {useEffect, useState} from 'react';
import {Heart} from 'lucide-react';
import {toast} from "sonner";
import {useQueryClient} from "@tanstack/react-query";

async function addToWish(id) {
    const res = await fetch("/api/wish", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({id})
    });

    const data = await res.json();

    if (res.ok) {
        toast.success(data.message);
        return true;
    } else {
        toast.error(data.message);
        return false;
    }
}

async function deleteFromWish(id) {
    const res = await fetch("/api/wish", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({id})
    });

    const data = await res.json();

    if (res.ok) {
        toast.success(data.message);
        return true;
    } else {
        toast.error(data.message);
        return false;
    }
}

function ProductWishBtn({isWished, id, size = "small"}) {
    const [wishStatus, setWishStatus] = useState(isWished);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setWishStatus(isWished);
    }, [isWished]);

    const queryClient = useQueryClient();

    const handleWishStatus = async () => {
        setIsLoading(true);

        if (wishStatus === true) {
            const result = await deleteFromWish(id);
            setWishStatus(!result);
        }else {
            const result = await addToWish(id);
            setWishStatus(result);
        }

        await queryClient.invalidateQueries({
            queryKey: ["products"],
        });

        await queryClient.invalidateQueries({
            queryKey: ["wishlist"],
        });

        setIsLoading(false);
    }

    return (
        <button
            type="button"
            aria-label="افزودن به علاقه‌مندی‌ها"
            onClick={handleWishStatus}
            disabled={isLoading}
            className={` flex ${size === "small" ? "size-9 absolute left-3 top-3" : "size-12"} items-center justify-center rounded-full border border-border/50 bg-surface/90 text-text shadow-sm backdrop-blur transition-all hover:scale-110 hover:text-rust`}
        >
            {wishStatus ? <Heart size={size === "small" ? 17 : 20} fill="currentColor" className="text-red-500"/> :
                <Heart size={size === "small" ? 17 : 20}/>}
        </button>
    );
}

export default ProductWishBtn;