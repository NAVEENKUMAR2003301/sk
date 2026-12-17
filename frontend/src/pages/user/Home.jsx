import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
  useReducedMotion,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import Magnetic from "../../components/Magnetic";
import Marquee from "../../components/Marquee";
import ParallaxVideo from "../../components/ParallaxVideo";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import TestimonialsSection from "../../components/TestimonialsSection";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* STATIC DATA  (English + தமிழ் + trendy Tanglish)                    */
/* Used as the design base AND as fallback when the API returns nothing */
/* ------------------------------------------------------------------ */

const STATIC_SERVICES = [
  {
    id: "01",
    title: "Wedding Planning",
    ta: "திருமண ஏற்பாடுகள்",
    desc: "Full-service planning, décor & coordination for your big day. Mudhal muhurtham mudhal mokka varai — we've got you.",
  },
  {
    id: "02",
    title: "Catering",
    ta: "விருந்து & சமையல்",
    desc: "South & North Indian, veg & non-veg multi-cuisine experiences. Saapadu semma ah irukkum!",
  },
  {
    id: "03",
    title: "Corporate Events",
    ta: "கார்ப்பரேட் நிகழ்வுகள்",
    desc: "Launches, meets, awards — executed flawlessly for your brand. Full-on professional, vera level.",
  },
  {
    id: "04",
    title: "Birthday & Family",
    ta: "பிறந்தநாள் & குடும்பம்",
    desc: "Themed celebrations for every milestone and family gathering. Ellarum kalandhukittu kondaadunga!",
  },
];

const SHOWCASE = [
  {
    img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=80",
    title: "Wedding Ceremonies",
    ta: "திருமண விழாக்கள்",
    category: "Wedding",
    year: "2024",
  },
  {
    img: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&q=80",
    title: "Stage & Floral Design",
    ta: "மேடை & மலர் அலங்காரம்",
    category: "Décor",
    year: "2024",
  },
  {
    img: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1400&q=80",
    title: "Birthday Celebrations",
    ta: "பிறந்தநாள் கொண்டாட்டம்",
    category: "Birthday",
    year: "2023",
  },
];

const STATS = [
  { value: 25, suffix: "+", label: "Years of experience", ta: "ஆண்டு அனுபவம்" },
  { value: 3000, suffix: "+", label: "Events delivered", ta: "நிகழ்ச்சிகள்" },
  { value: 500, suffix: "+", label: "Weddings hosted", ta: "திருமணங்கள்" },
  { value: 100, suffix: "%", label: "Client commitment", ta: "நம்பிக்கை" },
];

const PROCESS = [
  { n: "01", title: "Discover", ta: "கேட்போம்", desc: "We listen to your vision, budget, guest list and dates. Neenga sollunga, naanga kekkarom." },
  { n: "02", title: "Design", ta: "வடிவமைப்போம்", desc: "Concepts, décor, menus and a clear plan you can approve. Plan ready, vibe set." },
  { n: "03", title: "Deliver", ta: "நடத்துவோம்", desc: "A dedicated team handles every detail on the day. Ungalukku tension illa." },
  { n: "04", title: "Delight", ta: "கொண்டாடுவோம்", desc: "You enjoy the celebration — we take care of the rest. Full mass, full masala!" },
];

const FAQS = [
  {
    q: "How early should we book for a wedding?",
    ta: "கல்யாணத்துக்கு எவ்வளவு முன்னாடி புக் பண்ணனும்?",
    a: "Ideally 4–6 months ahead, especially for peak muhurtham dates. We can often accommodate shorter timelines — just call us, we'll make it work.",
  },
  {
    q: "Do you provide both veg and non-veg catering?",
    ta: "வெஜ், நான்-வெஜ் ரெண்டும் உண்டா?",
    a: "Yes! South & North Indian, veg and non-veg multi-cuisine menus, customised to your guest count and preferences.",
  },
  {
    q: "Can you plan events outside Trichy?",
    ta: "திருச்சிக்கு வெளியே நடத்துவீங்களா?",
    a: "Yes, we travel across Tamil Nadu. Share your venue and date and we'll confirm availability.",
  },
  {
    q: "Do you handle corporate events and small gatherings?",
    ta: "சின்ன நிகழ்ச்சிகளும் பண்ணுவீங்களா?",
    a: "Absolutely — from product launches and award nights to birthdays and family functions. Periya function aanalum sari, chinna function aanalum sari.",
  },
];

const PHONE_DISPLAY = "94434 12661";
const PHONE_LINK = "tel:+919443412661";
const HERO_POSTER = "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600&q=80";
const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&q=70";
const EASE = [0.22, 1, 0.36, 1];

/* ------------------------------------------------------------------ */
/* HELPERS (API data -> same shape as the static design data)          */
/* ------------------------------------------------------------------ */

const pad2 = (n) => String(n).padStart(2, "0");

const fmtDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};

/** Tamil titles matched by keyword, because the API only returns English titles. */
const TA_TITLES = [
  [/wedding|marriage/i, "திருமண ஏற்பாடுகள்"],
  [/cater|food|cuisine/i, "விருந்து & சமையல்"],
  [/corporate|business|launch|award/i, "கார்ப்பரேட் நிகழ்வுகள்"],
  [/birthday|family|party|baby|house/i, "பிறந்தநாள் & குடும்ப விழா"],
  [/engagement|betroth/i, "நிச்சயதார்த்தம்"],
  [/reception/i, "வரவேற்பு விழா"],
  [/decor|décor|stage|floral|flower/i, "மேடை & மலர் அலங்காரம்"],
];

