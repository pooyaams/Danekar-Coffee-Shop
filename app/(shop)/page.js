import HomeHero from "@/components/templates/home/hero/HomeHero";
import Products from "@/components/templates/home/Products/Products";
import Features from "@/components/templates/home/features/Features";
import LastArticles from "@/components/templates/home/lastArticles/LastArticles";
import NewsLetter from "@/components/templates/home/newsLetter/NewsLetter";
import {getHeroData} from "@/lib/getHeroData";


export default async function HomePage() {

    const heroData = await getHeroData();


    return (
        <>
            <HomeHero data={heroData} />

            <Products />

            <Features />

            <LastArticles />

            <NewsLetter />
        </>
    );
}