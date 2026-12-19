import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import ZoomImage from "./ZoomImage";
import api from "../api/axios";

const isHttp = (u) => /^https?:\/\//i.test(u || "");

// admin's Google Maps link if there is one, otherwise a Google Maps search for name + address
const directionsUrl = (m) =>
  isHttp(m.mapLink)
    ? m.mapLink
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([m.name, m.address].filter(Boolean).join(", "))}`;

const telHref = (p) => "tel:" + String(p || "").replace(/[^\d+]/g, "");

const thumb = (url) =>
  url && url.includes("/upload/") ? url.replace("/upload/", "/upload/w_300,c_limit,f_auto,q_auto/") : url;

// true on laptops/desktops with a mouse (hover popover); false on phones/tablets (tap + bottom sheet)
function useHoverDevice() {
  const q = "(min-width: 768px) and (hover: hover)";
  const [v, setV] = useState(() => typeof window !== "undefined" && window.matchMedia?.(q).matches);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia(q);
    const on = () => setV(mql.matches);
    on();
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, []);
  return v;
}

function MahalCard({ m }) {
  return (
    <div className="flex gap-3 p-3 rounded-xl border" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
      {m.photo && (
        <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden">
          <ZoomImage src={thumb(m.photo)} alt={m.name} fit="contain" className="w-full h-full !rounded-lg" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h4 className="font-display font-semibold text-base leading-tight" style={{ color: "var(--fg)" }}>{m.name}</h4>
        {m.address && <p className="text-xs mt-1 leading-snug" style={{ color: "var(--fg-muted)" }}>{m.address}</p>}
        {m.capacity && (
          <p className="text-xs mt-1.5" style={{ color: "var(--fg)" }}>
            <span className="font-mono uppercase tracking-widest text-[0.6rem]" style={{ color: "var(--fg-muted)" }}>Capacity </span>
            {m.capacity}
          </p>
        )}
        {m.description && <p className="text-xs mt-1.5 line-clamp-2" style={{ color: "var(--fg-muted)" }}>{m.description}</p>}
        <div className="flex flex-wrap gap-2 mt-3">
          <a
            href={directionsUrl(m)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold"
            style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>
            Get directions
          </a>
          {m.phone && (
            <a href={telHref(m.phone)} className="inline-flex items-center px-3.5 py-2 rounded-full text-xs font-semibold border" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>
              Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

const Chevron = ({ open }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

/* The "Sudha House" badge on the Home hero. Hover (desktop) or tap (phone) shows the mahals. */
export default function MahalsBadge() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const hoverDevice = useHoverDevice();
  const timer = useRef(null);
  const wrap = useRef(null);

  useEffect(() => {
    api
      .get("/mahals", { timeout: 8000 })
      .then((r) => setList(Array.isArray(r.data) ? r.data : []))
      .catch(() => setList([]));
  }, []);

  const has = list.length > 0;
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hideSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 200); };
  const close = useCallback(() => setOpen(false), []);

  // Esc closes; clicking elsewhere closes the desktop popover; the phone sheet locks page scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && close();
    const onDown = (e) => hoverDevice && wrap.current && !wrap.current.contains(e.target) && close();
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    const prev = document.body.style.overflow;
    if (!hoverDevice) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      document.body.style.overflow = prev;
    };
  }, [open, hoverDevice, close]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const pill =
    "inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 backdrop-blur-md pl-2 pr-4 sm:pr-5 py-1.5";

  const inner = (
    <>
      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[var(--accent)] text-black font-display font-bold text-sm sm:text-base" aria-hidden="true">
        S
      </span>
      <span className="font-display font-semibold text-base sm:text-lg md:text-xl tracking-wide text-white">Sudha House</span>
      {has && (
        <span className="flex items-center gap-1.5 text-white/70">
          <span className="hidden sm:inline font-mono text-[0.6rem] uppercase tracking-widest">{list.length} {list.length === 1 ? "Mahal" : "Mahals"}</span>
          <Chevron open={open} />
        </span>
      )}
    </>
  );

  return (
    <motion.div
      ref={wrap}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.7 }}
      className="relative z-30 mb-5 md:mb-6 self-start"
      onMouseEnter={hoverDevice && has ? show : undefined}
      onMouseLeave={hoverDevice && has ? hideSoon : undefined}
    >
      {has ? (
        <button
          type="button"
          onClick={() => (open ? close() : show())}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Sudha House — show our mahals"
          className={`${pill} hx-tap cursor-pointer`}
        >
          {inner}
        </button>
      ) : (
        <div className={pill}>{inner}</div>
      )}

      {/* ---- desktop: hover popover ---- */}
      <AnimatePresence>
        {open && hoverDevice && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 top-full pt-3 w-[26rem] max-w-[92vw] z-40"
          >
            <div
              data-lenis-prevent
              role="dialog"
              aria-label="Our mahals"
              className="rounded-2xl border shadow-2xl p-3 max-h-[60vh] overflow-y-auto space-y-2.5"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
            >
              <p className="label px-1 pt-1" style={{ color: "var(--fg)" }}>[ Our Mahals · {list.length} ]</p>
              {list.map((m) => <MahalCard key={m._id} m={m} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- phone / tablet: bottom sheet (portal, so the hero's parallax doesn't move it) ---- */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && !hoverDevice && (
              <motion.div
                data-lenis-prevent
                className="fixed inset-0 z-[90] flex items-end justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={close} aria-hidden="true" />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Our mahals"
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 60, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                  className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl border p-4 pb-8"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <div className="flex items-center justify-between mb-4 pt-1">
                    <div>
                      <p className="label mb-1">[ Sudha House ]</p>
                      <h3 className="font-display font-bold text-2xl tracking-tight" style={{ color: "var(--fg)" }}>Our Mahals</h3>
                    </div>
                    <button type="button" onClick={close} aria-label="Close" className="w-11 h-11 rounded-full border flex items-center justify-center" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {list.map((m) => <MahalCard key={m._id} m={m} />)}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}
