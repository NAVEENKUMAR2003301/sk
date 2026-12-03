import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/ThemeToggle";

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 font-medium text-sm ${
      isActive
        ? "bg-[var(--accent)] text-black shadow-md"
        : "text-[var(--fg-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--fg)]"
    }`;

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--bg)" }}>
      <aside className="w-64 border-r flex flex-col" style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}>
        <div className="p-6 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center font-display font-bold text-black text-xs">
              SK
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-tight" style={{ color: "var(--fg)" }}>Admin</p>
              <p className="text-[9px] uppercase tracking-widest font-mono" style={{ color: "var(--fg-muted)" }}>Control Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavLink to="/admin" end className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            Dashboard
          </NavLink>
          <NavLink to="/admin/events" className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            Events
          </NavLink>
          <NavLink to="/admin/gallery" className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            Gallery
          </NavLink>
          <NavLink to="/admin/services" className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
            Services
          </NavLink>
          <NavLink to="/admin/enquiries" className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            Enquiries
          </NavLink>
          <NavLink to="/admin/testimonials" className={linkClass}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            Testimonials
          </NavLink>
        </nav>

        <div className="p-4 border-t space-y-4" style={{ borderColor: "var(--border)" }}>
          <div className="flex justify-between items-center px-2">
            <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--fg-muted)" }}>Theme</span>
            <ThemeToggle />
          </div>
          <button
            onClick={() => { logout(); nav("/admin/login"); }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-colors text-sm font-medium border"
            style={{ borderColor: "var(--border)", color: "var(--fg)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6 md:p-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-6xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}