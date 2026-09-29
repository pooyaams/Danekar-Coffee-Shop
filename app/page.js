import HomeHero from "@/components/templates/home/hero/HomeHero";
import RecommendedProducts from "@/components/templates/home/recommendedProducts/RecommendedProducts";
import Features from "@/components/templates/home/features/Features";
import LastArticles from "@/components/templates/home/lastArticles/LastArticles";
import NewsLetter from "@/components/templates/home/newsLetter/NewsLetter";


export default function HomePage() {

    return (
        <>

            <HomeHero />

            <RecommendedProducts />

            <Features />

            <LastArticles />

            <NewsLetter />

        </>
    );
}