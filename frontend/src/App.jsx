import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import SmoothScroll from "./components/SmoothScroll";
import Cursor from "./components/Cursor";
import ScrollToTop from "./components/ScrollToTop";

import Home from "./pages/user/Home";
import About from "./pages/user/About";
import Team from "./pages/user/Team";
import Services from "./pages/user/Services";
import Gallery from "./pages/user/Gallery";
import Contact from "./pages/user/Contact";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import EventsAdmin from "./pages/admin/EventsAdmin";
import GalleryAdmin from "./pages/admin/GalleryAdmin";
import ServicesAdmin from "./pages/admin/ServicesAdmin";
import EnquiriesAdmin from "./pages/admin/EnquiriesAdmin";
import TestimonialsAdmin from "./pages/admin/TestimonialsAdmin";
import TeamAdmin from "./pages/admin/TeamAdmin";
import MahalsAdmin from "./pages/admin/MahalsAdmin";

const Protected = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/admin/login" replace />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <ScrollToTop />
          <Toaster position="top-right" />
          <Cursor />
          <SmoothScroll>
            <div className="relative overflow-hidden">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/about/team" element={<Team />} />
                <Route path="/services" element={<Services />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/contact" element={<Contact />} />

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <Protected>
                      <AdminLayout />
                    </Protected>
                  }
                >
                  <Route index element={<Dashboard />} />
                  <Route path="events" element={<EventsAdmin />} />
                  <Route path="gallery" element={<GalleryAdmin />} />
                  <Route path="services" element={<ServicesAdmin />} />
                  <Route path="enquiries" element={<EnquiriesAdmin />} />
                  <Route path="testimonials" element={<TestimonialsAdmin />} />
                  <Route path="team" element={<TeamAdmin />} />
                  <Route path="mahals" element={<MahalsAdmin />} />
                </Route>
              </Routes>
            </div>
          </SmoothScroll>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}


