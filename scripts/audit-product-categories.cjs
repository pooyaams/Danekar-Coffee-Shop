
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: ".env.local" });

if (!process.env.MONGODB_URI) {
    dotenv.config({ path: ".env" });
}

const expectedCategories = [
    { oldName: "اسپرسو", slug: "espresso" },
    { oldName: "دان کامل", slug: "whole-bean" },
    { oldName: "آسیاب‌شده", slug: "ground-coffee" },
    { oldName: "کپسول", slug: "capsule" },
    { oldName: "لوازم دم‌آوری", slug: "brewing-equipment" },
];

const Product =
    mongoose.models.Product ||
    mongoose.model(
        "Product",
        new mongoose.Schema({}, { strict: false }),
        "products"
    );

const Category =
    mongoose.models.Category ||
    mongoose.model(
        "Category",
        new mongoose.Schema({}, { strict: false }),
        "categories"
    );

async function auditProductCategories() {
    if (!process.env.MONGODB_URI) {
        throw new Error("متغیر MONGODB_URI در فایل‌های محیطی پیدا نشد.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("\n========== گزارش بررسی دسته‌بندی محصولات ==========\n");

    const productCount = await Product.countDocuments();

    console.log(`تعداد کل محصولات: ${productCount}`);

    const categoryGroups = await Product.aggregate([
        {
            $group: {
                _id: {
                    type: { $type: "$category" },
                    value: "$category",
                },
                count: { $sum: 1 },
            },
        },
        {
            $sort: {
                count: -1,
            },
        },
    ]);

    console.log("\n--- مقادیر فعلی category در محصولات ---");

    console.table(
        categoryGroups.map((item) => ({
            value:
                typeof item._id.value === "object"
                    ? JSON.stringify(item._id.value)
                    : String(item._id.value),
            type: item._id.type,
            count: item.count,
        }))
    );

    const categories = await Category.find({})
        .select("name slug productType requiresGrind isActive sortOrder")
        .sort({ sortOrder: 1, _id: 1 })
        .lean();

    console.log("\n--- دسته‌بندی‌های ثبت‌شده در دیتابیس ---");

    console.table(
        categories.map((category) => ({
            name: category.name,
            slug: category.slug,
            productType: category.productType,
            requiresGrind: category.requiresGrind,
            isActive: category.isActive,
        }))
    );

    console.log("\n--- بررسی تطبیق دسته‌های قدیمی با دسته‌های دیتابیس ---");

    const categoryBySlug = new Map(
        categories.map((category) => [category.slug, category])
    );

    const mappingReport = expectedCategories.map((expected) => {
        const category = categoryBySlug.get(expected.slug);

        return {
            oldName: expected.oldName,
            expectedSlug: expected.slug,
            found: Boolean(category),
            databaseName: category?.name ?? "-",
        };
    });

    console.table(mappingReport);

    const unknownProductCategories = categoryGroups.filter(
        (item) =>
            item._id.type !== "string" ||
            !expectedCategories.some(
                (expected) => expected.oldName === item._id.value
            )
    );

    const missingCategories = mappingReport.filter(
        (item) => !item.found
    );

    console.log("\n========== نتیجه بررسی ==========");

    console.log(
        `تعداد مقادیر غیرمنتظره در محصولات: ${unknownProductCategories.length}`
    );

    console.log(
        `تعداد دسته‌های مورد انتظار که در دیتابیس وجود ندارند: ${missingCategories.length}`
    );

    if (unknownProductCategories.length || missingCategories.length) {
        console.log("\nقبل از مهاجرت باید موارد بالا بررسی شوند.");
    } else {
        console.log("\nتطبیق اولیه دسته‌ها بدون مغایرت است.");
    }
}

auditProductCategories()
    .catch((error) => {
        console.error("\nخطا در بررسی دیتابیس:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
