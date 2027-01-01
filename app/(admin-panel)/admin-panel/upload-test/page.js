
"use client";

import { useState } from "react";

export default function UploadTestPage() {
    const [file, setFile] = useState(null);
    const [imageUrl, setImageUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [imageStatus, setImageStatus] = useState("idle");

    async function handleUpload(event) {
        event.preventDefault();

        if (!file) {
            setError("ابتدا یک تصویر انتخاب کنید.");
            return;
        }

        setLoading(true);
        setError("");
        setImageUrl("");
        setImageStatus("idle");

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("/api/admin/upload", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error?.message || "آپلود تصویر ناموفق بود."
                );
            }

            setImageUrl(result.data.url);
            setImageStatus("loading");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="mx-auto max-w-2xl space-y-8 p-6">
            <div>
                <h1 className="text-2xl font-bold">
                    تست آپلود تصویر آروان
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    آپلود تصویر و بررسی دسترسی به آن از طریق مرورگر
                </p>
            </div>

            <form
                onSubmit={handleUpload}
                className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-700"
            >
                <label className="block font-medium">
                    انتخاب تصویر
                </label>

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                        setFile(event.target.files?.[0] || null);
                        setError("");
                    }}
                    className="block w-full text-sm"
                />

                {file && (
                    <p className="text-sm text-gray-500">
                        {file.name} - {(file.size / 1024).toFixed(1)} KB
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading || !file}
                    className="rounded-lg bg-amber-700 px-5 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "در حال آپلود..." : "آپلود تصویر"}
                </button>

                {error && (
                    <p className="text-sm text-red-500">
                        {error}
                    </p>
                )}
            </form>

            {imageUrl && (
                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-700">
                    <h2 className="font-bold">
                        نتیجه تست نمایش تصویر
                    </h2>

                    <p className="break-all text-sm text-gray-500">
                        {imageUrl}
                    </p>

                    <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 underline"
                    >
                        باز کردن تصویر در تب جدید
                    </a>

                    <div className="overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                        <img
                            src={imageUrl}
                            alt="Uploaded image"
                            onLoad={() => setImageStatus("success")}
                            onError={() => setImageStatus("error")}
                            className="max-h-96 w-full object-contain"
                        />
                    </div>

                    {imageStatus === "loading" && (
                        <p className="text-sm text-gray-500">
                            در حال دریافت تصویر...
                        </p>
                    )}

                    {imageStatus === "success" && (
                        <p className="text-sm text-green-600">
                            تصویر با موفقیت از آروان دریافت و نمایش داده شد.
                        </p>
                    )}

                    {imageStatus === "error" && (
                        <p className="text-sm text-red-500">
                            تصویر دریافت نشد. دسترسی عمومی یا ارتباط با سرور آروان را بررسی کنید.
                        </p>
                    )}
                </section>
            )}
        </main>
    );
}
