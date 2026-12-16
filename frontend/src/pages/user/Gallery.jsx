import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
  AnimatePresence,
} from "framer-motion";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* STATIC DATA                                                         */
/* ------------------------------------------------------------------ */

const BASE_CATEGORIES = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

const CATEGORY_TA = {
  All: "அனைத்தும்",
  Wedding: "திருமணம்",
  Birthday: "பிறந்தநாள்",
  Corporate: "கார்ப்பரேட்",
  Reception: "வரவேற்பு",
  Family: "குடும்பம்",
  Catering: "விருந்து",
};

const PAGE_SIZE = 12;
const PHONE_DISPLAY = "94434 12661";
const PHONE_LINK = "tel:+919443412661";
const HERO_POSTER = "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80";
const HERO_VIDEO = "https://cdn.coverr.co/videos/coverr-a-wedding-ceremony-1571/1080p.mp4";
const EASE = [0.22, 1, 0.36, 1];

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */

const pad2 = (n) => String(n).padStart(2, "0");

/** "2024-02-10T00:00:00.000Z" -> "Feb 2024" */
const fmtDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};

const normalizeItem = (g, i) => {
  const images = (Array.isArray(g.images) && g.images.length ? g.images : [g.image]).filter(Boolean);
  return {
    id: g._id || g.id || `g-${i}`,
    images,
    title: g.title || "Untitled",
    description: g.description || "",
    category: g.category || "",
    meta: [g.category, fmtDate(g.eventDate), g.location].filter(Boolean).join(" · "),
  };
};

/** Left / right finger swipe. `swiped` stops the swipe from also counting as a tap. */
function useSwipe(onPrev, onNext) {
  const start = useRef(null);
  const swiped = useRef(false);

  return {
    swiped,
    handlers: {
      onTouchStart: (e) => {
        swiped.current = false;
        start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      },
      onTouchEnd: (e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.x;
        const dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          swiped.current = true;
          dx < 0 ? onNext() : onPrev();
        }
      },
    },
  };
}

/* ------------------------------------------------------------------ */
/* HOOKS                                                               */
/* ------------------------------------------------------------------ */

/** Live media-query match. */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener ? mql.addEventListener("change", onChange) : mql.addListener(onChange);
    return () =>
      mql.removeEventListener ? mql.removeEventListener("change", onChange) : mql.removeListener(onChange);
  }, [query]);

  return matches;
}

/** Plays the video only while it is on screen (saves mobile battery). */
function useVideoInView(ref, enabled) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true; // required by mobile browsers for autoplay

    if (!enabled) {
      video.pause();
      return;
    }

    const play = () => video.play()?.catch(() => {});
    if (!("IntersectionObserver" in window)) {
      play();
      return;
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : video.pause()), {
      threshold: 0.1,
    });
    io.observe(video);
    return () => io.disconnect();
  }, [ref, enabled]);
}

/* ------------------------------------------------------------------ */
/* SMALL LOCAL COMPONENTS                                              */
/* ------------------------------------------------------------------ */

/** Tamil text wrapper – applies a Tamil-capable font + good line-height. */
function Ta({ children, className = "", style, as: Tag = "span" }) {
  return (
    <Tag lang="ta" className={`hx-ta ${className}`} style={style}>
      {children}
    </Tag>
  );
}

