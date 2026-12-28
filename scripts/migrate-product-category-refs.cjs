
require("dotenv").config({ path: ".env.local" });

if (!process.env.MONGODB_URI) {
    require("dotenv").config();
}

const mongoose = require("mongoose");

const CATEGORY_MAPPING = {
    "اسپرسو": "espresso",
    "دان کامل": "whole-bean",
    "آسیاب‌شده": "ground-coffee",
    "کپسول": "capsule",
    "لوازم دم‌آوری": "brewing-equipment",
};

async function migrate() {
    const shouldExecute = process.argv.includes("--execute");

    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI در فایل‌های محیطی پیدا نشد.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const db = mongoose.connection.db;
    const categoriesCollection = db.collection("categories");
    const productsCollection = db.collection("products");

    const categories = await categoriesCollection
        .find({
            slug: { $in: Object.values(CATEGORY_MAPPING) },
        })
        .toArray();

    const categoryBySlug = new Map(
        categories.map((category) => [category.slug, category])
    );

    const missingSlugs = Object.values(CATEGORY_MAPPING).filter(
        (slug) => !categoryBySlug.has(slug)
    );

    if (missingSlugs.length) {
        throw new Error(
            `این دسته‌بندی‌ها در دیتابیس پیدا نشدند: ${missingSlugs.join(", ")}`
        );
    }

    const products = await productsCollection.find({}).toArray();

    const stats = {
        total: products.length,
        ready: 0,
        alreadyLinked: 0,
        unknownCategory: 0,
        conflicts: 0,
    };

    const operations = [];
    const problems = [];

    for (const product of products) {
        const oldCategoryName = product.category;
        const slug = CATEGORY_MAPPING[oldCategoryName];
        const category = categoryBySlug.get(slug);

        if (!slug || !category) {
            stats.unknownCategory++;
            problems.push({
                product: product.name,
                category: oldCategoryName,
                issue: "دسته‌بندی متناظر پیدا نشد.",
            });
            continue;
        }

        if (product.categoryRef != null) {
            if (product.categoryRef.equals(category._id)) {
                stats.alreadyLinked++;
            } else {
                stats.conflicts++;
                problems.push({
                    product: product.name,
                    category: oldCategoryName,
                    issue: "categoryRef از قبل به دسته دیگری متصل است.",
                });
            }

            continue;
        }

        stats.ready++;

        operations.push({
            updateOne: {
                filter: {
                    _id: product._id,
                    category: oldCategoryName,
                    $or: [
                        { categoryRef: { $exists: false } },
                        { categoryRef: null },
                    ],
                },
                update: {
                    $set: {
                        categoryRef: category._id,
                    },
                },
            },
        });
    }

    console.log("\nگزارش مهاجرت:");
    console.table(stats);

    if (problems.length) {
        console.log("\nموارد نیازمند بررسی:");
        console.table(problems);
    }

    if (stats.conflicts || stats.unknownCategory) {
        throw new Error(
            "به دلیل وجود موارد نامعتبر، عملیات متوقف شد."
        );
    }

    if (!shouldExecute) {
        console.log(
            "\nحالت آزمایشی: هیچ تغییری در دیتابیس انجام نشد."
        );
        console.log(
            "برای اجرای واقعی، آرگومان --execute را اضافه کن."
        );
        return;
    }

    if (!operations.length) {
        console.log("\nهمه محصولات از قبل متصل هستند.");
        return;
    }

    const result = await productsCollection.bulkWrite(
        operations,
        { ordered: true }
    );

    console.log("\nنتیجه اجرای واقعی:");
    console.log({
        matched: result.matchedCount,
        modified: result.modifiedCount,
    });
}

migrate()
    .catch((error) => {
        console.error("\nخطای مهاجرت:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
