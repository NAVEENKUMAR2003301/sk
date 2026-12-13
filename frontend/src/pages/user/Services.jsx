import { useEffect, useState, useRef } from "react";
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
import Magnetic from "../../components/Magnetic";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* STATIC DATA  (shown when the API returns nothing)                   */
/* ------------------------------------------------------------------ */

const STATIC_SERVICES = [
  {
    id: "wedding",
    title: "Wedding Planning",
    description: "Full-service planning, décor & coordination for your big day. Mudhal muhurtham mudhal mokka varai — we've got you.",
  },
  {
    id: "catering",
    title: "Catering",
    description: "South & North Indian, veg & non-veg multi-cuisine experiences. Saapadu semma ah irukkum!",
  },
  {
    id: "corporate",
    title: "Corporate Events",
    description: "Launches, meets, awards — executed flawlessly for your brand. Full-on professional, vera level.",
  },
  {
    id: "family",
    title: "Birthday & Family",
    description: "Themed celebrations for every milestone and family gathering. Ellarum kalandhukittu kondaadunga!",
  },
];

const PROCESS = [
  { n: "01", t: "Consult", ta: "ஆலோசனை", d: "We listen to your vision, budget, and date." },
  { n: "02", t: "Plan", ta: "திட்டம்", d: "You receive a tailored proposal with options." },
  { n: "03", t: "Build", ta: "ஏற்பாடு", d: "Our team coordinates every vendor and detail." },
  { n: "04", t: "Deliver", ta: "நடத்துதல்", d: "We execute flawlessly — you enjoy the day." },
];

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

const PHONE_DISPLAY = "94434 12661";
const PHONE_LINK = "tel:+919443412661";
const HERO_POSTER = "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600&q=80";
const HERO_VIDEO = "https://cdn.coverr.co/videos/coverr-setting-up-a-wedding-ceremony-1577/1080p.mp4";
const EASE = [0.22, 1, 0.36, 1];

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */

const pad2 = (n) => String(n).padStart(2, "0");

const normalizeService = (s, i) => {
  const title = s.title || s.name || "Service";
  return {
    id: s._id || s.id || `svc-${i}`,
    title,
    ta: s.ta || TA_TITLES.find(([re]) => re.test(title))?.[1] || "",
    description: s.description || s.desc || "",
    image: s.image || s.images?.[0] || "",
  };
};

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