const taFor = (title = "") => {
  const hit = TA_TITLES.find(([re]) => re.test(title));
  return hit ? hit[1] : "";
};

const normalizeService = (s, i) => ({
  id: s._id || s.id || `svc-${i}`,
  title: s.title || s.name || "Service",
  ta: s.ta || taFor(s.title || s.name),
  desc: s.desc || s.description || "",
});

const normalizeGalleryItem = (g, i) => ({
  id: g._id || g.id || `g-${i}`,
  img: g.img || g.images?.[0] || g.image || "",
  title: g.title || "Untitled",
  ta: g.ta || taFor(g.title),
  description: g.description || "",
  category: g.category || "",
  meta: [g.category, g.year || fmtDate(g.eventDate), g.location].filter(Boolean).join(" · "),
});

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

function CountUp({ to, suffix = "", duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setVal(to);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.max(0, Math.min((now - start) / (duration * 1000), 1));
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

function SafeImage({ src, alt, className }) {
  // fit="contain": show the WHOLE uploaded picture (never cropped), blurred copy fills the spare space
  return <ZoomImage src={src || FALLBACK_IMG} alt={alt} fit="contain" className={className} />;
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] rounded-sm" style={{ backgroundColor: "var(--bg-soft)" }} />
      <div className="mt-6 h-5 w-2/3 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
      <div className="mt-3 h-3 w-1/3 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
    </div>
  );
}

function ServicesLoading() {
  return (
    <section
      className="hx-section border-t"
      style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
    >
      <div className="hx-container">
        <div className="h-4 w-40 rounded animate-pulse mb-10" style={{ backgroundColor: "var(--bg-soft)" }} />
        <div className="grid sm:grid-cols-2 gap-10">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse">
              <div className="h-8 w-2/3 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
              <div className="mt-4 h-4 w-full rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
              <div className="mt-2 h-4 w-4/5 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
            </div>
          ))}
        </div>
      </div>
    </section>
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

/** Soft light that follows the pointer (also reacts to a finger tap). */
function SpotlightCard({ children, className = "" }) {
  const onMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div className={`hx-spot ${className}`} onPointerMove={onMove} onPointerDown={onMove}>
      {children}
    </div>
  );
}

function FaqItem({ item, open, onToggle, index }) {
  return (
    <div className="border-b" style={{ borderColor: "var(--border)" }}>
      <button
        type="button"
        id={`faq-button-${index}`}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`faq-panel-${index}`}
        className="hx-tap w-full flex items-center justify-between gap-4 sm:gap-6 py-6 md:py-8 text-left"
      >
        <span className="block min-w-0">
          <span
            className="block font-display text-lg sm:text-xl md:text-2xl font-semibold leading-snug"
            style={{ color: "var(--fg)" }}
          >
            {item.q}
          </span>
          <Ta className="block mt-1.5 text-sm md:text-base" style={{ color: "var(--fg-muted)" }}>
            {item.ta}
          </Ta>
        </span>
        <span
          className="shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-full border flex items-center justify-center text-lg transition-all duration-500"
          style={{
            borderColor: "var(--border)",
            color: open ? "var(--bg)" : "var(--fg)",
            backgroundColor: open ? "var(--fg)" : "transparent",
            transform: open ? "rotate(45deg)" : "rotate(0deg)",
          }}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`faq-panel-${index}`}
            role="region"
            aria-labelledby={`faq-button-${index}`}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <p
              className="pb-8 max-w-2xl text-base md:text-lg leading-relaxed"
              style={{ color: "var(--fg-muted)" }}
            >
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.7);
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
/* HORIZONTAL SCROLL (self-contained; replaces the old component)      */
/*  - panels sized in % of the sticky frame, never w-screen / 100vw    */
/*  - height + travel derive from the real item count                  */
/*  - no overflow:hidden on ancestors, so position:sticky keeps working */
/* ------------------------------------------------------------------ */

/**
 * position:sticky silently stops working when ANY ancestor (or html/body) has
 * overflow:hidden — a very common global "overflow-x:hidden" rule. The section
 * then scrolls away as a huge blank area instead of pinning. overflow:clip
 * looks identical but does not create a scroll container, so sticky works.
 * This swaps hidden -> clip on the ancestors while the section is mounted and
 * restores everything on unmount.
 */
function useStickyFix(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    const touched = [];
    let node = el.parentElement;

    while (node) {
      const cs = window.getComputedStyle(node);
      const hx = cs.overflowX === "hidden";
      const hy = cs.overflowY === "hidden";
      if (hx || hy) {
        const isRoot = node === document.body || node === document.documentElement;
        touched.push({ node, ox: node.style.overflowX, oy: node.style.overflowY });
        node.style.overflowX = hx ? "clip" : "visible";
        // never clip the Y axis of html/body: that would disable page scrolling
        node.style.overflowY = hy && !isRoot ? "clip" : "visible";
      }
      node = node.parentElement;
    }

    return () => {
      touched.forEach(({ node: n, ox, oy }) => {
        n.style.overflowX = ox;
        n.style.overflowY = oy;
      });
    };
  }, [ref]);
}

