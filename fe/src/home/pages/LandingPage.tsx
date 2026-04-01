import AppHeader from "@/components/layout/AppHeader";
import FeatureButtons from "@/components/main/FeatureButtons";
import mainBg from "@/assets/main-bg.jpg";

export default function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})` }}
            />

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />

            {/* Content Wrapper */}
            <div className="relative flex flex-col min-h-screen z-10">
                <AppHeader />
                {/* 메인 콘텐츠 영역 */}
                <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8">
                    <FeatureButtons />
                </main>
            </div>
        </div>
    );
}
