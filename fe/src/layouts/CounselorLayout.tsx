
import { Outlet } from 'react-router-dom';
import AppHeader from '@/components/layout/AppHeader';
// import Footer from '@/components/layout/Footer';
import mainBg from '@/assets/main-bg.jpg';

export default function CounselorLayout() {
    return (
        <div className="h-screen flex flex-col relative overflow-hidden">
            {/* Full-screen Fixed Background */}
            <div
                className="fixed inset-0 bg-cover bg-center bg-no-repeat -z-10"
                style={{ backgroundImage: `url(${mainBg})` }}
            />

            {/* AppHeader */}
            <AppHeader />

            <main className="flex-1 flex flex-col relative overflow-hidden">
                <Outlet />
            </main>

            {/* <Footer /> */}
        </div>
    );
}