/** Soft light that follows the pointer (also reacts to a finger tap). */
function SpotlightCard({ children, className = "", style }) {
  const onMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div className={`hx-spot ${className}`} style={style} onPointerMove={onMove} onPointerDown={onMove}>
      {children}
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
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Services() {
  const [apiServices, setApiServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const endRef = useRef(null);

  const reduceMotion = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
  const playVideo = !reduceMotion && !saveData;
  useVideoInView(videoRef, playVideo);

  // Hero zoom starts at exactly 1 when the page is at the top
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.2]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -60]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/services", { timeout: 8000 })
      .then((r) => {
        if (!cancelled && Array.isArray(r?.data)) setApiServices(r.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const services = (apiServices.length ? apiServices : STATIC_SERVICES).map(normalizeService);

  const jumpTo = (id) =>
    document.getElementById(`service-${id}`)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });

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

        /* ---------- Spotlight cards ---------- */
        .hx-spot { position: relative; isolation: isolate; }
        .hx-spot::before {
          content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
          border-radius: inherit;
          background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%),
            color-mix(in srgb, var(--accent, var(--fg)) 18%, transparent), transparent 70%);
          opacity: 0; transition: opacity .35s;
        }
        .hx-spot:hover::before, .hx-spot:active::before { opacity: 1; }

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
        .hx-service { scroll-margin-top: 5rem; }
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
            [ 01 ] What We Do · <Ta>எங்கள் சேவைகள்</Ta>
          </motion.p>

          <h1 aria-label="Everything for your celebration.">
            <span aria-hidden="true" className="block">
              <SplitText text="Everything for" as="span" className="hx-title block text-white" stagger={0.05} />
              <SplitText
                text="your celebration."
                as="span"
                className="hx-title block text-white italic font-light"
                stagger={0.05}
                delay={0.3}
              />
            </span>
          </h1>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}>
            <Ta as="p" className="mt-4 text-lg sm:text-xl md:text-2xl font-light text-white/85">
              உங்க விசேஷத்துக்கு எல்லாமே ஒரே இடத்துல
            </Ta>
          </motion.div>
        </motion.div>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="py-8 md:py-16" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container">
          {loading ? (
            <div aria-busy="true" aria-label="Loading services">
              {[0, 1, 2].map((n) => (
                <div key={n} className="grid md:grid-cols-12 gap-8 py-12 animate-pulse">
                  <div className="md:col-span-5 aspect-[4/3] rounded-2xl" style={{ backgroundColor: "var(--bg-soft)" }} />
                  <div className="md:col-span-7 md:pl-12 self-center">
                    <div className="h-8 w-2/3 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
                    <div className="mt-5 h-4 w-full rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
                    <div className="mt-3 h-4 w-4/5 rounded" style={{ backgroundColor: "var(--bg-soft)" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Quick jump chips: swipe sideways on phones */}
              <nav
                aria-label="Jump to a service"
                className="hx-jump flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:justify-center"
              >
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpTo(s.id)}
                    className="hx-tap hx-press shrink-0 min-h-[40px] px-4 py-2 rounded-full border text-sm font-medium"
                    style={{ color: "var(--fg)", borderColor: "var(--border)" }}
                  >
                    {s.title}
                  </button>
                ))}
              </nav>

              {services.map((s, i) => {
                const flip = i % 2 === 1;
                const num = pad2(i + 1);
                return (
                  <div
                    key={s.id}
                    id={`service-${s.id}`}
                    className={`hx-service ${i > 0 ? "border-t" : ""}`}
                    style={{ borderColor: "var(--border)" }}
                  >
                    <Reveal delay={0.05}>
                      <div className="grid md:grid-cols-12 gap-6 md:gap-8 items-center py-10 md:py-16">
                        <div className={`md:col-span-5 ${flip ? "md:order-2" : ""}`}>
                          <TiltCard>
                            {s.image ? (
                              <ZoomImage src={s.image} alt={s.title} className="aspect-[4/3] rounded-2xl" />
                            ) : (
                              <div
                                className="aspect-[4/3] rounded-2xl flex items-center justify-center"
                                style={{ backgroundColor: "var(--bg-soft)" }}
                                aria-hidden="true"
                              >
                                <span className="text-8xl md:text-9xl font-display font-bold opacity-10" style={{ color: "var(--fg)" }}>
                                  {num}
                                </span>
                              </div>
                            )}
                          </TiltCard>
                        </div>

                        <div className={`md:col-span-7 ${flip ? "md:order-1 md:pr-12" : "md:pl-12"}`}>
                          <p className="label mb-3" style={{ color: "var(--fg-muted)" }}>
                            Service {num} · <Ta>சேவை {num}</Ta>
                          </p>
                          <h2 className="hx-title-md" style={{ color: "var(--fg)" }}>
                            {s.title}
                          </h2>
                          {s.ta && (
                            <Ta as="p" className="hx-accent-text mt-2 text-lg md:text-2xl font-medium">
                              {s.ta}
                            </Ta>
                          )}
                          <p className="mt-4 text-base md:text-lg leading-relaxed max-w-xl" style={{ color: "var(--fg-muted)" }}>
                            {s.description}
                          </p>
                          <div className="mt-6">
                            <Magnetic>
                              <Link
                                to="/contact"
                                className="hx-press inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full border text-sm font-medium transition-colors duration-300 text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                                style={{ borderColor: "var(--border)" }}
                                data-cursor="Talk"
                              >
                                Enquire about {s.title} →
                              </Link>
                            </Magnetic>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </section>

      {/* ================= HOW WE WORK (Inverted Colors) ================= */}
      <section className="hx-section" style={{ backgroundColor: "var(--fg)" }}>
        <div className="hx-container">
          <Reveal>
            <p className="label mb-4" style={{ color: "var(--bg)", opacity: 0.75 }}>
              [ 02 ] How We Work · <Ta>எப்படி வேலை பண்றோம்</Ta>
            </p>
          </Reveal>
          <SplitText
            text="A simple, proven process."
            as="h2"
            className="hx-heading mb-10 md:mb-16 max-w-3xl"
            stagger={0.04}
            style={{ color: "var(--bg)" }}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {PROCESS.map((p, i) => (
              <Reveal key={p.n} delay={i * 0.1} className="h-full">
                <SpotlightCard
                  className="h-full p-6 md:p-8 rounded-2xl border"
                  style={{ borderColor: "color-mix(in srgb, var(--bg) 22%, transparent)" }}
                >
                  <p className="font-mono text-[var(--accent)] text-sm mb-4">{p.n}</p>
                  <h3 className="text-2xl font-semibold" style={{ color: "var(--bg)" }}>
                    {p.t}
                  </h3>
                  <Ta as="p" className="mt-1 text-base text-[var(--accent)]">
                    {p.ta}
                  </Ta>
                  <p className="mt-3 text-sm md:text-base leading-relaxed" style={{ color: "var(--bg)", opacity: 0.75 }}>
                    {p.d}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="hx-section text-center" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container">
          <Reveal>
            <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>
              [ Ready when you are · <Ta>நாங்க ரெடி</Ta> ]
            </p>
          </Reveal>
          <SplitText
            text="Let's plan something beautiful."
            as="h2"
            className="hx-heading max-w-4xl mx-auto"
            stagger={0.04}
            style={{ color: "var(--fg)" }}
          />
          <Reveal delay={0.4}>
            <div className="mt-8 md:mt-10 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
              <Link to="/contact" className="hx-btn hx-shine bg-[var(--fg)] text-[var(--bg)]">
                Start your enquiry →
              </Link>
              <a
                href={PHONE_LINK}
                className="hx-btn hx-tap border text-[var(--fg)]"
                style={{ borderColor: "var(--border)" }}
              >
                <span aria-hidden="true">📞</span> {PHONE_DISPLAY}
              </a>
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