import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useInView, useReducedMotion, AnimatePresence } from "framer-motion";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import Magnetic from "../../components/Magnetic";
import Marquee from "../../components/Marquee";
import ParallaxVideo from "../../components/ParallaxVideo";
import HorizontalScroll from "../../components/HorizontalScroll";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* DATA  (English + தமிழ் + trendy Tanglish)                           */
/* ------------------------------------------------------------------ */

const services = [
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
const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1519741497674-611481863552?w=1000&q=70";

/* ------------------------------------------------------------------ */
/* HOOKS                                                               */
/* ------------------------------------------------------------------ */

/** Returns true when viewport >= px width. */
function useMinWidth(px) {
  const query = `(min-width: ${px}px)`;
  const get = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : true;
  const [matches, setMatches] = useState(get);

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
      const p = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref}>
      {val.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

function SafeImage({ src, alt, className }) {
  return <ZoomImage src={src || FALLBACK_IMG} alt={alt} className={className} />;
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

function FaqItem({ item, open, onToggle, index }) {
  return (
    <div className="border-b" style={{ borderColor: "var(--border)" }}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`faq-panel-${index}`}
        className="hx-tap w-full flex items-center justify-between gap-6 py-6 md:py-8 text-left"
      >
        <span className="block">
          <span
            className="block font-display text-lg sm:text-xl md:text-2xl font-semibold"
            style={{ color: "var(--fg)" }}
          >
            {item.q}
          </span>
          <Ta
            className="block mt-1.5 text-sm md:text-base"
            style={{ color: "var(--fg-muted)" }}
          >
            {item.ta}
          </Ta>
        </span>
        <span
          className="shrink-0 w-9 h-9 md:w-11 md:h-11 rounded-full border flex items-center justify-center text-lg transition-transform duration-500"
          style={{
            borderColor: "var(--border)",
            color: "var(--fg)",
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
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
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

/** Animated word-by-word headline line; each word can carry its own colour class. */
function HeroLine({ words, delay = 0, className = "" }) {
  return (
    <span className={`block ${className}`}>
      {words.map((w, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden align-bottom pb-[0.1em] mr-[0.25em]"
        >
          <motion.span
            className={`inline-block ${w.c || ""}`}
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ delay: delay + i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {w.t}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);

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
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed z-40 left-4 sm:left-6 bottom-4 sm:bottom-6 w-11 h-11 md:w-12 md:h-12 rounded-full border backdrop-blur flex items-center justify-center text-base"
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

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);

  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const isDesktop = useMinWidth(1024); // horizontal scroll only on lg+

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.15]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 80]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/events")
      .then((r) => {
        if (!cancelled) setEvents((r.data || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setEventsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = ["All", ...Array.from(new Set(SHOWCASE.map((s) => s.category)))];
  const filteredShowcase =
    filter === "All" ? SHOWCASE : SHOWCASE.filter((s) => s.category === filter);

  const toggleFaq = useCallback((i) => setOpenFaq((cur) => (cur === i ? -1 : i)), []);

  return (
    <>
      {/* Page-scoped responsive + Tamil font helpers */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@300;400;500;600;700&display=swap');

        .hx-ta {
          font-family: 'Noto Sans Tamil', 'Latha', 'Nirmala UI', system-ui, sans-serif;
          line-height: 1.5;
          letter-spacing: 0;
        }
        .hx-title {
          font-size: clamp(2.5rem, 9vw + 0.5rem, 9rem);
          line-height: 0.98;
          letter-spacing: -0.03em;
          overflow-wrap: anywhere;
        }
        .hx-title-md {
          font-size: clamp(1.5rem, 2.6vw + 0.6rem, 3rem);
          line-height: 1.2;
          letter-spacing: -0.015em;
        }
        .hx-heading {
          font-size: clamp(2rem, 6vw, 5rem);
          line-height: 1.05;
          letter-spacing: -0.025em;
        }
        .hx-marquee {
          font-size: clamp(2.5rem, 9vw, 8rem);
          line-height: 1.2;
          white-space: nowrap;
        }
        .hx-container {
          width: 100%;
          max-width: 1600px;
          margin-inline: auto;
          padding-inline: clamp(1.25rem, 4vw, 4rem);
        }
        .hx-section { padding-block: clamp(4rem, 9vw, 8rem); }
        .hx-btn {
          display: inline-flex; align-items: center; justify-content: center;
          gap: .5rem; min-height: 48px; padding: .875rem 1.75rem;
          border-radius: 9999px; font-weight: 500; font-size: .875rem;
          transition: all .5s cubic-bezier(.22,1,.36,1); white-space: nowrap;
        }
        @media (max-width: 480px) {
          .hx-btn { width: 100%; }
          .hx-btn-row > * { width: 100%; }
        }
        .hx-hero-h { min-height: 100vh; min-height: 100svh; }
        .hx-tap { -webkit-tap-highlight-color: transparent; }
        .hx-chip {
          display: inline-flex; align-items: center; gap: .5rem;
          padding: .4rem .9rem; border-radius: 9999px;
          border: 1px solid rgba(255,255,255,.25);
          background: rgba(255,255,255,.08); backdrop-filter: blur(6px);
          font-size: .8rem; color: #fff;
        }
        .hx-grad-a, .hx-grad-b, .hx-grad-c {
          background-size: 250% 100%;
          -webkit-background-clip: text; background-clip: text;
          color: transparent; -webkit-text-fill-color: transparent;
          animation: hxShift 6s linear infinite;
          padding-right: .06em;
        }
        .hx-grad-a { background-image: linear-gradient(100deg,#ffd166,#ff7a59,#ff3d81,#ffd166); }
        .hx-grad-b { background-image: linear-gradient(100deg,#7cf2d1,#4cc9f0,#b388ff,#ff6ec7,#7cf2d1); }
        .hx-grad-c { background-image: linear-gradient(100deg,#fff176,#ffb74d,#ff8a65,#fff176); }
        @keyframes hxShift { to { background-position: 250% 0; } }
        @media (prefers-reduced-motion: reduce) {
          .hx-grad-a, .hx-grad-b, .hx-grad-c { animation: none; }
        }
        @media (hover: none) { [data-cursor] { cursor: auto; } }
        @media (prefers-reduced-motion: reduce) {
          .hx-marquee-wrap * { animation-play-state: paused !important; }
        }
      `}</style>

      <div className="noise-overlay" />
      <Navbar />

      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        className="hx-hero-h relative flex flex-col justify-between pt-28 sm:pt-32 md:pt-36 pb-6 md:pb-8 overflow-hidden"
      >
        <motion.div style={{ scale: heroScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600&q=80"
            className="w-full h-full object-cover"
          >
            <source src="/14947123_1920_1080_50fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
        </motion.div>

        <motion.div
          style={{ y: heroTextY, opacity: heroTextOpacity }}
          className="hx-container flex-1 flex flex-col justify-center relative text-white"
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

          <h1 className="hx-title text-white max-w-[1400px]">
            <HeroLine
              delay={0.4}
              words={[
                { t: "We" },
                { t: "craft" },
                { t: "celebrations", c: "hx-grad-a font-bold" },
              ]}
            />
            <HeroLine
              delay={0.8}
              className="italic font-light"
              words={[
                { t: "that" },
                { t: "people" },
                { t: "remember", c: "hx-grad-b font-semibold" },
              ]}
            />
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
            className="mt-6 md:mt-8 flex flex-wrap gap-2 sm:gap-3"
          >
            <span className="hx-chip">
              <Ta className="hx-grad-a font-semibold">கொண்டாட்டம் வேற லெவல்</Ta> 🔥
            </span>
            <span className="hx-chip">
              <span className="hx-grad-b font-semibold">Semma Vibe</span> ✨
            </span>
            <span className="hx-chip">
              <Ta className="hx-grad-c font-semibold">திருமணம் · விருந்து · விழா</Ta>
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-5 md:mt-6 max-w-xl text-sm sm:text-base md:text-lg text-white/75 leading-relaxed"
          >
            <span className="hx-grad-c font-semibold">Weddings</span>,{" "}
            <span className="hx-grad-c font-semibold">catering</span>,{" "}
            <span className="hx-grad-c font-semibold">corporate</span> and family
            celebrations — planned and delivered end-to-end by{" "}
            <span className="hx-grad-a font-semibold">Namma Trichy's most trusted</span>{" "}
            event team.{" "}
            <span className="hx-grad-b font-semibold">Ungal function, engal bodhai!</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="hx-btn-row mt-8 md:mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4"
          >
            <Magnetic>
              <Link
                to="/contact"
                className="hx-btn bg-white text-black hover:bg-[var(--accent)] hover:text-black"
                data-cursor="Go"
              >
                Start Planning · <Ta>ஆரம்பிக்கலாமா?</Ta>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                to="/gallery"
                className="hx-btn border border-white/30 text-white hover:bg-white hover:text-black"
                data-cursor="See"
              >
                View Work · <Ta>பாருங்க</Ta>
              </Link>
            </Magnetic>
          </motion.div>
        </motion.div>

        <div className="hx-container relative z-10">
          <div className="border-t border-white/20 pt-4 flex justify-between items-center gap-3 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-white/60">
            <span>Scroll ↓</span>
            <span className="hidden sm:inline">Weddings · Catering · Events</span>
            <span>© Sudha House</span>
          </div>
        </div>
      </section>

      {/* ================= INTRO / ABOUT ================= */}
      <section className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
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
                className="hx-title-md leading-snug"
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
                  className="group flex items-center justify-center gap-4 px-7 md:px-8 py-3.5 md:py-4 rounded-full border transition-all duration-500 hover:bg-[var(--fg)] hover:text-[var(--bg)] w-full sm:w-auto"
                  style={{ borderColor: "var(--border)", color: "var(--fg)" }}
                  data-cursor="Read"
                >
                  <span className="font-medium text-sm">
                    Our Story · <Ta>நம்ம கதை</Ta>
                  </span>
                  <span className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-soft)] group-hover:bg-[var(--bg)] group-hover:text-[var(--fg)] transition-colors">
                    →
                  </span>
                </Link>
              </Magnetic>
            </div>
          </div>

          {/* Stats */}
          <div
            className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <div
                  className={`py-8 md:py-10 pr-4 ${
                    i % 2 === 0 ? "border-r lg:border-r" : "lg:border-r"
                  } ${i < 2 ? "border-b lg:border-b-0" : ""} ${
                    i === STATS.length - 1 ? "lg:border-r-0" : ""
                  } ${i % 2 === 1 ? "pl-4 sm:pl-6 lg:pl-8" : i > 0 ? "lg:pl-8" : ""}`}
                  style={{ borderColor: "var(--border)" }}
                >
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
                  <Ta
                    as="p"
                    className="mt-1 text-sm"
                    style={{ color: "var(--fg-muted)" }}
                  >
                    {s.ta}
                  </Ta>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      {isDesktop ? (
        <HorizontalScroll count={4}>
          {services.map((s) => (
            <div
              key={s.id}
              className="w-screen h-screen flex flex-col justify-center px-24 relative"
              style={{ backgroundColor: "var(--bg)" }}
            >
              <div
                className="text-[20vw] font-display font-bold leading-none absolute top-10 left-10 pointer-events-none select-none"
                style={{ color: "var(--fg)", opacity: 0.03 }}
              >
                {s.id}
              </div>

              <div className="relative max-w-3xl z-10">
                <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>
                  Service {s.id} · <Ta>சேவை {s.id}</Ta>
                </p>
                <h3 className="hx-heading mb-3" style={{ color: "var(--fg)" }}>
                  {s.title}
                </h3>
                <Ta
                  as="p"
                  className="text-3xl mb-8 font-medium"
                  style={{ color: "var(--accent, var(--fg))" }}
                >
                  {s.ta}
                </Ta>
                <p
                  className="text-2xl leading-relaxed max-w-xl"
                  style={{ color: "var(--fg-muted)" }}
                >
                  {s.desc}
                </p>
                <div className="mt-10">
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
          ))}
        </HorizontalScroll>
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

            <div className="grid sm:grid-cols-2 gap-x-10">
              {services.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.08}>
                  <Link
                    to="/services"
                    className="hx-tap group relative block py-8 md:py-10 border-t"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span
                      className="font-mono text-xs tracking-widest"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      {s.id}
                    </span>
                    <h3
                      className="mt-3 font-display font-semibold"
                      style={{
                        color: "var(--fg)",
                        fontSize: "clamp(1.75rem, 5vw, 2.5rem)",
                        lineHeight: 1.1,
                      }}
                    >
                      {s.title}
                    </h3>
                    <Ta
                      as="p"
                      className="mt-2 text-lg md:text-xl font-medium"
                      style={{ color: "var(--fg)", opacity: 0.8 }}
                    >
                      {s.ta}
                    </Ta>
                    <p
                      className="mt-4 text-base md:text-lg leading-relaxed max-w-md"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      {s.desc}
                    </p>
                    <span
                      className="mt-6 inline-flex items-center gap-2 text-sm font-medium"
                      style={{ color: "var(--fg)" }}
                    >
                      Explore Service
                      <span className="transition-transform duration-300 group-active:translate-x-1">
                        →
                      </span>
                    </span>
                  </Link>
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
              <p className="label" style={{ color: "var(--bg)", opacity: 0.6 }}>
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

          <div
            className="flex gap-2 overflow-x-auto pb-2 mb-10 md:mb-16 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap"
            role="tablist"
            aria-label="Filter projects"
            style={{ scrollbarWidth: "none" }}
          >
            {categories.map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(c)}
                  className="hx-tap shrink-0 px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-widest transition-colors duration-300"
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

          <motion.div
            layout
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-8 lg:gap-12"
          >
            <AnimatePresence mode="popLayout">
              {filteredShowcase.map((item, i) => (
                <motion.div
                  layout
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className={filter === "All" && i % 2 === 1 ? "sm:mt-16 lg:mt-24" : ""}
                >
                  <SafeImage
                    src={item.img}
                    alt={item.title}
                    className="aspect-[4/5] rounded-sm"
                  />
                  <div className="mt-5 md:mt-6" style={{ color: "var(--bg)" }}>
                    <p className="font-display font-semibold text-xl md:text-2xl lg:text-3xl leading-tight">
                      {item.title}
                    </p>
                    <Ta as="p" className="mt-1 text-base md:text-lg opacity-80">
                      {item.ta}
                    </Ta>
                    <p className="text-[11px] md:text-xs uppercase tracking-widest mt-2 font-mono opacity-60">
                      {item.category} — {item.year}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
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
            <h2
              className="hx-heading max-w-3xl mb-4 font-display"
              style={{ color: "var(--fg)" }}
            >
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
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px"
            style={{ backgroundColor: "var(--border)" }}
          >
            {PROCESS.map((p, i) => (
              <Reveal key={p.n} delay={i * 0.08}>
                <div
                  className="h-full p-6 md:p-8 lg:p-10 min-h-[240px] md:min-h-[300px] flex flex-col justify-between"
                  style={{ backgroundColor: "var(--bg)" }}
                >
                  <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
                    {p.n}
                  </span>
                  <div className="mt-10">
                    <h3
                      className="font-display text-2xl md:text-3xl font-semibold"
                      style={{ color: "var(--fg)" }}
                    >
                      {p.title}
                    </h3>
                    <Ta
                      as="p"
                      className="mt-1 text-lg font-medium"
                      style={{ color: "var(--fg)", opacity: 0.8 }}
                    >
                      {p.ta}
                    </Ta>
                    <p
                      className="mt-3 text-sm md:text-base leading-relaxed"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      {p.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <section
        className="hx-marquee-wrap py-12 md:py-20 border-y overflow-hidden"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
      >
        <Marquee className="hx-marquee">
          <span className="font-display font-bold" style={{ color: "var(--fg)", opacity: 0.1 }}>
            Weddings · <Ta>திருமணம்</Ta> · Catering · <Ta>விருந்து</Ta> · Corporate · <Ta>நிகழ்வுகள்</Ta> · Celebrations · <Ta>கொண்டாட்டம்</Ta> ·{" "}
          </span>
        </Marquee>
      </section>

      {/* ================= VIDEO PARALLAX ================= */}
      <section className="relative h-[60vh] sm:h-[70vh] lg:h-screen overflow-hidden">
        <ParallaxVideo
          src="https://cdn.coverr.co/videos/coverr-a-wedding-ceremony-1571/1080p.mp4"
          poster="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600&q=80"
          className="h-full w-full"
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
          <div className="text-center text-white mix-blend-difference">
            <p className="label mb-4 md:mb-6">
              Crafted with care · <Ta>அன்போட செஞ்சது</Ta>
            </p>
            <h2 className="hx-title">Every detail</h2>
            <Ta as="p" className="mt-3 md:mt-5 text-2xl sm:text-3xl md:text-5xl font-light">
              ஒவ்வொரு விவரமும் வேற லெவல்
            </Ta>
          </div>
        </div>
      </section>

      {/* ================= RECENT EVENTS ================= */}
      {(eventsLoading || events.length > 0) && (
        <section className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
          <div className="hx-container">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10 md:mb-20">
              <Reveal>
                <p className="label" style={{ color: "var(--fg-muted)" }}>
                  [ 04 ] Latest Events · <Ta>சமீபத்திய நிகழ்ச்சிகள்</Ta>
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <Link
                  to="/gallery"
                  className="link-underline text-sm font-medium"
                  style={{ color: "var(--fg)" }}
                >
                  View all → <Ta>எல்லாம்</Ta>
                </Link>
              </Reveal>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-8 lg:gap-12">
              {eventsLoading
                ? [0, 1, 2].map((n) => (
                    <div key={n} className={n === 2 ? "sm:max-lg:hidden" : ""}>
                      <SkeletonCard />
                    </div>
                  ))
                : events.map((e, i) => (
                    <Reveal
                      key={e._id}
                      delay={i * 0.1}
                      className={i === 2 ? "sm:max-lg:col-span-2" : ""}
                    >
                      <SafeImage
                        src={e.images?.[0]}
                        alt={e.title}
                        className={`rounded-sm ${
                          i === 2 ? "aspect-[4/5] sm:max-lg:aspect-[16/9]" : "aspect-[4/5]"
                        }`}
                      />
                      <div className="mt-5 md:mt-6">
                        <p
                          className="font-display text-xl md:text-2xl font-semibold leading-tight"
                          style={{ color: "var(--fg)" }}
                        >
                          {e.title}
                        </p>
                        <p
                          className="text-[11px] md:text-xs uppercase tracking-widest mt-2 font-mono opacity-60"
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
              <Ta
                as="p"
                className="mt-3 text-xl md:text-2xl"
                style={{ color: "var(--fg-muted)" }}
              >
                தெரிஞ்சுக்கோங்க!
              </Ta>
              <p className="mt-6 max-w-sm text-base" style={{ color: "var(--fg-muted)" }}>
                Can't find your answer? Just call us on{" "}
                <a href={PHONE_LINK} className="link-underline" style={{ color: "var(--fg)" }}>
                  {PHONE_DISPLAY}
                </a>{" "}
                — <Ta>தயங்காம கூப்பிடுங்க!</Ta>
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8 border-t" style={{ borderColor: "var(--border)" }}>
            {FAQS.map((f, i) => (
              <FaqItem
                key={f.q}
                item={f}
                index={i}
                open={openFaq === i}
                onToggle={() => toggleFaq(i)}
              />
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
            <p className="label mb-6 md:mb-8" style={{ color: "var(--bg)", opacity: 0.6 }}>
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
                  className="hx-btn bg-[var(--accent)] text-black hover:bg-white"
                  data-cursor="Go"
                >
                  Plan Your Event · <Ta>பிளான் பண்ணலாம்</Ta>
                </Link>
              </Magnetic>
              <Magnetic>
                <a
                  href={PHONE_LINK}
                  className="hx-btn border border-white/20 text-white hover:bg-white hover:text-black"
                >
                  <span aria-hidden="true">📞</span> {PHONE_DISPLAY}
                </a>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>

      <BackToTop />
      <WhatsAppFloat />
      <Footer />
    </>
  );
}