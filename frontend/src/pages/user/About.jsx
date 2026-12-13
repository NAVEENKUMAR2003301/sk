import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
  useReducedMotion,
  AnimatePresence,
} from "framer-motion";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import WhatsAppFloat from "../../components/WhatsAppFloat";

/* ------------------------------------------------------------------ */
/* STATIC DATA                                                         */
/* ------------------------------------------------------------------ */

const stats = [
  { value: 25, suffix: "+", l: "Years", ta: "ஆண்டுகள்" },
  { value: 1000, suffix: "+", l: "Events", ta: "நிகழ்ச்சிகள்" },
  { value: 900, suffix: "+", l: "Clients", ta: "வாடிக்கையாளர்கள்" },
  { value: 50, suffix: "+", l: "Venues", ta: "அரங்குகள்" },
];

const values = [
  { id: "01", title: "Craft", ta: "கைத்திறன்", desc: "Every stage, every plate, every flower arrangement — built with obsessive detail." },
  { id: "02", title: "Care", ta: "அக்கறை", desc: "We treat every celebration like our own family's. No shortcuts, ever." },
  { id: "03", title: "Consistency", ta: "நிலைத்தன்மை", desc: "25 years, 1000+ events, one promise: it works exactly as planned." },
];

const purpose = [
  {
    label: "Mission",
    ta: "நோக்கம்",
    title: "Make every celebration effortless.",
    text: "To deliver memorable events through quality catering, creative arrangements, and reliable service — so hosts can be present, not stressed.",
  },
  {
    label: "Vision",
    ta: "தொலைநோக்கு",
    title: "Trichy's most trusted event house.",
    text: "To be the name families pass down — a brand known for creativity, hospitality, quality, and long-term relationships.",
  },
];

const PHONE_DISPLAY = "94434 12661";
const PHONE_LINK = "tel:+919443412661";
const HERO_POSTER = "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80";
const STORY_IMG = "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=80";
const EASE = [0.22, 1, 0.36, 1];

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

