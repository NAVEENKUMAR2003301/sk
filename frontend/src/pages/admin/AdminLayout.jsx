import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/ThemeToggle";

const Icon = ({ children }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    {children}
  </svg>
);

const NAV = [
  {
    to: "/admin",
    label: "Dashboard",
    end: true,
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
      </>
    ),
  },
  {
    to: "/admin/events",
    label: "Events",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
      </>
    ),
  },
  {
    to: "/admin/gallery",
    label: "Gallery",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
      </>
    ),
  },
  {
    to: "/admin/services",
    label: "Services",
    icon: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>,
  },
  {
    to: "/admin/enquiries",
    label: "Enquiries",
    icon: (
      <>
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
        <polyline points="22,6 12,13 2,6"></polyline>
      </>
    ),
  },
  {
    to: "/admin/testimonials",
    label: "Testimonials",
    icon: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>,
  },
  {
    to: "/admin/team",
    label: "Team",
    icon: (
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </>
    ),
  },
  {
    to: "/admin/mahals",
    label: "Mahals",
    icon: (
      <>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </>
    ),
  },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false); // mobile / tablet drawer

  const close = () => setOpen(false);

  // Close the drawer whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Lock page scroll while the drawer is open + close on Esc / when resized to desktop
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : prev;

    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 font-medium text-sm ${
      isActive
        ? "bg-[var(--accent)] text-black shadow-md"
        : "text-[var(--fg-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--fg)]"
    }`;

  const Brand = () => (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center font-display font-bold text-black text-xs">
        SK
      </div>
      <div>
        <p className="font-display font-bold text-lg leading-tight" style={{ color: "var(--fg)" }}>Admin</p>
        <p className="text-[9px] uppercase tracking-widest font-mono" style={{ color: "var(--fg-muted)" }}>Control Panel</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--bg)" }}>
      {/* ===== Mobile / tablet top bar ===== */}
      <header
        className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 px-4 sm:px-6 flex items-center justify-between border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg) 90%, transparent)",
          borderColor: "var(--border)",
        }}
      >
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="w-11 h-11 rounded-xl border flex items-center justify-center"
          style={{ borderColor: "var(--border)", color: "var(--fg)" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </header>

      {/* ===== Backdrop (mobile / tablet) ===== */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* ===== Sidebar: drawer on mobile/tablet, sticky column on desktop ===== */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shrink-0 flex flex-col border-r transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:max-w-none lg:z-30 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
      >
        <div
          className="p-6 border-b flex items-center justify-between"
          style={{ borderColor: "var(--border)" }}
        >
          <Brand />
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="lg:hidden w-10 h-10 rounded-xl border flex items-center justify-center"
            style={{ borderColor: "var(--border)", color: "var(--fg)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={close}>
              <Icon>{item.icon}</Icon>
              {item.label}
            </NavLink>
          ))}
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

      {/* ===== Main content ===== */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 pt-24 pb-10 lg:pt-10">
        <motion.div
          key={location.pathname}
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