import React from 'react';
import ArticleCard from "@/components/templates/articles/ArticleCard";
import {connectToDB} from "@/lib/mongodb";
import Article from "@/models/article";

async function LastArticles() {

    let lastArticles = [];

    try {
        await connectToDB();

        lastArticles = await Article.find({isPublished: true}).sort({publishedAt: -1}).limit(3).lean();

    }catch (e) {
        console.error("last articles error: ", e);
    }
    return (
        <section id="articles" className="max-w-7xl mx-auto px-5 md:px-8 py-16">
            <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-gold">مجله دانه‌کار</span>
                <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">آخرین مقالات</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {lastArticles.map((article) => (
                    <ArticleCard article={JSON.parse(JSON.stringify(article))} key={article._id} />
                ))}
            </div>
        </section>
    );
}

export default LastArticles;