function HorizontalTrack({ items, renderItem }) {
  const sectionRef = useRef(null);
  useStickyFix(sectionRef);
  const count = Math.max(items.length, 1);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35, restDelta: 0.0005 });

  const x = useTransform(progress, [0, 1], ["0%", `-${((count - 1) / count) * 100}%`]);
  const bar = useTransform(progress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = count > 1 ? Math.min(count - 1, Math.max(0, Math.round(v * (count - 1)))) : 0;
    setActive((cur) => (cur === idx ? cur : idx));
  });

  const goTo = (i) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + i * window.innerHeight, behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Our services"
      style={{ height: `${count * 100}vh`, backgroundColor: "var(--bg)" }}
      className="relative"
    >
      {/* overflow: clip (not hidden) so keyboard focus can't shift the track */}
      <div className="sticky top-0 h-screen w-full" style={{ overflow: "clip" }}>
        <motion.div
          style={{ x, width: `${count * 100}%` }}
          className="flex h-full will-change-transform"
        >
          {items.map((item, i) => (
            <div
              key={item.id}
              style={{ width: `${100 / count}%` }}
              className="h-full shrink-0"
              onFocus={() => i !== active && goTo(i)}
            >
              {renderItem(item, i)}
            </div>
          ))}
        </motion.div>

        {count > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 whitespace-nowrap">
            <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
              {pad2(active + 1)} / {pad2(count)}
            </span>
            <div className="relative w-40 h-px" style={{ backgroundColor: "var(--border)" }}>
              <motion.div
                style={{ scaleX: bar, transformOrigin: "0% 50%", backgroundColor: "var(--fg)" }}
                className="absolute inset-0"
              />
            </div>
            <div className="flex items-center">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to service ${i + 1}`}
                  aria-current={active === i}
                  onClick={() => goTo(i)}
                  className="w-6 h-6 flex items-center justify-center"
                >
                  <span
                    className="block w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: "var(--fg)",
                      opacity: active === i ? 1 : 0.25,
                      transform: active === i ? "scale(1.3)" : "scale(1)",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [events, setEvents] = useState([]);
  const [apiServices, setApiServices] = useState([]);
  const [apiGallery, setApiGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);
  const [slide, setSlide] = useState(0);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const swipeRef = useRef(null);
  const endRef = useRef(null);

  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)"); // horizontal scroll only on lg+
  const isPhone = useMediaQuery("(max-width: 639px)"); // swipe gallery below sm
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
  const playVideo = !reduceMotion && !saveData;
  useVideoInView(videoRef, playVideo);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.15]);
  // Negative Y: text drifts UP while scrolling, so it can never slide down onto the bottom bar
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -60]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const scrollToAbout = useCallback(() => {
    const el = document.getElementById("about");
    if (el) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [reduceMotion]);

  /* ---- API (from first version): events + services + gallery ---- */
  useEffect(() => {
    let cancelled = false;
    // timeout: a slow server must not leave the page stuck on skeletons
    const load = (url) => api.get(url, { timeout: 8000 }).catch(() => ({ data: [] }));

    Promise.all([load("/events"), load("/services"), load("/gallery")]).then(([evRes, svRes, galRes]) => {
      if (cancelled) return;
      const asArray = (r) => (Array.isArray(r?.data) ? r.data : []);
      setEvents(asArray(evRes).slice(0, 3));
      setApiServices(asArray(svRes));
      setApiGallery(asArray(galRes));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // API data when available, otherwise the static design data
  const services = (apiServices.length ? apiServices : STATIC_SERVICES).map(normalizeService);
  const gallery = (apiGallery.length ? apiGallery : SHOWCASE).map(normalizeGalleryItem);

  const categories = ["All", ...Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)))];
  const activeFilter = categories.includes(filter) ? filter : "All";
  const filteredGallery =
    activeFilter === "All" ? gallery : gallery.filter((g) => g.category === activeFilter);
  const visibleGallery = filteredGallery.slice(0, 6);

  const chooseFilter = (c) => {
    setFilter(c);
    setSlide(0);
    swipeRef.current?.scrollTo({ left: 0 });
  };

  const onSwipe = () => {
    const el = swipeRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    setSlide(Math.round((el.scrollLeft / max) * (visibleGallery.length - 1)));
  };

  const toggleFaq = useCallback((i) => setOpenFaq((cur) => (cur === i ? -1 : i)), []);

  return (
    <div className="hx-page">
      {/* Page-scoped responsive + font + alignment helpers */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Noto+Sans+Tamil:wght@300;400;500;600;700&family=Noto+Serif+Tamil:wght@400;600;700&display=swap');

        /* ---------- Base ---------- */
        .hx-page {
          --hx-gutter: clamp(1.25rem, 4vw, 4rem);
          overflow-x: clip;
          max-width: 100%;
          /* Latin font first, Tamil font as fallback -> mixed lines share one baseline */
          font-family: 'Plus Jakarta Sans', 'Noto Sans Tamil', system-ui, sans-serif;
          word-spacing: normal;
          text-rendering: optimizeLegibility;
          -webkit-font-smoothing: antialiased;
        }

        /* Headings: elegant serif for English, matching serif for Tamil */
        .hx-page .font-display,
        .hx-page h1, .hx-page h2, .hx-page h3 {
          font-family: 'Playfair Display', 'Noto Serif Tamil', serif;
        }

        /* Balanced line breaks everywhere */
        .hx-page h1, .hx-page h2, .hx-page h3 { text-wrap: balance; }
        .hx-page p { text-wrap: pretty; }
        .hx-page .text-center { text-wrap: balance; }

        /* ---------- Tamil text ---------- */
        .hx-ta {
          font-family: 'Noto Sans Tamil', 'Latha', 'Nirmala UI', system-ui, sans-serif;
          line-height: 1.65;            /* Tamil needs more height than Latin */
          letter-spacing: 0 !important; /* tracking breaks Tamil conjuncts */
          text-transform: none !important;
          word-break: normal;
          overflow-wrap: break-word;
          font-feature-settings: "kern" 1;
        }
        /* Inline Tamil sits beside English: shrink slightly so both look same size.
           :where() has zero specificity, so text-sm / text-lg classes still win. */
        :where(span.hx-ta) { font-size: 0.94em; vertical-align: baseline; }

        /* Tamil inside headings uses the serif Tamil face */
        .hx-page h1 .hx-ta, .hx-page h2 .hx-ta, .hx-page h3 .hx-ta {
          font-family: 'Noto Serif Tamil', 'Noto Sans Tamil', serif;
        }

        /* ---------- Titles ---------- */
        .hx-title {
          font-size: clamp(2.5rem, 8.5vw + 0.5rem, 8.5rem);
          line-height: 1.08;            /* was 0.98: clipped descenders */
          letter-spacing: -0.02em;
          overflow-wrap: normal;        /* was "anywhere": split words mid-letter */
          word-break: normal;
          padding-bottom: 0.08em;
        }
        /* Hero title is also capped by viewport HEIGHT so short/landscape screens
           never push the buttons down into the bottom bar */
        .hx-hero-h .hx-title {
          font-size: clamp(2.25rem, min(8.5vw + 0.5rem, 15svh), 8.5rem);
        }
        .hx-title-md {
          font-size: clamp(1.5rem, 2.4vw + 0.6rem, 2.75rem);
          line-height: 1.35;
          letter-spacing: -0.01em;
        }
        .hx-heading {
          font-size: clamp(2rem, 5.5vw, 4.5rem);
          line-height: 1.15;
          letter-spacing: -0.02em;
        }
        .hx-marquee {
          font-size: clamp(2.5rem, 9vw, 8rem);
          line-height: 1.3;
          white-space: nowrap;
        }

        /* Small uppercase labels: tracking only on English */
        .hx-page .label, .hx-page .font-mono { line-height: 1.6; }

        /* ---------- Layout ---------- */
        .hx-container {
          width: 100%;
          max-width: 1600px;
          margin-inline: auto;
          padding-inline: var(--hx-gutter);
        }
        .hx-section { padding-block: clamp(4rem, 9vw, 8rem); }
        #about { scroll-margin-top: 4rem; }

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
        /* Light sweep across main buttons */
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
        /* Outline button on the inverted (CTA) section */
        .hx-btn-inverse {
          border: 1px solid color-mix(in srgb, var(--bg) 40%, transparent);
          color: var(--bg);
        }
        .hx-btn-inverse:hover { background-color: var(--bg); color: var(--fg); }
        @media (max-width: 480px) {
          .hx-btn { width: 100%; white-space: normal; flex-wrap: wrap; column-gap: .35rem; row-gap: 0; padding-inline: 1.25rem; }
          .hx-btn-row > * { width: 100%; }
        }

        .hx-hero-h { min-height: 100vh; min-height: 100svh; }
        .hx-tap { -webkit-tap-highlight-color: transparent; }

        .hx-chip {
          display: inline-flex; align-items: center; gap: .5rem;
          padding: .45rem 1rem; border-radius: 9999px;
          border: 1px solid rgba(255,255,255,.25);
          background: rgba(255,255,255,.08); backdrop-filter: blur(6px);
          font-size: .8rem; line-height: 1.5; color: #fff;
        }

        /* ---------- Spotlight cards ---------- */
        .hx-spot { position: relative; isolation: isolate; }
        .hx-spot::before {
          content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
          background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%),
            color-mix(in srgb, var(--accent, var(--fg)) 18%, transparent), transparent 70%);
          opacity: 0; transition: opacity .35s;
        }
        .hx-spot:hover::before, .hx-spot:active::before { opacity: 1; }

        /* ---------- Phone swipe gallery ---------- */
        @media (max-width: 639px) {
          .hx-swipe {
            overflow-x: auto;
            margin-inline: calc(-1 * var(--hx-gutter));
            padding-inline: var(--hx-gutter);
            scroll-padding-inline: var(--hx-gutter);
            scroll-snap-type: x mandatory;
            overscroll-behavior-x: contain;
            scrollbar-width: none;
          }
          .hx-swipe::-webkit-scrollbar { display: none; }
        }

        /* ---------- Floating controls (respect phone safe area) ---------- */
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

        @media (hover: none) { [data-cursor] { cursor: auto; } }
        @media (prefers-reduced-motion: reduce) {
          .hx-marquee-wrap * { animation-play-state: paused !important; }
          .hx-shine::after { animation: none; }
        }
      `}</style>

      <div className="noise-overlay" />
      <ScrollProgress />
      <Navbar />

      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        className="hx-hero-h relative isolate flex flex-col justify-between pt-28 sm:pt-32 md:pt-36 pb-6 md:pb-8 overflow-hidden"
      >
        <motion.div style={{ scale: heroScale }} className="absolute inset-0 -z-10">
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
            <source src="/14947123_1920_1080_50fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
        </motion.div>

        <motion.div
          style={{ y: heroTextY, opacity: heroTextOpacity }}
          className="hx-container flex-1 flex flex-col justify-center relative z-10 text-white pb-10 md:pb-14"
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mb-5 md:mb-6 inline-flex items-center gap-3 self-start rounded-full border border-white/25 bg-white/10 backdrop-blur-md pl-2 pr-4 sm:pr-5 py-1.5"
          >
            <span
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[var(--accent)] text-black font-display font-bold text-sm sm:text-base"
              aria-hidden="true"
            >
              S
            </span>
            <span className="font-display font-semibold text-base sm:text-lg md:text-xl tracking-wide text-white">
              Sudha House
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="label mb-5 md:mb-6 !text-white/80"
          >
            <Ta>வணக்கம் 🙏</Ta> · Namma Trichy, India — Since 1993
          </motion.p>

          <div className="max-w-[1400px]">
            {/* One h1 for SEO; screen readers get the label, animated words are visual only */}
            <h1 aria-label="We craft celebrations that people remember">
              <span aria-hidden="true" className="block">
                <SplitText
                  text="We craft celebrations"
                  as="span"
                  className="hx-title block text-white"
                  delay={0.4}
                  stagger={0.06}
                />
                <SplitText
                  text="that people remember"
                  as="span"
                  className="hx-title block text-white italic font-light"
                  delay={0.7}
                  stagger={0.06}
                />
              </span>
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
            className="mt-6 md:mt-8 flex flex-wrap gap-2 sm:gap-3"
          >
            <span className="hx-chip">
              <Ta>கொண்டாட்டம் வேற லெவல்</Ta> 🔥
            </span>
            <span className="hx-chip">Semma Vibe ✨</span>
            <span className="hx-chip">
              <Ta>திருமணம் · விருந்து · விழா</Ta>
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-5 md:mt-6 max-w-xl text-sm sm:text-base md:text-lg text-white/80 leading-relaxed"
          >
            Weddings, catering, corporate and family celebrations — planned and
            delivered end-to-end by Namma Trichy's most trusted event team.
            Ungal function, engal poruppu!
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="hx-btn-row relative z-20 mt-8 md:mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4"
          >
            <Magnetic>
              <Link
                to="/contact"
                className="hx-btn hx-shine bg-white text-black hover:bg-[var(--accent)] hover:text-black"
                data-cursor="Go"
              >
                Start Planning · <Ta>ஆரம்பிக்கலாமா?</Ta>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                to="/gallery"
                className="hx-btn border border-white/40 text-white hover:bg-white hover:text-black"
                data-cursor="See"
              >
                View Work · <Ta>பாருங்க</Ta>
              </Link>
            </Magnetic>
          </motion.div>
        </motion.div>

        <div className="hx-container relative z-0 shrink-0 mt-2">
          <div className="border-t border-white/20 pt-4 flex justify-between items-center gap-3 pr-16 sm:pr-20 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-white/70">
            <button
              type="button"
              onClick={scrollToAbout}
              aria-label="Scroll to about section"
              className="hx-tap uppercase tracking-widest py-2 hover:text-white transition-colors duration-300"
            >
              Scroll{" "}
              <motion.span
                className="inline-block"
                animate={reduceMotion ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              >
                ↓
              </motion.span>
            </button>
            <span className="hidden sm:inline">Weddings · Catering · Events</span>
            <span>© Sudha House</span>
          </div>
        </div>
      </section>

      {/* ================= INTRO / ABOUT ================= */}
      <section id="about" className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container">
          <Reveal>
            <p className="label mb-8 md:mb-12" style={{ color: "var(--fg-muted)" }}>
              [ 01 ] About · <Ta>எங்களைப் பற்றி</Ta>
            </p>
          </Reveal>

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-end">
            <div className="lg:col-span-8">
              <SplitText
                text="Based in Trichy, Tamil Nadu — we are a full-service event and catering company crafting memorable celebrations for over 25 years."
                as="p"
                className="hx-title-md"
                stagger={0.02}
                style={{ color: "var(--fg)" }}
              />
              <Reveal delay={0.3}>
                <Ta
                  as="p"
                  className="mt-6 md:mt-8 text-lg sm:text-xl md:text-2xl max-w-2xl"
                  style={{ color: "var(--fg-muted)" }}
                >
                  25 வருஷமா திருச்சியில் உங்க சந்தோஷத்தை கொண்டாட்டமா மாத்துறோம் — நம்பிக்கை, சுவை, அழகு எல்லாமே ஒரே இடத்துல.
                </Ta>
              </Reveal>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <Magnetic>
                <Link
                  to="/about"
                  className="hx-press group flex items-center justify-center gap-4 px-7 md:px-8 py-3.5 md:py-4 rounded-full border transition-all duration-500 text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)] w-full sm:w-auto"
                  style={{ borderColor: "var(--border)" }}
                  data-cursor="Read"
                >
                  <span className="font-medium text-sm">
                    Our Story · <Ta>நம்ம கதை</Ta>
                  </span>
                  <span className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center bg-[var(--bg-soft)] group-hover:bg-[var(--bg)] group-hover:text-[var(--fg)] transition-colors">
                    →
                  </span>
                </Link>
              </Magnetic>
            </div>
          </div>

          {/* Stats: 1px grid gap draws even dividers on every screen size */}
          <div
            className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-px border-y"
            style={{ backgroundColor: "var(--border)", borderColor: "var(--border)" }}
          >
            {STATS.map((s, i) => (
              <div key={s.label} style={{ backgroundColor: "var(--bg)" }}>
                <Reveal delay={i * 0.08}>
                  <div className="py-8 md:py-10 px-3 sm:px-6 lg:px-8 text-center lg:text-left">
                    <p
                      className="font-display font-bold leading-none"
                      style={{ color: "var(--fg)", fontSize: "clamp(2.25rem, 5vw, 4.5rem)" }}
                    >
                      <CountUp to={s.value} suffix={s.suffix} />
                    </p>
                    <p
                      className="mt-3 text-[11px] sm:text-xs uppercase tracking-widest font-mono"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      {s.label}
                    </p>
                    <Ta as="p" className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
                      {s.ta}
                    </Ta>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      {loading ? (
        <ServicesLoading />
      ) : isDesktop && !reduceMotion ? (
        <HorizontalTrack
          key={services.length /* remount if the count ever changes */}
          items={services}
          renderItem={(s, i) => {
            const num = pad2(i + 1);
            return (
              <div className="relative w-full h-full flex flex-col justify-center px-12 xl:px-24 pt-20 pb-20">
                <div
                  className="text-[18vw] font-display font-bold leading-none absolute top-10 left-8 xl:left-16 pointer-events-none select-none"
                  style={{ color: "var(--fg)", opacity: 0.04 }}
                  aria-hidden="true"
                >
                  {num}
                </div>

                <div className="relative max-w-3xl z-10">
                  <p className="label mb-[min(1.5rem,3vh)]" style={{ color: "var(--fg-muted)" }}>
                    Service {num} · <Ta>சேவை {num}</Ta>
                  </p>
                  <h3
                    className="hx-heading mb-3"
                    style={{ color: "var(--fg)", fontSize: "clamp(2rem, min(5.5vw, 9vh), 4.5rem)" }}
                  >
                    {s.title}
                  </h3>
                  {s.ta && (
                    <Ta as="p" className="hx-accent-text text-2xl xl:text-3xl mb-[min(2rem,3vh)] font-medium">
                      {s.ta}
                    </Ta>
                  )}
                  <p
                    className="leading-relaxed max-w-xl"
                    style={{ color: "var(--fg-muted)", fontSize: "clamp(1rem, 2.8vh, 1.5rem)" }}
                  >
                    {s.desc}
                  </p>
                  <div className="mt-[min(2.5rem,4vh)]">
                    <Link
                      to="/services"
                      className="link-underline text-sm font-medium"
                      style={{ color: "var(--fg)" }}
                    >
                      Explore Service → <Ta>மேலும் பாருங்க</Ta>
                    </Link>
                  </div>
                </div>
              </div>
            );
          }}
        />
      ) : (
        <section
          className="hx-section border-t"
          style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
        >
          <div className="hx-container">
            <Reveal>
              <p className="label mb-10 md:mb-14" style={{ color: "var(--fg-muted)" }}>
                What we do · <Ta>என்ன பண்றோம்</Ta>
              </p>
            </Reveal>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              {services.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.08} className="h-full">
                  <SpotlightCard className="h-full">
                    <Link
                      to="/services"
                      className="hx-tap hx-press group flex flex-col h-full p-6 md:p-8 rounded-2xl border transition-transform duration-300"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
                        {pad2(i + 1)}
                      </span>
                      <h3
                        className="mt-3 font-display font-semibold"
                        style={{
                          color: "var(--fg)",
                          fontSize: "clamp(1.6rem, 5vw, 2.5rem)",
                          lineHeight: 1.2,
                        }}
                      >
                        {s.title}
                      </h3>
                      {s.ta && (
                        <Ta as="p" className="hx-accent-text mt-2 text-lg md:text-xl font-medium">
                          {s.ta}
                        </Ta>
                      )}
                      <p
                        className="mt-4 text-base md:text-lg leading-relaxed max-w-md"
                        style={{ color: "var(--fg-muted)" }}
                      >
                        {s.desc}
                      </p>
                      <span
                        className="mt-auto pt-6 inline-flex items-center gap-2 text-sm font-medium"
                        style={{ color: "var(--fg)" }}
                      >
                        Explore Service
                        <span className="transition-transform duration-300 group-hover:translate-x-1 group-active:translate-x-1">
                          →
                        </span>
                      </span>
                    </Link>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= SHOWCASE (Inverted Colors) ================= */}
      <section className="hx-section" style={{ backgroundColor: "var(--fg)" }}>
        <div className="hx-container">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 sm:gap-6 mb-8 md:mb-12">
            <Reveal>
              <p className="label" style={{ color: "var(--bg)", opacity: 0.75 }}>
                [ 02 ] Selected Work · <Ta>எங்க வேலை</Ta>
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <Link
                to="/gallery"
                className="link-underline text-sm font-medium"
                style={{ color: "var(--bg)" }}
                data-cursor="See"
              >
                View all projects → <Ta>எல்லாத்தையும் பாருங்க</Ta>
              </Link>
            </Reveal>
          </div>

          {!loading && categories.length > 1 && (
            <div
              className="flex gap-2 overflow-x-auto pb-2 mb-8 md:mb-16 sm:flex-wrap"
              role="group"
              aria-label="Filter projects"
              style={{ scrollbarWidth: "none" }}
            >
              {categories.map((c) => {
                const active = activeFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseFilter(c)}
                    className="hx-tap hx-press shrink-0 min-h-[40px] px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-widest transition-colors duration-300"
                    style={{
                      color: active ? "var(--fg)" : "var(--bg)",
                      backgroundColor: active ? "var(--bg)" : "transparent",
                      borderColor: "color-mix(in srgb, var(--bg) 35%, transparent)",
                    }}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-8 lg:gap-12 opacity-30">
              {[0, 1, 2].map((n) => (
                <SkeletonCard key={n} />
              ))}
            </div>
          ) : (
            <>
              <div ref={swipeRef} onScroll={onSwipe} className="hx-swipe">
                <motion.div
                  layout={!isPhone}
                  className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-8 lg:gap-12"
                >
                  {/* On phones, remount per filter so old slides never sit in the swipe row */}
                  <AnimatePresence key={isPhone ? activeFilter : "grid"} mode="popLayout">
                    {visibleGallery.length === 0 ? (
                      <motion.div
                        key="empty"
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full col-span-full text-center py-16 opacity-60"
                        style={{ color: "var(--bg)" }}
                      >
                        No projects here yet. <Ta>விரைவில் வருகிறது!</Ta>
                      </motion.div>
                    ) : (
                      visibleGallery.map((item, i) => (
                        <motion.div
                          layout={!isPhone}
                          key={item.id}
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
                          className={`w-[82%] shrink-0 snap-start sm:w-auto ${
                            activeFilter === "All" && i % 2 === 1 ? "sm:mt-16 lg:mt-24" : ""
                          }`}
                        >
                          <TiltCard>
                            <SafeImage src={item.img} alt={item.title} className="aspect-[4/5] rounded-sm" />
                          </TiltCard>
                          <div className="mt-5 md:mt-6" style={{ color: "var(--bg)" }}>
                            <p className="font-display font-semibold text-xl md:text-2xl lg:text-3xl leading-snug">
                              {item.title}
                            </p>
                            {item.ta && (
                              <Ta as="p" className="mt-1 text-base md:text-lg opacity-80">
                                {item.ta}
                              </Ta>
                            )}
                            {item.description && (
                              <p className="mt-2 text-sm opacity-70 line-clamp-2">{item.description}</p>
                            )}
                            {item.meta && (
                              <p className="text-[11px] md:text-xs uppercase tracking-widest mt-2 font-mono opacity-70">
                                {item.meta}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {visibleGallery.length > 1 && (
                <p
                  className="sm:hidden mt-6 text-center text-xs font-mono tracking-widest"
                  style={{ color: "var(--bg)", opacity: 0.75 }}
                  aria-hidden="true"
                >
                  ← SWIPE · {pad2(Math.min(slide, visibleGallery.length - 1) + 1)} / {pad2(visibleGallery.length)} →
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {/* ================= PROCESS ================= */}
      <section className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container">
          <Reveal>
            <p className="label mb-8 md:mb-12" style={{ color: "var(--fg-muted)" }}>
              [ 03 ] How we work · <Ta>எப்படி வேலை பண்றோம்</Ta>
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="hx-heading max-w-3xl mb-4 font-display" style={{ color: "var(--fg)" }}>
              From first call to the final toast.
            </h2>
            <Ta
              as="p"
              className="mb-12 md:mb-20 text-xl md:text-2xl max-w-2xl"
              style={{ color: "var(--fg-muted)" }}
            >
              முதல் போன் கால் முதல் கடைசி கைதட்டல் வரை — நாங்க இருக்கோம்!
            </Ta>
          </Reveal>

          <div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px border"
            style={{ backgroundColor: "var(--border)", borderColor: "var(--border)" }}
          >
            {PROCESS.map((p, i) => (
              <div key={p.n} style={{ backgroundColor: "var(--bg)" }}>
                <Reveal delay={i * 0.08} className="h-full">
                  <SpotlightCard className="h-full p-6 md:p-8 lg:p-10 sm:min-h-[260px] md:min-h-[300px] flex flex-col justify-between">
                    <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
                      {p.n}
                    </span>
                    <div className="mt-8 md:mt-10">
                      <h3 className="font-display text-2xl md:text-3xl font-semibold" style={{ color: "var(--fg)" }}>
                        {p.title}
                      </h3>
                      <Ta as="p" className="hx-accent-text mt-1 text-lg font-medium">
                        {p.ta}
                      </Ta>
                      <p className="mt-3 text-sm md:text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                        {p.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <section
        className="hx-marquee-wrap py-10 md:py-20 border-y overflow-hidden"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
        aria-hidden="true"
      >
        <Marquee className="hx-marquee">
          <span className="font-display font-bold" style={{ color: "var(--fg)", opacity: 0.12 }}>
            Weddings · <Ta>திருமணம்</Ta> · Catering · <Ta>விருந்து</Ta> · Corporate · <Ta>நிகழ்வுகள்</Ta> · Celebrations · <Ta>கொண்டாட்டம்</Ta> ·{" "}
          </span>
        </Marquee>
      </section>

      {/* ================= VIDEO PARALLAX ================= */}
      <section className="relative h-[60vh] sm:h-[70vh] lg:h-screen overflow-hidden">
        <ParallaxVideo
          src="https://cdn.coverr.co/videos/coverr-a-wedding-ceremony-1571/1080p.mp4"
          poster={HERO_POSTER}
          className="h-full w-full"
        />
        {/* Solid dark overlay keeps text readable on any video frame */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-5 bg-black/55">
          <div className="text-center text-white">
            <p className="label mb-4 md:mb-6 !text-white/85">
              Crafted with care · <Ta>அன்போட செஞ்சது</Ta>
            </p>
            <h2 className="hx-title" style={{ color: "#fff" }}>
              Every detail
            </h2>
            <Ta as="p" className="mt-3 md:mt-5 text-2xl sm:text-3xl md:text-5xl font-light">
              ஒவ்வொரு விவரமும் வேற லெவல்
            </Ta>
          </div>
        </div>
      </section>

      {/* ================= RECENT EVENTS ================= */}
      {(loading || events.length > 0) && (
        <section className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
          <div className="hx-container">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10 md:mb-20">
              <Reveal>
                <p className="label" style={{ color: "var(--fg-muted)" }}>
                  [ 04 ] Latest Events · <Ta>சமீபத்திய நிகழ்ச்சிகள்</Ta>
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <Link to="/gallery" className="link-underline text-sm font-medium" style={{ color: "var(--fg)" }}>
                  View all → <Ta>எல்லாம்</Ta>
                </Link>
              </Reveal>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-8 lg:gap-12">
              {loading
                ? [0, 1, 2].map((n) => (
                    <div key={n} className={n === 2 ? "sm:max-lg:hidden" : ""}>
                      <SkeletonCard />
                    </div>
                  ))
                : events.map((e, i) => (
                    <Reveal key={e._id || i} delay={i * 0.1} className={i === 2 ? "sm:max-lg:col-span-2" : ""}>
                      <TiltCard>
                        <SafeImage
                          src={e.images?.[0] || e.image}
                          alt={e.title}
                          className={`rounded-sm ${
                            i === 2 ? "aspect-[4/5] sm:max-lg:aspect-[16/9]" : "aspect-[4/5]"
                          }`}
                        />
                      </TiltCard>
                      <div className="mt-5 md:mt-6">
                        <p
                          className="font-display text-xl md:text-2xl font-semibold leading-snug"
                          style={{ color: "var(--fg)" }}
                        >
                          {e.title}
                        </p>
                        <p
                          className="text-[11px] md:text-xs uppercase tracking-widest mt-2 font-mono"
                          style={{ color: "var(--fg-muted)" }}
                        >
                          {e.category}
                        </p>
                      </div>
                    </Reveal>
                  ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= REVIEWS (4★ and 5★ only) ================= */}
      <TestimonialsSection />

      {/* ================= FAQ ================= */}
      <section
        className="hx-section border-t"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
      >
        <div className="hx-container grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>
                [ 05 ] Questions · <Ta>கேள்விகள்</Ta>
              </p>
              <h2 className="hx-heading font-display" style={{ color: "var(--fg)" }}>
                Good to know.
              </h2>
              <Ta as="p" className="mt-3 text-xl md:text-2xl" style={{ color: "var(--fg-muted)" }}>
                தெரிஞ்சுக்கோங்க!
              </Ta>
              <p className="mt-6 max-w-sm text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                Can't find your answer? Just call us on{" "}
                <a href={PHONE_LINK} className="link-underline whitespace-nowrap" style={{ color: "var(--fg)" }}>
                  {PHONE_DISPLAY}
                </a>{" "}
                — <Ta>தயங்காம கூப்பிடுங்க!</Ta>
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8 border-t" style={{ borderColor: "var(--border)" }}>
            {FAQS.map((f, i) => (
              <FaqItem key={f.q} item={f} index={i} open={openFaq === i} onToggle={() => toggleFaq(i)} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section
        className="py-24 sm:py-32 md:py-48 text-center relative overflow-hidden"
        style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}
      >
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="hx-container relative z-10">
          <Reveal>
            <p className="label mb-6 md:mb-8" style={{ color: "var(--bg)", opacity: 0.75 }}>
              [ Let's talk · <Ta>பேசலாமா?</Ta> ]
            </p>
          </Reveal>
          <div className="max-w-4xl mx-auto">
            <SplitText
              text="Have a celebration in mind?"
              as="h2"
              className="hx-heading mb-4"
              stagger={0.05}
              style={{ color: "var(--bg)" }}
            />
          </div>
          <Reveal delay={0.3}>
            <Ta
              as="p"
              className="mb-10 md:mb-12 text-2xl sm:text-3xl md:text-4xl font-light"
              style={{ color: "var(--bg)", opacity: 0.85 }}
            >
              உங்க கொண்டாட்டம் ரெடியா? Let's make it mass! 🎉
            </Ta>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="hx-btn-row flex flex-col sm:flex-row sm:flex-wrap justify-center items-stretch sm:items-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
              <Magnetic>
                <Link
                  to="/contact"
                  className="hx-btn hx-shine bg-[var(--accent)] text-black hover:bg-[var(--bg)] hover:text-[var(--fg)]"
                  data-cursor="Go"
                >
                  Plan Your Event · <Ta>பிளான் பண்ணலாம்</Ta>
                </Link>
              </Magnetic>
              <Magnetic>
                <a href={PHONE_LINK} className="hx-btn hx-btn-inverse">
                  <span aria-hidden="true">📞</span> {PHONE_DISPLAY}
                </a>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>

      <BackToTop />
      <MobileActionBar endRef={endRef} />
      <WhatsAppFloat />
      <div ref={endRef}>
        <Footer />
      </div>
    </div>
  );
}