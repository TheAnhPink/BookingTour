import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/adminLayout/AdminLayout';
import BongBongChatAi from './components/common/BongBongChatAi';

// Pages (Khách)
import Home from './pages/Home';
import TourList from './pages/TourList';
import Deals from './pages/Deals';
import TourDetail from './pages/TourDetail';
import BookingPage from './pages/BookingPage';
import CartPage from './pages/CartPage';
import AccountPage from './pages/AccountPage';
import PaymentQrPage from './pages/PaymentQrPage';
import Insight from './pages/Insight';

// Pages (7 Loại Tour - /loai-tour/...)
import TourTrongNuocPage from './pages/tour-style/TourTrongNuocPage';
import TourQuocTePage from './pages/tour-style/TourQuocTePage';
import TourNghiDuongPage from './pages/tour-style/TourNghiDuongPage';
import TourMaoHiemPage from './pages/tour-style/TourMaoHiemPage';
import TourVanHoaDiSanPage from './pages/tour-style/TourVanHoaDiSanPage';
import TourSinhThaiKhamPhaPage from './pages/tour-style/TourSinhThaiKhamPhaPage';
import TourHanhHuongTamLinhPage from './pages/tour-style/TourHanhHuongTamLinhPage';

// Pages (Travel Styles)
import ClassicTours from './pages/travelStyle/ClassicTours';
import SpotlightTours from './pages/travelStyle/SpotlightTours';
import CruiseTours from './pages/travelStyle/CruiseTours';
import FaithBasedTours from './pages/travelStyle/FaithBasedTours';
import SoloTravelTours from './pages/travelStyle/SoloTravelTours';

// Pages (Why Collette)
import WhyColletteOverview from './pages/whyCollette/WhyColletteOverview';
import OurValues from './pages/whyCollette/OurValues';
import SustainableTravel from './pages/whyCollette/SustainableTravel';

// Pages (Admin)
import AdminDashboard from './pages/admin/Dashboard';
import AdminTourManage from './pages/admin/TourManage';
import AdminOrderManage from './pages/admin/OrderManage';
import AdminPromotionManage from './pages/admin/PromotionManage';
import AdminUserManage from './pages/admin/UserManage';

function PublicLayout() {
    return (
        <>
            <Header />
            <main>
                <Outlet />
            </main>
            <Footer />
            <BongBongChatAi />
        </>
    );
}

function AdminRouteGuard() {
    const { user, loadingSession } = useAuth();

    if (loadingSession) {
        return <div style={{ padding: 24 }}>Đang kiểm tra phiên đăng nhập...</div>;
    }

    if (!user || user.vaiTro !== 'QUAN_TRI_VIEN') {
        return <Navigate to="/" replace />;
    }

    return <AdminLayout />;
}

function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (!hash) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
    }, [pathname, hash]);

    return null;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <ScrollToTop />
                <Routes>
                    {/* KHU VỰC KHÁCH HÀNG */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/find-your-tour" element={<TourList />} />
                        <Route path="/deals" element={<Deals />} />
                        <Route path="/tour/:maTour" element={<TourDetail />} />
                        <Route path="/booking/:id" element={<BookingPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/payment/:maDonHang" element={<PaymentQrPage />} />
                        <Route path="/payment-result" element={<PaymentQrPage />} />

                        {/* 7 TRANG LOẠI TOUR */}
                        <Route path="/loai-tour/tour-trong-nuoc" element={<TourTrongNuocPage />} />
                        <Route path="/loai-tour/tour-quoc-te" element={<TourQuocTePage />} />
                        <Route path="/loai-tour/tour-nghi-duong" element={<TourNghiDuongPage />} />
                        <Route path="/loai-tour/tour-mao-hiem" element={<TourMaoHiemPage />} />
                        <Route path="/loai-tour/tour-van-hoa-di-san" element={<TourVanHoaDiSanPage />} />
                        <Route path="/loai-tour/tour-sinh-thai-kham-pha" element={<TourSinhThaiKhamPhaPage />} />
                        <Route path="/loai-tour/tour-hanh-huong-tam-linh" element={<TourHanhHuongTamLinhPage />} />

                        <Route path="/travel-styles/classic-tours" element={<ClassicTours />} />
                        <Route path="/travel-styles/spotlight-tours" element={<SpotlightTours />} />
                        <Route path="/travel-styles/cruise-tours" element={<CruiseTours />} />
                        <Route path="/travel-styles/faith-based-travel" element={<FaithBasedTours />} />
                        <Route path="/travel-styles/solo-travel-tours" element={<SoloTravelTours />} />

                        <Route path="/why-collette" element={<WhyColletteOverview />} />
                        <Route path="/why-collette/our-values" element={<OurValues />} />
                        <Route path="/why-collette/sustainable-travel" element={<SustainableTravel />} />
                        <Route path="/insight" element={<Insight />} />
                    </Route>

                    {/* KHU VỰC ADMIN (Chỉ QUAN_TRI_VIEN mới vào được) */}
                    <Route path="/admin" element={<AdminRouteGuard />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="tours" element={<AdminTourManage />} />
                        <Route path="orders" element={<AdminOrderManage />} />
                        <Route path="promotions" element={<AdminPromotionManage />} />
                        <Route path="users" element={<AdminUserManage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}