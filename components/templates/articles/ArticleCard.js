"use client"
import React from 'react';
import Link from "next/link";
import Image from "next/image";

function ArticleCard({ article }) {
    return (
        <article className="rounded-2xl overflow-hidden block bg-surface border border-border">
            <Link href={`/articles/${article.slug}`}>
                <Image src={article.image} alt={article.title} width={500} height={280} className="w-full h-40 object-cover"/>
            </Link>
            <div className="p-4">
                <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                        {article.category}
                </span>
                <h3 className="font-bold text-sm md:text-base mt-3 leading-snug text-text">
                    <Link href={`/articles/${article.slug}`}>
                        {article.title}
                    </Link>
                </h3>
                <p className="text-xs mt-1.5 text-text-soft line-clamp-2">{article.excerpt}</p>
                <div className="flex items-center gap-2 text-[11px] text-text-soft mt-3">
                    <span>{(new Date(article.publishedAt)).toLocaleDateString("fa-IR")}</span>
                    <span>·</span>
                    <span>{article.readingTime} دقیقه مطالعه </span>
                </div>
            </div>
        </article>
    );
}

export default ArticleCard;