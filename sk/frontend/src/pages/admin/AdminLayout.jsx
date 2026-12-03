import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  const link = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
      isActive
        ? "bg-gold text-navy shadow-md"
        : "text-white/70 hover:bg-white/5 hover:text-gold"
    }`;

  return (
    <div className="min-h-screen flex bg-cream">
      <aside className="w-64 bg-navy text-white p-5 flex flex-col shadow-lift">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-full bg-gold-shine flex items-center justify-center font-display font-bold text-navy">
            SK
          </div>
          <div>
            <p className="font-display text-lg text-white">S.K Admin</p>
            <p className="text-[10px] uppercase tracking-widest text-gold">
              Dashboard
            </p>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <NavLink to="/admin" end className={link}>📊 <span>Dashboard</span></NavLink>
          <NavLink to="/admin/events" className={link}>🖼️ <span>Events</span></NavLink>
          <NavLink to="/admin/enquiries" className={link}>📩 <span>Enquiries</span></NavLink>
          <NavLink to="/admin/testimonials" className={link}>⭐ <span>Testimonials</span></NavLink>
        </nav>

        <button
          onClick={() => {
            logout();
            nav("/admin/login");
          }}
          className="mt-4 bg-crimson/90 hover:bg-crimson py-2.5 rounded-xl font-semibold text-sm"
        >
          Logout
        </button>
      </aside>

      <main className="flex-1 p-6 lg:p-10 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}