export default function About() {
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const storyRef = useRef(null);
  const endRef = useRef(null);

  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
  const playVideo = !reduceMotion && !saveData;
  useVideoInView(videoRef, playVideo);

  // Hero zoom starts at exactly 1 when the page is at the top
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.2]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -60]);

  // Story image parallax follows its own section and stays inside its frame
  const { scrollYProgress: storyProgress } = useScroll({ target: storyRef, offset: ["start end", "end start"] });
  const imageY = useTransform(storyProgress, [0, 1], ["-5%", "5%"]);
  const parallax = isDesktop && !reduceMotion;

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
      `}</style>

      <div className="noise-overlay" />
      <ScrollProgress />
      <Navbar />

      {/* ================= VIDEO BANNER HERO ================= */}
      <section
        ref={heroRef}
        className="hx-hero relative isolate flex items-center justify-center overflow-hidden pt-28 pb-16"
      >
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
            {/* Replace with your local video: /about-banner.mp4 */}
            <source src="/14612597_1920_1080_24fps.mp4" type="video/mp4" />
          </video>
          {/* Dark overlay to make text readable */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <motion.div style={{ y: heroTextY }} className="hx-container relative z-10 text-center text-white">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="label mb-6 !text-white/85"
          >
            [ 01 ] About Us · <Ta>எங்களைப் பற்றி</Ta> — Since 1993
          </motion.p>

          {/* One h1 for SEO; screen readers get the label, animated words are visual only */}
          <h1 aria-label="We are S.K Events & Caterers">
            <span aria-hidden="true" className="block">
              <SplitText
                text="We are S.K Events"
                as="span"
                className="hx-title block text-white"
                delay={0.3}
                stagger={0.06}
              />
              <SplitText
                text="& Caterers"
                as="span"
                className="hx-title block text-white italic font-light"
                delay={0.55}
                stagger={0.06}
              />
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            <Ta as="p" className="mt-4 text-lg sm:text-xl md:text-2xl font-light text-white/85">
              உங்க சந்தோஷம், எங்க பொறுப்பு
            </Ta>
          </motion.div>
        </motion.div>
      </section>

      {/* ================= INTRO CONTENT ================= */}
      <section ref={storyRef} className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <TiltCard>
              <div className="relative overflow-hidden rounded-2xl aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]">
                {/* Slightly taller than the frame so parallax never shows a gap */}
                <motion.div style={{ y: parallax ? imageY : 0 }} className="absolute inset-x-0 -inset-y-[6%]">
                  <ZoomImage src={STORY_IMG} alt="A decorated event by S.K Events" className="w-full h-full" />
                </motion.div>
              </div>
            </TiltCard>
          </div>

          <div className="lg:col-span-5">
            <Reveal>
              <p className="label mb-4" style={{ color: "var(--fg-muted)" }}>
                Our Story · <Ta>எங்க கதை</Ta>
              </p>
            </Reveal>
            <SplitText
              text="From a small family kitchen to a full-service celebration house."
              as="h2"
              className="hx-title-md"
              stagger={0.03}
              style={{ color: "var(--fg)" }}
            />
            <Reveal delay={0.4}>
              <div className="mt-8 space-y-5 text-base md:text-lg leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                <p>A family-run event and catering house based in Trichy, Tamil Nadu. For over three decades, we've been turning ordinary days into memories that last lifetimes.</p>
                <p>Today, our team handles everything from intimate house warmings to grand wedding receptions — with the same care, the same attention, and the same promise: your day matters.</p>
              </div>
              <Ta as="p" className="hx-accent-text mt-6 text-lg font-medium">
                சின்ன விசேஷமோ, பெரிய கல்யாணமோ — அதே அக்கறை!
              </Ta>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= STATS (Inverted Colors) ================= */}
      <section className="py-14 md:py-20" style={{ backgroundColor: "var(--fg)" }}>
        <div className="hx-container grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 md:gap-10 text-center">
          {stats.map((s, i) => (
            <Reveal key={s.l} delay={i * 0.1}>
              <p className="font-display font-bold leading-none text-5xl md:text-6xl text-[var(--accent)]">
                <CountUp to={s.value} suffix={s.suffix} />
              </p>
              <p className="text-xs uppercase tracking-widest mt-3 font-mono" style={{ color: "var(--bg)", opacity: 0.75 }}>
                {s.l}
              </p>
              <Ta as="p" className="mt-1 text-sm" style={{ color: "var(--bg)", opacity: 0.75 }}>
                {s.ta}
              </Ta>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= VALUES ================= */}
      <section className="hx-section" style={{ backgroundColor: "var(--bg)" }}>
        <div className="hx-container">
          <Reveal>
            <p className="label mb-4" style={{ color: "var(--fg-muted)" }}>
              [ 02 ] Our Values · <Ta>எங்க பண்புகள்</Ta>
            </p>
            <h2 className="hx-heading mb-10 md:mb-16" style={{ color: "var(--fg)" }}>
              What we stand for.
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-4 md:gap-6">
            {values.map((v, i) => (
              <Reveal key={v.id} delay={i * 0.1} className="h-full">
                <SpotlightCard className="h-full p-6 md:p-8 rounded-2xl border" style={{ borderColor: "var(--border)" }}>
                  <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
                    {v.id}
                  </span>
                  <h3 className="mt-6 md:mt-10 text-2xl md:text-3xl font-semibold" style={{ color: "var(--fg)" }}>
                    {v.title}
                  </h3>
                  <Ta as="p" className="hx-accent-text mt-1 text-lg font-medium">
                    {v.ta}
                  </Ta>
                  <p className="mt-3 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                    {v.desc}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MISSION & VISION ================= */}
      <section className="hx-section border-t" style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}>
        <div className="hx-container grid md:grid-cols-2 gap-12 md:gap-16">
          {purpose.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.15}>
              <p className="label mb-4" style={{ color: "var(--fg-muted)" }}>
                {c.label} · <Ta>{c.ta}</Ta>
              </p>
              <h3 className="hx-title-md" style={{ color: "var(--fg)" }}>
                {c.title}
              </h3>
              <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {c.text}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="hx-section text-center" style={{ backgroundColor: "var(--fg)" }}>
        <div className="hx-container">
          <Reveal>
            <h2 className="hx-heading" style={{ color: "var(--bg)" }}>
              Let's plan your celebration.
            </h2>
            <Ta as="p" className="mt-3 text-xl md:text-2xl" style={{ color: "var(--bg)", opacity: 0.85 }}>
              பேசலாமா?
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

      <BackToTop />
      <MobileActionBar endRef={endRef} />
      <WhatsAppFloat />
      <div ref={endRef}>
        <Footer />
      </div>
    </div>
  );
}