/** Thin reading-progress bar at the very top. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 h-[3px] z-[60] pointer-events-none"
      style={{ scaleX, transformOrigin: "0% 50%", backgroundColor: "var(--accent, var(--fg))" }}
    />
  );
}

/** 3D tilt on mouse devices. Does nothing on touch or reduced motion. */
function TiltCard({ children, className = "" }) {
  const reduce = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const enabled = finePointer && !reduce;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(rawY, { stiffness: 180, damping: 18 });

  const onMove = (e) => {
    if (!enabled) return;
    const r = e.currentTarget.getBoundingClientRect();
    rawY.set(((e.clientX - r.left) / r.width - 0.5) * 8);
    rawX.set(((e.clientY - r.top) / r.height - 0.5) * -8);
  };

  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      className={className}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={enabled ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
    >
      {children}
    </motion.div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
          className="hx-totop fixed z-40 left-4 sm:left-6 w-11 h-11 md:w-12 md:h-12 rounded-full border backdrop-blur flex items-center justify-center text-base"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg) 80%, transparent)",
            borderColor: "var(--border)",
            color: "var(--fg)",
          }}
        >
          ↑
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Phone-only sticky "Call / Plan" bar. Hides on the hero and near the footer. */
function MobileActionBar({ endRef }) {
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = endRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [endRef]);

  return (
    <AnimatePresence>
      {pastHero && !atEnd && (
        <motion.nav
          aria-label="Quick actions"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="hx-actionbar md:hidden fixed z-40 left-3 flex gap-2 p-1.5 rounded-full border backdrop-blur-md shadow-lg"
        >
          <a
            href={PHONE_LINK}
            className="hx-press flex-1 min-h-[44px] rounded-full flex items-center justify-center gap-2 text-sm font-semibold border"
            style={{ color: "var(--fg)", borderColor: "var(--border)" }}
          >
            <span aria-hidden="true">📞</span> Call
          </a>
          <Link
            to="/contact"
            className="hx-press flex-[1.4] min-h-[44px] rounded-full flex items-center justify-center text-sm font-semibold"
            style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}
          >
            Plan Event
          </Link>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* GALLERY CARD                                                        */
/* ------------------------------------------------------------------ */

function GalleryCard({ item, index, onStep, onOpen }) {
  const total = item.images.length;
  const multi = total > 1;
  const { swiped, handlers } = useSwipe(
    () => multi && onStep(-1),
    () => multi && onStep(1)
  );

  const open = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    onOpen();
  };

  const arrow =
    "hx-arrow hx-tap absolute top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 backdrop-blur text-white text-xl flex items-center justify-center transition-opacity";

  return (
    <div className="group relative">
      <TiltCard>
        <div className="aspect-[4/5] rounded-2xl overflow-hidden relative" style={{ touchAction: "pan-y" }} {...handlers}>
          <ZoomImage src={item.images[index]} alt={item.title} fit="contain" className="w-full h-full" />

          {/* Full-size button: works with tap, click and keyboard */}
          <button type="button" onClick={open} aria-label={`Open ${item.title}`} className="hx-tap absolute inset-0 z-10 cursor-pointer" />

          {multi && (
            <>
              <button type="button" aria-label="Previous photo" onClick={() => onStep(-1)} className={`${arrow} left-2`}>
                ‹
              </button>
              <button type="button" aria-label="Next photo" onClick={() => onStep(1)} className={`${arrow} right-2`}>
                ›
              </button>
              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/45 pointer-events-none"
                aria-hidden="true"
              >
                {total <= 7 ? (
                  item.images.map((_, i) => (
                    <span key={i} className={`h-1.5 rounded-full transition-all ${i === index ? "w-3 bg-white" : "w-1.5 bg-white/50"}`} />
                  ))
                ) : (
                  <span className="text-[11px] leading-none font-mono text-white">
                    {index + 1} / {total}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </TiltCard>

      <div className="mt-3" style={{ color: "var(--fg)" }}>
        <p className="font-display text-lg md:text-xl font-semibold leading-snug">{item.title}</p>
        {item.description && (
          <p className="text-sm mt-1 line-clamp-2" style={{ color: "var(--fg-muted)" }}>
            {item.description}
          </p>
        )}
        {item.meta && (
          <p className="text-[11px] uppercase tracking-widest font-mono mt-2" style={{ color: "var(--fg-muted)" }}>
            {item.meta}
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LIGHTBOX (full-screen viewer)                                       */
/* ------------------------------------------------------------------ */

function Lightbox({ item, index, onIndex, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const total = item.images.length;
  const step = useCallback((d) => total > 1 && onIndex((index + d + total) % total), [index, total, onIndex]);
  const { handlers } = useSwipe(
    () => step(-1),
    () => step(1)
  );

  // Lock page scroll, move focus into the viewer, and give it back on close
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll("button");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onClose]);

  const nav =
    "hx-tap absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 border border-white/25 text-white text-2xl flex items-center justify-center hover:bg-white hover:text-black transition-colors";

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-lenis-prevent
      className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col text-white px-3 md:px-12"
      style={{
        height: "100dvh",
        paddingTop: "calc(0.75rem + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="flex justify-between items-center gap-4 shrink-0">
        <span className="font-mono text-xs tracking-widest text-white/70">
          {pad2(index + 1)} / {pad2(total)}
        </span>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="hx-tap w-11 h-11 rounded-full border border-white/30 text-xl hover:bg-white/10 transition"
        >
          ✕
        </button>
      </div>

      {/* Main image: swipe on phones, arrows or keyboard on desktop */}
      <div className="relative flex-1 min-h-0 my-3" style={{ touchAction: "pan-y pinch-zoom" }} {...handlers}>
        <motion.img
          key={item.images[index]}
          src={item.images[index]}
          alt={item.title}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 m-auto max-w-full max-h-full object-contain rounded-lg"
        />
        {total > 1 && (
          <div onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={`${nav} left-0`}>
              ‹
            </button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className={`${nav} right-0`}>
              ›
            </button>
          </div>
        )}
      </div>

      <div className="shrink-0 w-full max-w-5xl mx-auto" onClick={(e) => e.stopPropagation()}>
        {total > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 hx-jump">
            {item.images.map((src, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={index === i}
                onClick={() => onIndex(i)}
                className={`shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-md overflow-hidden border-2 transition ${
                  index === i ? "border-[var(--accent)]" : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" loading="lazy" className="w-full h-full object-contain" style={{ backgroundColor: "rgba(255,255,255,0.08)" }} />
              </button>
            ))}
          </div>
        )}
        <p className="font-display text-xl md:text-2xl mt-2">{item.title}</p>
        {item.description && <p className="text-sm text-white/80 mt-1 line-clamp-3 max-w-2xl">{item.description}</p>}
        {item.meta && <p className="text-[11px] uppercase tracking-widest text-white/60 font-mono mt-2">{item.meta}</p>}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  // Which photo is showing in each card (shared with the viewer)
  const [cardIndex, setCardIndex] = useState({});

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const gridRef = useRef(null);
  const endRef = useRef(null);

  const reduceMotion = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
  const playVideo = !reduceMotion && !saveData;
  useVideoInView(videoRef, playVideo);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.2]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -60]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/gallery", { timeout: 8000 })
      .then((r) => {
        if (cancelled) return;
        if (!Array.isArray(r?.data)) throw new Error("Unexpected gallery response");
        setItems(r.data.map(normalizeItem).filter((g) => g.images.length));
      })
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // Usual categories, plus any new one that comes from the server
  const categories = ["All", ...new Set([...BASE_CATEGORIES, ...items.map((g) => g.category).filter(Boolean)])];
  const filtered = filter === "All" ? items : items.filter((g) => g.category === filter);
  const visible = filtered.slice(0, limit);
  const selected = items.find((g) => g.id === selectedId);

  const setIndex = useCallback((id, i) => setCardIndex((prev) => ({ ...prev, [id]: i })), []);
  const stepCard = (item, d) =>
    setCardIndex((prev) => ({
      ...prev,
      [item.id]: ((prev[item.id] || 0) + d + item.images.length) % item.images.length,
    }));
  const closeViewer = useCallback(() => setSelectedId(null), []);
  const viewerIndex = useCallback((i) => setIndex(selectedId, i), [selectedId, setIndex]);

  const chooseFilter = (c, e) => {
    setFilter(c);
    setLimit(PAGE_SIZE);
    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    // If the visitor is far down the grid, bring the new results into view
    const grid = gridRef.current;
    if (grid && grid.getBoundingClientRect().top < 0) {
      window.scrollTo({
        top: grid.getBoundingClientRect().top + window.scrollY - 150,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <div className="hx-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Noto+Sans+Tamil:wght@300;400;500;600;700&family=Noto+Serif+Tamil:wght@400;600;700&display=swap');

        /* ---------- Base ---------- */
        .hx-page {
          overflow-x: clip;
          max-width: 100%;
          font-family: 'Plus Jakarta Sans', 'Noto Sans Tamil', system-ui, sans-serif;
          word-spacing: normal;
          text-rendering: optimizeLegibility;
          -webkit-font-smoothing: antialiased;
        }
        .hx-page .font-display,
        .hx-page h1, .hx-page h2, .hx-page h3 {
          font-family: 'Playfair Display', 'Noto Serif Tamil', serif;
        }
        .hx-page h1, .hx-page h2, .hx-page h3 { text-wrap: balance; }
        .hx-page p { text-wrap: pretty; }
        .hx-page .text-center { text-wrap: balance; }

        /* ---------- Tamil text ---------- */
        .hx-ta {
          font-family: 'Noto Sans Tamil', 'Latha', 'Nirmala UI', system-ui, sans-serif;
          line-height: 1.65;
          letter-spacing: 0 !important;
          text-transform: none !important;
          word-break: normal;
          overflow-wrap: break-word;
        }
        :where(span.hx-ta) { font-size: 0.94em; vertical-align: baseline; }

        /* ---------- Titles ---------- */
        .hx-title {
          font-size: clamp(2.5rem, min(8vw + 0.5rem, 14svh), 8rem);
          line-height: 1.1;
          letter-spacing: -0.02em;
          padding-bottom: 0.08em;
        }
        .hx-title-md {
          font-size: clamp(1.75rem, 2.6vw + 0.8rem, 3.25rem);
          line-height: 1.25;
          letter-spacing: -0.01em;
        }
        .hx-heading {
          font-size: clamp(2rem, 5vw, 4rem);
          line-height: 1.18;
          letter-spacing: -0.02em;
        }
        .hx-page .label, .hx-page .font-mono { line-height: 1.6; }

        /* ---------- Layout ---------- */
        .hx-container {
          width: 100%;
          max-width: 1600px;
          margin-inline: auto;
          padding-inline: clamp(1.25rem, 4vw, 4rem);
        }
        .hx-section { padding-block: clamp(4rem, 9vw, 8rem); }
        .hx-hero { min-height: 75vh; min-height: max(75svh, 34rem); }

        /* ---------- Colour ---------- */
        .hx-accent-text {
          color: var(--fg);
          color: color-mix(in srgb, var(--accent, var(--fg)) 65%, var(--fg));
        }

        /* ---------- Buttons ---------- */
        .hx-btn {
          position: relative; overflow: hidden; isolation: isolate;
          display: inline-flex; align-items: center; justify-content: center;
          gap: .5rem; min-height: 52px; padding: .75rem 1.75rem;
          border-radius: 9999px; font-weight: 500; font-size: .9rem;
          line-height: 1.5; text-align: center;
          transition: all .5s cubic-bezier(.22,1,.36,1); white-space: nowrap;
        }
        .hx-btn:active, .hx-press:active { transform: scale(.97); }
        .hx-shine::after {
          content: ""; position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%);
          transform: translateX(-120%);
          animation: hx-shine 4.5s ease-in-out 2s infinite;
        }
        @keyframes hx-shine {
          0% { transform: translateX(-120%); }
          25%, 100% { transform: translateX(120%); }
        }
        .hx-btn-inverse {
          border: 1px solid color-mix(in srgb, var(--bg) 40%, transparent);
          color: var(--bg);
        }
        .hx-btn-inverse:hover { background-color: var(--bg); color: var(--fg); }
        @media (max-width: 480px) {
          .hx-btn {
            width: 100%; white-space: normal; flex-wrap: wrap;
            column-gap: .35rem; row-gap: 0; padding-inline: 1.25rem;
          }
        }
        .hx-tap { -webkit-tap-highlight-color: transparent; }

        /* ---------- Floating controls ---------- */
        .hx-totop { bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); }
        .hx-actionbar {
          right: 5.5rem; /* leaves room for the WhatsApp button */
          bottom: calc(.75rem + env(safe-area-inset-bottom, 0px));
          background: color-mix(in srgb, var(--bg) 88%, transparent);
          border-color: var(--border);
        }
        @media (max-width: 767px) {
          .hx-totop { bottom: calc(5rem + env(safe-area-inset-bottom, 0px)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hx-shine::after { animation: none; }
        }
        .hx-hero { min-height: max(70svh, 32rem); }
        .hx-jump { scrollbar-width: none; }
        .hx-jump::-webkit-scrollbar { display: none; }
              .hx-arrow { opacity: 0; }
        .group:hover .hx-arrow, .hx-arrow:focus-visible { opacity: 1; }
        @media (hover: none) { .hx-arrow { opacity: 1; } }
      `}</style>

      <div className="noise-overlay" />
      <ScrollProgress />
      <Navbar />

      {/* ================= VIDEO BANNER HERO ================= */}
      <section ref={heroRef} className="hx-hero relative isolate flex items-center justify-center overflow-hidden pt-28 pb-16">
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video
            ref={videoRef}
            autoPlay={playVideo}
            muted
            loop
            playsInline
            preload={playVideo ? "metadata" : "none"}
            poster={HERO_POSTER}
            aria-hidden="true"
            className="w-full h-full object-cover"
          >
            <source src={HERO_VIDEO} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <motion.div style={{ y: heroTextY }} className="hx-container relative z-10 text-center text-white">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="label mb-6 !text-white/85"
          >
            [ 01 ] Portfolio · <Ta>எங்கள் படைப்புகள்</Ta>
          </motion.p>

          <h1 aria-label="Moments we've crafted together.">
            <span aria-hidden="true" className="block">
              <SplitText text="Moments we've" as="span" className="hx-title block text-white" stagger={0.05} />
              <SplitText
                text="crafted together."
                as="span"
                className="hx-title block text-white italic font-light"
                stagger={0.05}
                delay={0.3}
              />
            </span>
          </h1>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}>
            <Ta as="p" className="mt-4 text-lg sm:text-xl md:text-2xl font-light text-white/85">
              ஒவ்வொரு படமும் ஒரு சந்தோஷமான நினைவு
            </Ta>
          </motion.div>
        </motion.div>
      </section>

      {/* ================= STICKY FILTER BAR ================= */}
      <section className="sticky top-[72px] z-30 backdrop-blur-md border-y border-[var(--border)]" style={{ backgroundColor: "var(--bg)" }}>
        <div role="group" aria-label="Filter photos" className="hx-container py-3 md:py-4 flex gap-2 overflow-x-auto hx-jump">
          {categories.map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={(e) => chooseFilter(c, e)}
                className="hx-tap hx-press shrink-0 min-h-[40px] px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-widest whitespace-nowrap transition-colors"
                style={{
                  color: active ? "var(--bg)" : "var(--fg)",
                  backgroundColor: active ? "var(--fg)" : "transparent",
                  borderColor: active ? "var(--fg)" : "var(--border)",
                }}
              >
                {c}
                {CATEGORY_TA[c] && (
                  <>
                    {" · "}
                    <Ta>{CATEGORY_TA[c]}</Ta>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* ================= PHOTO GRID ================= */}
      <section className="py-10 md:py-16 min-h-[60vh]" style={{ backgroundColor: "var(--bg)" }}>
        <div ref={gridRef} className="hx-container">
          {loading ? (
            <div aria-busy="true" aria-label="Loading photos" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="aspect-[4/5] rounded-2xl animate-pulse" style={{ backgroundColor: "var(--bg-soft)" }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-display text-2xl" style={{ color: "var(--fg)" }}>
                {failed ? "Photos couldn't load right now." : "No photos in this category yet."}
              </p>
              <Ta as="p" className="mt-2 text-lg" style={{ color: "var(--fg-muted)" }}>
                {failed ? "கொஞ்ச நேரம் கழித்து முயற்சி பண்ணுங்க" : "விரைவில் வருகிறது!"}
              </Ta>
              <a href={PHONE_LINK} className="hx-btn hx-tap border mt-8 text-[var(--fg)]" style={{ borderColor: "var(--border)" }}>
                <span aria-hidden="true">📞</span> {PHONE_DISPLAY}
              </a>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12">
                {visible.map((g, i) => (
                  <motion.div
                    key={g.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: (i % PAGE_SIZE) * 0.04, ease: EASE }}
                  >
                    <GalleryCard
                      item={g}
                      index={(cardIndex[g.id] || 0) % g.images.length}
                      onStep={(d) => stepCard(g, d)}
                      onOpen={() => setSelectedId(g.id)}
                    />
                  </motion.div>
                ))}
              </div>

              {filtered.length > visible.length && (
                <div className="mt-12 flex justify-center">
                  <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className="hx-btn hx-tap bg-[var(--fg)] text-[var(--bg)]">
                    Load more · <Ta>இன்னும் பாருங்க</Ta>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="hx-section text-center" style={{ backgroundColor: "var(--fg)" }}>
        <div className="hx-container">
          <Reveal>
            <h2 className="hx-heading" style={{ color: "var(--bg)" }}>
              Want moments like these?
            </h2>
            <Ta as="p" className="mt-3 text-xl md:text-2xl" style={{ color: "var(--bg)", opacity: 0.85 }}>
              உங்க விசேஷமும் இப்படி ஜொலிக்கட்டும்!
            </Ta>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 md:mt-10 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
              <Link to="/contact" className="hx-btn hx-shine bg-[var(--accent)] text-black">
                Plan Your Event · <Ta>பிளான் பண்ணலாம்</Ta>
              </Link>
              <a href={PHONE_LINK} className="hx-btn hx-btn-inverse hx-tap">
                <span aria-hidden="true">📞</span> {PHONE_DISPLAY}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= FULL-SCREEN VIEWER ================= */}
      <AnimatePresence>
        {selected && (
          <Lightbox
            item={selected}
            index={(cardIndex[selected.id] || 0) % selected.images.length}
            onIndex={viewerIndex}
            onClose={closeViewer}
          />
        )}
      </AnimatePresence>

      <BackToTop />
      <MobileActionBar endRef={endRef} />
      <WhatsAppFloat />
      <div ref={endRef}>
        <Footer />
      </div>
    </div>
  );
}