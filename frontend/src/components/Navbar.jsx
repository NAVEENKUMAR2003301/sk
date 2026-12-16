// import { Link, useLocation } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import Logo from "./Logo";
// import ThemeToggle from "./ThemeToggle";

// const links = [
//   { to: "/", label: "Home" },
//   { to: "/about", label: "About" },
//   { to: "/services", label: "Services" },
//   { to: "/gallery", label: "Work" },
//   { to: "/contact", label: "Contact" },
// ];

// export default function Navbar() {
//   const [open, setOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const { pathname } = useLocation();

//   useEffect(() => {
//     const onScroll = () => setScrolled(window.scrollY > 30);
//     window.addEventListener("scroll", onScroll);
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   return (
//     <motion.header
//       initial={{ y: -80 }}
//       animate={{ y: 0 }}
//       transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
//       className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
//         scrolled
//           ? "backdrop-blur-xl border-b py-3 shadow-sm"
//           : "py-5 border-b border-transparent bg-gradient-to-b from-black/60 to-transparent"
//       }`}
//       style={{
//         backgroundColor: scrolled ? "var(--bg)" : "transparent",
//         borderColor: scrolled ? "var(--border)" : "transparent",
//         opacity: scrolled ? 0.95 : 1,
//       }}
//     >
//       <div className="container-fluid flex justify-between items-center">
//         <Logo size="md" />

//         <nav className="hidden md:flex items-center gap-8">
//           {links.map((l) => (
//             <Link
//               key={l.to}
//               to={l.to}
//               className={`relative text-sm font-medium link-underline transition-colors ${
//                 scrolled ? "" : "text-white/90 hover:text-white"
//               }`}
//               style={scrolled ? { color: "var(--fg)" } : {}}
//             >
//               {l.label}
//             </Link>
//           ))}
          
//           {/* Theme Toggle - adjusted color for transparent state */}
//           <div className={scrolled ? "" : "text-white"}>
//             <ThemeToggle />
//           </div>

//           <Link
//             to="/contact"
//             className={`text-xs !py-2.5 !px-5 transition-all duration-300 ${
//               scrolled 
//                 ? "btn-primary" 
//                 : "inline-flex items-center justify-center rounded-full font-medium bg-white text-black hover:bg-[var(--accent)] hover:text-black"
//             }`}
//             data-cursor="Hire"
//           >
//             Plan Event →
//           </Link>
//         </nav>

//         {/* Mobile Menu Toggle */}
//         <div className="md:hidden flex items-center gap-3">
//           <div className={scrolled ? "" : "text-white"}>
//              <ThemeToggle />
//           </div>
//           <button
//             onClick={() => setOpen(!open)}
//             className={`w-10 h-10 flex flex-col items-center justify-center gap-1.5 ${
//               scrolled ? "" : "text-white"
//             }`}
//             style={scrolled ? { color: "var(--fg)" } : {}}
//             aria-label="Menu"
//           >
//             <span
//               className={`w-6 h-px transition-transform duration-300 ${
//                 open ? "rotate-45 translate-y-[3px]" : ""
//               }`}
//               style={{ backgroundColor: scrolled ? "var(--fg)" : "white" }}
//             />
//             <span
//               className={`w-6 h-px transition-transform duration-300 ${
//                 open ? "-rotate-45 -translate-y-[3px]" : ""
//               }`}
//               style={{ backgroundColor: scrolled ? "var(--fg)" : "white" }}
//             />
//           </button>
//         </div>
//       </div>

//       {/* Mobile Dropdown */}
//       <AnimatePresence>
//         {open && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: "auto", opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
//             className="md:hidden overflow-hidden border-t"
//             style={{
//               backgroundColor: "var(--bg)",
//               borderColor: "var(--border)",
//             }}
//           >
//             <div className="px-6 py-6 flex flex-col gap-4">
//               {links.map((l) => (
//                 <Link
//                   key={l.to}
//                   to={l.to}
//                   onClick={() => setOpen(false)}
//                   className="font-display text-2xl font-semibold"
//                   style={{ color: "var(--fg)" }}
//                 >
//                   {l.label}
//                 </Link>
//               ))}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.header>
//   );
// }

import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const links = [
  { to: "/", label: "Home" },
  {
    label: "About",
    to: "/about",
    children: [
      { to: "/about", label: "About Us" },
      { to: "/about/team", label: "About Team" },
    ],
  },
  { to: "/services", label: "Services" },
  { to: "/gallery", label: "Work" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  // mobile: which dropdown section is expanded (null = none)
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // when the mobile menu closes, also collapse any expanded section
  useEffect(() => {
    if (!open) setMobileExpanded(null);
  }, [open]);

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-xl border-b py-3 shadow-sm"
          : "py-5 border-b border-transparent bg-gradient-to-b from-black/60 to-transparent"
      }`}
      style={{
        backgroundColor: scrolled ? "var(--bg)" : "transparent",
        borderColor: scrolled ? "var(--border)" : "transparent",
        opacity: scrolled ? 0.95 : 1,
      }}
    >
      <div className="container-fluid flex justify-between items-center">
        <Logo size="md" />

        {/* ================= DESKTOP NAV ================= */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => {
            // ---------- Item WITH dropdown (About) ----------
            if (l.children) {
              return (
                <div
                  key={l.label}
                  className="relative"
                  onMouseEnter={() => setHovered(l.label)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Link
                    to={l.to}
                    onClick={() => setHovered(null)}
                    className={`relative text-sm font-medium link-underline transition-colors inline-flex items-center gap-1 ${
                      scrolled ? "" : "text-white/90 hover:text-white"
                    }`}
                    style={scrolled ? { color: "var(--fg)" } : {}}
                  >
                    {l.label}
                    <motion.span
                      animate={{ rotate: hovered === l.label ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-[10px] opacity-70"
                    >
                      ▾
                    </motion.span>
                  </Link>

                  <AnimatePresence>
                    {hovered === l.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-1/2 -translate-x-1/2 top-full pt-3 min-w-[180px] z-50"
                      >
                        <div
                          className="rounded-xl border shadow-xl overflow-hidden"
                          style={{
                            backgroundColor: "var(--bg)",
                            borderColor: "var(--border)",
                          }}
                        >
                          {l.children.map((c) => (
                            <Link
                              key={c.to}
                              to={c.to}
                              onClick={() => setHovered(null)}
                              className={`block px-5 py-3 text-sm font-medium transition-opacity ${
                                pathname === c.to
                                  ? "opacity-100"
                                  : "opacity-75 hover:opacity-100"
                              }`}
                              style={{ color: "var(--fg)" }}
                            >
                              {c.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            // ---------- Normal link ----------
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative text-sm font-medium link-underline transition-colors ${
                  scrolled ? "" : "text-white/90 hover:text-white"
                }`}
                style={scrolled ? { color: "var(--fg)" } : {}}
              >
                {l.label}
              </Link>
            );
          })}

          {/* Theme Toggle - adjusted color for transparent state */}
          <div className={scrolled ? "" : "text-white"}>
            <ThemeToggle />
          </div>

          <Link
            to="/contact"
            className={`text-xs !py-2.5 !px-5 transition-all duration-300 ${
              scrolled
                ? "btn-primary"
                : "inline-flex items-center justify-center rounded-full font-medium bg-white text-black hover:bg-[var(--accent)] hover:text-black"
            }`}
            data-cursor="Hire"
          >
            Plan Event →
          </Link>
        </nav>

        {/* ================= MOBILE MENU TOGGLE ================= */}
        <div className="md:hidden flex items-center gap-3">
          <div className={scrolled ? "" : "text-white"}>
            <ThemeToggle />
          </div>
          <button
            onClick={() => setOpen(!open)}
            className={`w-10 h-10 flex flex-col items-center justify-center gap-1.5 ${
              scrolled ? "" : "text-white"
            }`}
            style={scrolled ? { color: "var(--fg)" } : {}}
            aria-label="Menu"
          >
            <span
              className={`w-6 h-px transition-transform duration-300 ${
                open ? "rotate-45 translate-y-[3px]" : ""
              }`}
              style={{ backgroundColor: scrolled ? "var(--fg)" : "white" }}
            />
            <span
              className={`w-6 h-px transition-transform duration-300 ${
                open ? "-rotate-45 -translate-y-[3px]" : ""
              }`}
              style={{ backgroundColor: scrolled ? "var(--fg)" : "white" }}
            />
          </button>
        </div>
      </div>

      {/* ================= MOBILE DROPDOWN ================= */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
            className="md:hidden overflow-hidden border-t"
            style={{
              backgroundColor: "var(--bg)",
              borderColor: "var(--border)",
            }}
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {links.map((l) =>
                l.children ? (
                  <div key={l.label} className="flex flex-col">
                    {/* Tappable row - toggles the sub-links */}
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpanded((prev) =>
                          prev === l.label ? null : l.label
                        )
                      }
                      className="flex items-center justify-between font-display text-2xl font-semibold text-left"
                      style={{ color: "var(--fg)" }}
                      aria-expanded={mobileExpanded === l.label}
                    >
                      <span>{l.label}</span>
                      <motion.span
                        animate={{
                          rotate: mobileExpanded === l.label ? 180 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                        className="text-sm opacity-70"
                      >
                        ▾
                      </motion.span>
                    </button>

                    {/* Sub-links: hidden until toggled */}
                    <AnimatePresence initial={false}>
                      {mobileExpanded === l.label && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="pl-4 pt-3 flex flex-col gap-3">
                            {l.children.map((c) => (
                              <Link
                                key={c.to}
                                to={c.to}
                                onClick={() => {
                                  setOpen(false);
                                  setMobileExpanded(null);
                                }}
                                className="font-display text-xl font-medium"
                                style={{ color: "var(--fg)" }}
                              >
                                {c.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="font-display text-2xl font-semibold"
                    style={{ color: "var(--fg)" }}
                  >
                    {l.label}
                  </Link>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}