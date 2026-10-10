import AuthHeader from "@/components/modules/AuthHeader";

export default function AuthLayout({children}) {
    return (
        <div>
            <AuthHeader/>

            {children}
        </div>
    );
}