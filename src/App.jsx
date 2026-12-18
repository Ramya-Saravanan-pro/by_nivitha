
import { useEffect } from "react";
import {
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";

import MainNavigation from "./components/layout/MainNavigation";
import MainFooter from "./components/layout/MainFooter";
import HomeHeroSection from "./components/home/HomeHeroSection";
import FeaturedThoughtSection from "./components/home/FeaturedThoughtSection";

import ThoughtsPage from "./pages/ThoughtsPage";
import ThoughtDetailPage from "./pages/ThoughtDetailPage";

import AdminLoginPage from "./components/admin/AdminLoginPage";
import ProtectedAdminRoute from "./components/admin/ProtectedAdminRoute";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminThoughtsPage from "./pages/admin/AdminThoughtsPage";
import ThoughtEditorPage from "./pages/admin/ThoughtEditorPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
}

function PublicLayout() {
  return (
    <>
      <MainNavigation />
      <Outlet />
    </>
  );
}

function HomePage() {
  return (
    <>
      <main>
        <HomeHeroSection />
        <FeaturedThoughtSection />
      </main>
      <MainFooter />
    </>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/thoughts" element={<ThoughtsPage />} />
          <Route path="/thoughts/:slug" element={<ThoughtDetailPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/thoughts"
            element={<AdminThoughtsPage />}
          />

          <Route
            path="/admin/thoughts/new"
            element={<ThoughtEditorPage />}
          />

          <Route
            path="/admin/thoughts/edit/:id"
            element={<ThoughtEditorPage />}
          />
        </Route>
      </Routes>
    </>
  );
}
