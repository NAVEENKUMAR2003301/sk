import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import Magnetic from "../../components/Magnetic";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* CONSTANTS                                                           */
/* ------------------------------------------------------------------ */

const EVENT_TYPES = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering", "Other"];
/** Short guidance that changes with the chosen event type. */
const EVENT_HINTS = {
  Wedding: "Share your muhurtham date and venue if fixed. We'll plan décor, catering and coordination.",
  Birthday: "Tell us the age, theme and guest count. We'll handle décor, cake and food.",
  Corporate: "Mention the event format (launch, meet, awards) and expected attendees.",
  Reception: "Add your venue, preferred time and guest count so we can suggest stage and menu options.",
  Family: "Tell us the occasion and any menu or décor preferences.",
  Catering: "Mention veg / non-veg, cuisine style and the number of guests.",
  Other: "Type your event below and we'll take it from there.",
};
const GUEST_PRESETS = [50, 100, 250, 500];
const PHONES = [
  { display: "94434 12661", tel: "tel:+919443412661" },
  { display: "93420 12661", tel: "tel:+919342012661" },
];
const WHATSAPP_NUMBER = "919443412661";
const ADDRESS = "No.17, Vasantha Nagar, Viswas Nagar Extension, Karumandapam, Trichy, Tamil Nadu";
const MAP_SRC = "https://www.google.com/maps?q=Karumandapam,Trichy&output=embed";
const DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=Karumandapam,Trichy";
const HERO_POSTER = "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1600&q=80";
const HERO_VIDEO = "https://cdn.coverr.co/videos/coverr-setting-up-a-wedding-ceremony-1577/1080p.mp4";
const DRAFT_KEY = "sudha-enquiry-draft";
const COOLDOWN_MS = 30000;
const MAX_MESSAGE = 600;
const EASE = [0.19, 1, 0.22, 1];

const EMPTY_FORM = {
  name: "",
  phone: "",
  eventType: "Wedding",
  eventOther: "",
  eventDate: "",
  venue: "",
  guestCount: "",
  message: "",
  website: "", // honeypot: real users never see or fill this
};

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */

/** Keeps digits only and drops a leading 91 / 0 so we can validate a 10-digit Indian mobile. */
const cleanPhone = (v) => {
  let d = String(v).replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
  if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
  return d;
};

/** Live "98765 43210" formatting while typing. */
const formatPhone = (v) => {
  const d = cleanPhone(v).slice(0, 10);
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
};

/** Shows the typed event name when "Other" is chosen. */
const eventLabel = (f) => (f.eventType === "Other" && f.eventOther?.trim() ? f.eventOther.trim() : f.eventType);

const todayISO = () => {
  const d = new Date();
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 10);
};

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[6-9]\d{9}$/.test(cleanPhone(f.phone))) e.phone = "Enter a valid 10-digit mobile number.";
  if (f.eventType === "Other" && f.eventOther.trim().length < 2) e.eventOther = "Tell us what kind of event this is.";
  if (f.eventDate && f.eventDate < todayISO()) e.eventDate = "Pick today or a future date.";
  if (f.guestCount !== "" && (Number(f.guestCount) < 1 || Number(f.guestCount) > 100000))
    e.guestCount = "Enter a guest count between 1 and 100000.";
  return e;
};

/** Open / closed badge, always computed in Indian time. Mon–Sat 9 AM – 8 PM. */
const getOpenStatus = () => {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      hour12: false,
    }).formatToParts(new Date());
    const day = parts.find((p) => p.type === "weekday")?.value;
    const hour = Number(parts.find((p) => p.type === "hour")?.value) % 24;
    if (day === "Sun") return { open: false, text: "Closed today · Sunday by appointment" };
    if (hour >= 9 && hour < 20) return { open: true, text: "Open now · until 8 PM" };
    return { open: false, text: hour < 9 ? "Closed · opens at 9 AM" : "Closed · opens tomorrow 9 AM" };
  } catch {
    return null;
  }
};

const buildWhatsAppLink = (f) => {
  const lines = [
    "Hello Sudha House, I'd like to plan an event.",
    f.name && `Name: ${f.name.trim()}`,
    `Event: ${eventLabel(f)}`,
    f.eventDate && `Date: ${f.eventDate}`,
    f.venue && `Venue: ${f.venue.trim()}`,
    f.guestCount && `Guests: ${f.guestCount}`,
    f.message && `Details: ${f.message.trim()}`,
  ].filter(Boolean);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
};

/* ------------------------------------------------------------------ */
/* ICONS                                                               */
/* ------------------------------------------------------------------ */

const IconWhatsApp = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const svgProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const IconInstagram = () => (
  <svg {...svgProps}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);
const IconFacebook = () => (
  <svg {...svgProps}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const IconClock = () => (
  <svg {...svgProps}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4l3 3" />
  </svg>
);
const IconCopy = () => (
  <svg {...svgProps} width="16" height="16">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const IconCheck = () => (
  <svg {...svgProps} width="28" height="28" strokeWidth={2.5}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/skeventstrichy/?hl=en", Icon: IconInstagram },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61596992551897", Icon: IconFacebook },
  { label: "JustDial", href: "https://jsdl.in/DT-57S8WNK3", Icon: IconClock },
];

/* ------------------------------------------------------------------ */
/* SMALL COMPONENTS                                                    */
/* ------------------------------------------------------------------ */

function Field({ id, label, required, error, hint, children }) {
  return (
    <div className="cx-field">
      <label htmlFor={id} className="label block mb-1 !opacity-100">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      <div className="cx-msg" id={`${id}-msg`} role={error ? "alert" : undefined}>
        {error ? (
          <span style={{ color: "var(--cx-error)" }}>{error}</span>
        ) : hint ? (
          <span style={{ color: "var(--fg-muted)" }}>{hint}</span>
        ) : null}
      </div>
    </div>
  );
}

function CopyButton({ text, label }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="cx-icon-btn"
      style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
    >
      {done ? <IconCheck /> : <IconCopy />}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Contact() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(null); // holds the submitted form for the success screen
  const [status, setStatus] = useState(null);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const draftLoaded = useRef(false);
  const lastSent = useRef(0);
  const doneRef = useRef(null);

  const reduce = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
  const playVideo = !reduce && !saveData;

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.2]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);

  const minDate = useMemo(todayISO, []);

  /* ---- open/closed badge, refreshed every minute ---- */
  useEffect(() => {
    setStatus(getOpenStatus());
    const t = setInterval(() => setStatus(getOpenStatus()), 60000);
    return () => clearInterval(t);
  }, []);

  /* ---- pause the hero video when off-screen (saves mobile battery) ---- */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    if (!playVideo) {
      v.pause();
      return;
    }
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? v.play()?.catch(() => {}) : v.pause()),
      { threshold: 0.1 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [playVideo]);

  /* ---- restore a saved draft once ---- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setForm((f) => ({ ...f, ...saved, website: "" }));
      }
    } catch {
      /* storage blocked or corrupt: start fresh */
    }
    draftLoaded.current = true;
  }, []);

  /* ---- autosave the draft (debounced) ---- */
  useEffect(() => {
    if (!draftLoaded.current || sent) return;
    const t = setTimeout(() => {
      try {
        const { website, ...rest } = form;
        const hasData = Object.entries(rest).some(([k, v]) => k !== "eventType" && v);
        if (hasData) localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      } catch {
        /* ignore */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [form, sent]);

  /* ---- success screen: bring it into view and move focus for screen readers ---- */
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(() => {
      doneRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      doneRef.current?.focus({ preventScroll: true });
    }, 450);
    return () => clearTimeout(t);
  }, [sent, reduce]);

  const setField = useCallback((key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const found = validate(form);
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      toast.error("Please fix the highlighted fields.");
      const el = document.getElementById(`cx-${firstKey}`);
      el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }

    // Honeypot filled => bot. Pretend success, send nothing.
    if (form.website) {
      setSent({ ...form });
      return;
    }

    const wait = COOLDOWN_MS - (Date.now() - lastSent.current);
    if (wait > 0) {
      toast.error(`Please wait ${Math.ceil(wait / 1000)}s before sending another enquiry.`);
      return;
    }

    setLoading(true);
    try {
      const { website, ...rest } = form;
      await api.post(
        "/enquiries",
        {
          ...rest,
          name: rest.name.trim(),
          phone: cleanPhone(rest.phone),
          venue: rest.venue.trim(),
          eventOther: rest.eventType === "Other" ? rest.eventOther.trim() : "",
          // also kept in the message so the detail is never lost if the backend ignores unknown fields
          message:
            rest.eventType === "Other" && rest.eventOther.trim()
              ? `Event type: ${rest.eventOther.trim()}\n${rest.message.trim()}`.trim()
              : rest.message.trim(),
          guestCount: rest.guestCount === "" ? "" : Number(rest.guestCount),
        },
        { timeout: 12000 }
      );
      lastSent.current = Date.now();
      toast.success("Enquiry sent! We'll contact you soon.");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setSent({ ...form });
      setForm(EMPTY_FORM);
      setErrors({});
    } catch (err) {
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      toast.error(
        offline
          ? "You appear to be offline. Check your connection and try again."
          : "We couldn't send your enquiry. Try again or message us on WhatsApp."
      );
    } finally {
      setLoading(false);
    }
  };

  const pickType = (t) => {
    setField("eventType", t);
    if (t === "Other") {
      setTimeout(() => document.getElementById("cx-eventOther")?.focus({ preventScroll: false }), 250);
    } else {
      setField("eventOther", "");
    }
  };

  const scrollToForm = () =>
    document.getElementById("enquiry")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  const filled = [
    form.name.trim().length >= 2,
    /^[6-9]\d{9}$/.test(cleanPhone(form.phone)),
    Boolean(form.eventDate),
    Boolean(form.venue.trim()),
    form.guestCount !== "",
    Boolean(form.message.trim()),
  ].filter(Boolean).length;
  const progress = Math.round((filled / 6) * 100);

  const inputProps = (key, extra = {}) => ({
    id: `cx-${key}`,
    name: key,
    value: form[key],
    onChange: (e) => setField(key, e.target.value),
    className: "cx-input",
    "aria-invalid": errors[key] ? "true" : undefined,
    "aria-describedby": `cx-${key}-msg`,
    ...extra,
  });

  return (
    <>
      <style>{`
        .cx-page {
          --cx-gutter: clamp(1.25rem, 4vw, 4rem);
          --cx-error: #d64545;
          overflow-x: clip;
          max-width: 100%;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .cx-page h1, .cx-page h2 { text-wrap: balance; }
        .cx-page p { text-wrap: pretty; }
        .cx-wrap {
          width: 100%; max-width: 1400px; margin-inline: auto;
          padding-inline: var(--cx-gutter);
        }

        /* Hero: height follows the small viewport so mobile browser bars never crop it */
        .cx-hero {
          min-height: 480px; min-height: max(480px, 65svh);
          padding-top: 6rem; padding-bottom: 3rem;
        }
        .cx-title {
          display: block;
          font-size: clamp(2rem, 8.5vw + 0.25rem, 7rem);
          line-height: 1.08; letter-spacing: -0.02em;
          padding-bottom: 0.08em; overflow-wrap: normal; word-break: normal;
        }
        @media (max-height: 520px) and (orientation: landscape) {
          .cx-hero { height: auto; min-height: 100svh; padding-top: 5rem; }
          .cx-title { font-size: clamp(2rem, 9svh, 4rem); }
        }

        /* Section rhythm */
        .cx-section { padding-block: clamp(3rem, 8vw, 6rem); }
        .cx-grid { display: grid; gap: clamp(2rem, 5vw, 3rem); grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 1024px) { .cx-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3rem; } .cx-info { grid-column: span 4; } .cx-formcol { grid-column: span 8; } }
        .cx-info { display: flex; flex-direction: column; gap: clamp(1.75rem, 4vw, 2.5rem); }

        /* Info blocks: two columns on tablets so the stack is not endlessly tall */
        @media (min-width: 640px) and (max-width: 1023px) {
          .cx-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2rem; }
          .cx-info > :first-child { grid-column: 1 / -1; }
        }

        .cx-phone {
          display: inline-block; font-size: clamp(1.5rem, 6vw, 1.875rem);
          line-height: 1.3; padding-block: .25rem; min-height: 44px;
          font-variant-numeric: tabular-nums;
        }

        /* Buttons & touch targets (44px minimum) */
        .cx-icon-btn, .cx-social {
          width: 44px; height: 44px; flex: none; border-radius: 9999px; border: 1px solid;
          display: inline-flex; align-items: center; justify-content: center;
          transition: background-color .3s, color .3s, border-color .3s, transform .2s;
          -webkit-tap-highlight-color: transparent;
        }
        .cx-social { border-color: var(--border); color: var(--fg-muted); }
        .cx-social:focus-visible { background: var(--fg); color: var(--bg); border-color: var(--fg); }
        @media (hover: hover) { .cx-social:hover { background: var(--fg); color: var(--bg); border-color: var(--fg); } }
        .cx-icon-btn:active, .cx-social:active, .cx-pill:active, .cx-btn:active { transform: scale(.96); }
        .cx-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
          min-height: 52px; padding: .85rem 2rem; border-radius: 9999px;
          font-weight: 500; text-align: center; line-height: 1.4;
        }
        .cx-btn[disabled] { opacity: .55; cursor: not-allowed; }
        .cx-btn-ghost { border: 1px solid var(--border); color: var(--fg); background: transparent; transition: background-color .3s, color .3s; }
        @media (hover: hover) { .cx-btn-ghost:hover { background: var(--fg); color: var(--bg); } }

        /* Form card */
        .cx-card { border: 1px solid var(--border); border-radius: 1rem; padding: clamp(1.25rem, 4vw, 2.5rem); background: var(--card, var(--bg-soft, transparent)); scroll-margin-top: 5rem; }
        .cx-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
        .cx-row { display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 640px) { .cx-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; } }

        .cx-input {
          width: 100%; min-height: 48px; background: transparent; color: var(--fg);
          border: 0; border-bottom: 1px solid var(--border); border-radius: 0;
          padding: .6rem 0; font: inherit; font-size: 1rem; /* 16px stops iOS zoom-on-focus */
          transition: border-color .25s, box-shadow .25s; appearance: none; -webkit-appearance: none;
        }
        .cx-input::placeholder { color: var(--fg-muted); opacity: .6; }
        .cx-input:focus { outline: none; border-color: var(--fg); box-shadow: 0 1px 0 0 var(--fg); }
        .cx-input[aria-invalid="true"] { border-color: var(--cx-error); box-shadow: 0 1px 0 0 var(--cx-error); }
        .cx-input[type="date"] { min-height: 48px; }
        .cx-input[type="number"] { -moz-appearance: textfield; }
        .cx-input[type="number"]::-webkit-outer-spin-button, .cx-input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        textarea.cx-input { resize: none; line-height: 1.6; min-height: 110px; }
        .cx-msg { min-height: 1.25rem; margin-top: .35rem; font-size: .8rem; line-height: 1.4; }

        /* Pills scroll sideways on tiny screens, wrap on larger ones */
        .cx-pills { display: flex; gap: .5rem; flex-wrap: wrap; }
        .cx-pill {
          flex: none; min-height: 44px; padding: .5rem 1.1rem; border-radius: 9999px;
          font-size: .9rem; font-weight: 500; border: 1px solid var(--border); color: var(--fg);
          background: transparent; transition: all .25s; -webkit-tap-highlight-color: transparent;
        }
        @media (hover: hover) { .cx-pill:hover { border-color: var(--fg); } }
        .cx-pill[aria-checked="true"] { background: var(--fg); color: var(--bg); border-color: var(--fg); }
        .cx-pill-sm { min-height: 36px; padding: .25rem .85rem; font-size: .8rem; }

        .cx-actions { display: grid; grid-template-columns: minmax(0, 1fr); gap: .75rem; padding-top: .5rem; }
        @media (min-width: 640px) { .cx-actions { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; } }
        .cx-actions .cx-btn { width: 100%; min-width: 0; max-width: 100%; margin: 0; white-space: normal; position: relative; }

        /* Honeypot: off-screen, not display:none (some bots skip hidden fields) */
        .cx-hp { position: absolute !important; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

        /* Status badge */
        .cx-badge { display: inline-flex; align-items: center; gap: .5rem; font-size: .85rem; padding: .3rem .8rem; border-radius: 9999px; border: 1px solid var(--border); color: var(--fg); }
        .cx-dot { width: 8px; height: 8px; border-radius: 9999px; background: #9ca3af; }
        .cx-dot[data-open="true"] { background: #22c55e; box-shadow: 0 0 0 0 rgba(34,197,94,.6); animation: cx-pulse 2s infinite; }
        @keyframes cx-pulse { 70% { box-shadow: 0 0 0 7px rgba(34,197,94,0); } 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); } }

        /* Map: colour on touch devices (no hover there), grey on desktop until hover */
        .cx-map { height: clamp(280px, 55vw, 420px); }
        @media (hover: hover) { .cx-map-frame { filter: grayscale(1); transition: filter .7s; } .cx-map-frame:hover, .cx-map-frame:focus-within { filter: grayscale(0); } }

        /* Hero CTA */
        .cx-cta {
          margin-top: 1.75rem; min-height: 48px; padding: .6rem 1.5rem; border-radius: 9999px;
          border: 1px solid rgba(255,255,255,.4); background: rgba(255,255,255,.08);
          backdrop-filter: blur(6px); color: #fff; font-size: .9rem; font-weight: 500;
          transition: background-color .3s, color .3s; -webkit-tap-highlight-color: transparent;
        }
        .cx-cta:active { transform: scale(.97); }
        @media (hover: hover) { .cx-cta:hover { background: #fff; color: #000; } }

        /* Quick actions: phones and tablets only; the form comes first, details after */
        .cx-quick { grid-column: 1 / -1; order: -2; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
        .cx-quick-btn {
          min-height: 52px; display: flex; align-items: center; justify-content: center;
          border: 1px solid var(--border); border-radius: .75rem; color: var(--fg);
          font-size: .9rem; font-weight: 500; text-align: center; -webkit-tap-highlight-color: transparent;
          transition: background-color .25s, transform .2s;
        }
        .cx-quick-btn:active { transform: scale(.97); background: var(--bg-soft, transparent); }
        @media (max-width: 1023px) { .cx-formcol { order: -1; } }
        @media (min-width: 1024px) {
          .cx-quick { display: none; }
          .cx-info { position: sticky; top: 6.5rem; align-self: start; }
        }

        /* Form structure */
        .cx-group {
          margin: .75rem 0 0; padding-bottom: .6rem; border-bottom: 1px solid var(--border);
          font-size: .85rem; font-weight: 600; letter-spacing: .02em; color: var(--fg-muted);
        }
        .cx-group:first-child { margin-top: 0; }
        .cx-progress { height: 3px; border-radius: 9999px; background: var(--border); overflow: hidden; margin-bottom: 2rem; }
        .cx-progress > span { display: block; height: 100%; background: var(--fg); transition: width .4s cubic-bezier(.22,1,.36,1); }

        /* iOS date field + browser autofill keep the theme colours */
        .cx-input::-webkit-date-and-time-value { text-align: left; min-height: 1.5em; }
        .cx-input::-webkit-calendar-picker-indicator { opacity: .6; cursor: pointer; }
        .cx-input:-webkit-autofill, .cx-input:-webkit-autofill:focus {
          -webkit-text-fill-color: var(--fg);
          transition: background-color 9999s ease-out 0s;
          box-shadow: 0 0 0 1000px transparent inset;
        }

        /* Very small phones */
        @media (max-width: 359px) {
          .cx-quick-btn { font-size: .8rem; }
          .cx-card { padding: 1rem; }
        }

        .cx-hint { margin: -.4rem 0 0; font-size: .85rem; line-height: 1.5; color: var(--fg-muted); }

        /* ---- Small-screen overlap fixes ---- */
        .cx-field, .cx-row > *, .cx-info > *, .cx-formcol, .cx-card { min-width: 0; }
        .cx-input { display: block; min-width: 0; max-width: 100%; box-sizing: border-box; }
        .cx-page .label { line-height: 1.6; overflow-wrap: anywhere; }
        .cx-page .cx-phone { line-height: 1.35; }
        .cx-card h2 { line-height: 1.2 !important; overflow-wrap: break-word; }
        .cx-page address, .cx-page .cx-msg, .cx-page .cx-badge { overflow-wrap: anywhere; }
        .cx-badge { max-width: 100%; }
        .cx-actions .cx-btn { height: auto; }

        @media (max-width: 479px) {
          .cx-section { padding-bottom: 6rem; } /* clears the floating WhatsApp button */
          .cx-card { padding: 1.1rem; border-radius: .85rem; }
          .cx-form { gap: 1rem; }
          .cx-pill:not(.cx-pill-sm) { padding: .45rem .9rem; font-size: .85rem; }
          .cx-btn { padding-inline: 1.1rem; font-size: .95rem; }
          .cx-quick-btn { font-size: .85rem; padding-inline: .25rem; }
          .cx-group { font-size: .8rem; }
          .cx-card h2 { font-size: 1.75rem !important; }
          .cx-info { gap: 1.5rem; }
        }

        .cx-page :focus-visible { outline: 2px solid var(--fg); outline-offset: 3px; }
        .cx-input:focus-visible { outline: none; }

        @media (prefers-reduced-motion: reduce) {
          .cx-dot[data-open="true"] { animation: none; }
          .cx-page * { scroll-behavior: auto !important; }
        }
      `}</style>

      <div className="cx-page">
        <div className="noise-overlay" />
        <Navbar />

        {/* ================= HERO ================= */}
        <section ref={heroRef} className="cx-hero relative flex items-center justify-center overflow-hidden isolate">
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

          <motion.div style={{ y: textY }} className="cx-wrap relative z-10 text-center text-white">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="label mb-5 md:mb-6 !text-white/80"
            >
              Let's talk
            </motion.p>
            {/* One h1 for SEO and screen readers; animated words are visual only */}
            <h1 aria-label="Plan your next celebration.">
              <span aria-hidden="true" className="block">
                <SplitText text="Plan your" as="span" className="cx-title text-white" stagger={0.05} />
                <SplitText
                  text="next celebration."
                  as="span"
                  className="cx-title text-white italic font-light"
                  stagger={0.05}
                  delay={0.3}
                />
              </span>
            </h1>
            <motion.button
              type="button"
              onClick={scrollToForm}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="cx-cta"
            >
              Start your enquiry <span aria-hidden="true">↓</span>
            </motion.button>
          </motion.div>
        </section>

        {/* ================= CONTACT ================= */}
        <section className="cx-section" style={{ backgroundColor: "var(--bg)" }}>
          <div className="cx-wrap cx-grid">
            <nav className="cx-quick" aria-label="Quick contact">
              <a href={PHONES[0].tel} className="cx-quick-btn">Call</a>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="cx-quick-btn">WhatsApp</a>
              <a href={DIRECTIONS} target="_blank" rel="noreferrer" className="cx-quick-btn">Directions</a>
            </nav>
            {/* ---- Info column ---- */}
            <div className="cx-info">
              <Reveal>
                <p className="label mb-3">Studio</p>
                <address className="not-italic text-base md:text-lg leading-relaxed" style={{ color: "var(--fg)" }}>
                  No.17, Vasantha Nagar,
                  <br />
                  Viswas Nagar Extension,
                  <br />
                  Karumandapam, Trichy,
                  <br />
                  Tamil Nadu
                </address>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={DIRECTIONS}
                    target="_blank"
                    rel="noreferrer"
                    className="cx-btn cx-btn-ghost !min-h-[44px] !py-2 !px-5 text-sm"
                  >
                    Get directions
                  </a>
                  <CopyButton text={ADDRESS} label="Copy studio address" />
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="label mb-3">Call</p>
                <div className="flex flex-col">
                  {PHONES.map((p) => (
                    <a
                      key={p.tel}
                      href={p.tel}
                      className="cx-phone display-md link-underline"
                      style={{ color: "var(--fg)" }}
                      data-cursor="Call"
                    >
                      {p.display}
                    </a>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <p className="label mb-3">Message</p>
                <Magnetic>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary inline-flex items-center gap-2 !min-h-[48px]"
                    data-cursor="Chat"
                  >
                    <IconWhatsApp />
                    WhatsApp us
                  </a>
                </Magnetic>
              </Reveal>

              <Reveal delay={0.3}>
                <p className="label mb-3">Follow</p>
                <div className="flex gap-3">
                  {SOCIALS.map(({ label, href, Icon }) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="cx-social">
                      <Icon />
                    </a>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.4}>
                <p className="label mb-3">Hours</p>
                <p className="leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  Mon – Sat: 9 AM – 8 PM
                  <br />
                  Sunday: By appointment
                </p>
                {status && (
                  <p className="cx-badge mt-3" role="status">
                    <span className="cx-dot" data-open={status.open} aria-hidden="true" />
                    {status.text}
                  </p>
                )}
              </Reveal>
            </div>

            {/* ---- Form column ---- */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.8, ease: EASE }}
              className="cx-formcol"
            >
              <div id="enquiry" className="cx-card">
                <AnimatePresence mode="wait" initial={false}>
                  {sent ? (
                    <motion.div
                      key="done"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="text-center py-6 md:py-10"
                      role="status"
                    >
                      <span
                        className="mx-auto mb-6 flex w-16 h-16 items-center justify-center rounded-full"
                        style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}
                      >
                        <IconCheck />
                      </span>
                      <h2 ref={doneRef} tabIndex={-1} className="display-md !text-3xl md:!text-4xl mb-3 outline-none" style={{ color: "var(--fg)" }}>
                        Thank you{sent.name ? `, ${sent.name.trim().split(" ")[0]}` : ""}.
                      </h2>
                      <p className="mx-auto max-w-md leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                        We received your {eventLabel(sent).toLowerCase()} enquiry and will call you on{" "}
                        {cleanPhone(sent.phone) || "your number"} within one working day.
                      </p>
                      <div className="cx-actions !justify-center mt-8">
                        <a
                          href={buildWhatsAppLink(sent)}
                          target="_blank"
                          rel="noreferrer"
                          className="cx-btn cx-btn-ghost"
                        >
                          <IconWhatsApp /> Continue on WhatsApp
                        </a>
                        <button type="button" className="cx-btn cx-btn-ghost" onClick={() => setSent(null)}>
                          Send another enquiry
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="label mb-2">Enquiry form</p>
                      <h2 className="display-md !text-3xl md:!text-4xl mb-2" style={{ color: "var(--fg)" }}>
                        Tell us about your event
                      </h2>
                      <p className="mb-5 text-sm md:text-base" style={{ color: "var(--fg-muted)" }}>
                        Fields marked * are required. Your answers are saved on this device until you send.
                      </p>
                      <div className="cx-progress" role="progressbar" aria-label="Form completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                        <span style={{ width: `${progress}%` }} />
                      </div>

                      <form onSubmit={submit} noValidate className="cx-form">
                        <p className="cx-group">Your details</p>
                        <div className="cx-row">
                          <Field id="cx-name" label="Your name" required error={errors.name}>
                            <input
                              {...inputProps("name", {
                                type: "text",
                                placeholder: "Jane Doe",
                                autoComplete: "name",
                                required: true,
                                maxLength: 80,
                              })}
                            />
                          </Field>
                          <Field
                            id="cx-phone"
                            label="Phone"
                            required
                            error={errors.phone}
                            hint="10-digit mobile, we'll call or WhatsApp you."
                          >
                            <input
                              {...inputProps("phone", {
                                type: "tel",
                                inputMode: "tel",
                                onChange: (e) => setField("phone", formatPhone(e.target.value)),
                                placeholder: "98765 43210",
                                autoComplete: "tel-national",
                                required: true,
                                maxLength: 16,
                              })}
                            />
                          </Field>
                        </div>

                        <p className="cx-group">Your event</p>

                        <div className="cx-field">
                          <span id="cx-type-label" className="label block mb-2 !opacity-100">
                            Event type
                          </span>
                          <div className="cx-pills" role="radiogroup" aria-labelledby="cx-type-label">
                            {EVENT_TYPES.map((t) => (
                              <button
                                key={t}
                                type="button"
                                role="radio"
                                aria-checked={form.eventType === t}
                                onClick={() => pickType(t)}
                                className="cx-pill"
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="cx-hint" aria-live="polite">{EVENT_HINTS[form.eventType]}</p>
                        <AnimatePresence initial={false}>
                          {form.eventType === "Other" && (
                            <motion.div
                              key="other"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              style={{ overflow: "hidden", paddingBlock: "2px" }}
                            >
                              <Field id="cx-eventOther" label="What kind of event?" required error={errors.eventOther}>
                                <input
                                  {...inputProps("eventOther", {
                                    type: "text",
                                    placeholder: "e.g. Anniversary, Baby shower, Housewarming",
                                    autoComplete: "off",
                                    maxLength: 60,
                                    required: true,
                                  })}
                                />
                              </Field>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="cx-row">
                          <Field id="cx-eventDate" label="Event date" error={errors.eventDate}>
                            <input {...inputProps("eventDate", { type: "date", min: minDate })} />
                          </Field>
                          <Field id="cx-venue" label="Venue / location">
                            <input
                              {...inputProps("venue", {
                                type: "text",
                                placeholder: "Trichy",
                                autoComplete: "off",
                                maxLength: 120,
                              })}
                            />
                          </Field>
                        </div>

                        <Field id="cx-guestCount" label="Estimated guests" error={errors.guestCount}>
                          <input
                            {...inputProps("guestCount", {
                              type: "number",
                              inputMode: "numeric",
                              min: 1,
                              max: 100000,
                              placeholder: "200",
                            })}
                          />
                          <div className="flex flex-wrap gap-2 mt-3" role="radiogroup" aria-label="Quick guest counts">
                            {GUEST_PRESETS.map((n) => (
                              <button
                                key={n}
                                type="button"
                                role="radio"
                                aria-checked={String(form.guestCount) === String(n)}
                                onClick={() => setField("guestCount", String(n))}
                                className="cx-pill cx-pill-sm"
                              >
                                {n === 500 ? "500+" : n}
                              </button>
                            ))}
                          </div>
                        </Field>

                        <p className="cx-group">More details</p>

                        <Field id="cx-message"
                          label="Tell us more"
                          hint={`${form.message.length}/${MAX_MESSAGE}`}
                        >
                          <textarea
                            {...inputProps("message", {
                              rows: 4,
                              maxLength: MAX_MESSAGE,
                              placeholder: "Your vision, special requests, anything we should know...",
                            })}
                          />
                        </Field>

                        {/* Honeypot */}
                        <div className="cx-hp" aria-hidden="true">
                          <label htmlFor="cx-website">Leave this field empty</label>
                          <input
                            id="cx-website"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={form.website}
                            onChange={(e) => setField("website", e.target.value)}
                          />
                        </div>

                        <div className="cx-actions">
                          <button
                              type="submit"
                              disabled={loading}
                              aria-busy={loading}
                              className="btn-primary cx-btn"
                              data-cursor="Send"
                            >
                              {loading ? "Sending..." : "Send enquiry →"}
                            </button>
                          <a
                            href={buildWhatsAppLink(form)}
                            target="_blank"
                            rel="noreferrer"
                            className="cx-btn cx-btn-ghost"
                          >
                            <IconWhatsApp /> Send on WhatsApp
                          </a>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= MAP ================= */}
        <section className="border-t" style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}>
          <div className="cx-wrap cx-section">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
              <p className="label">Find us</p>
              <a
                href={DIRECTIONS}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-sm font-medium"
                style={{ color: "var(--fg)" }}
              >
                Open in Google Maps
              </a>
            </div>
            <div
              className="cx-map-frame rounded-xl overflow-hidden border"
              style={{ borderColor: "var(--border)" }}
            >
              <iframe
                title="Sudha House studio location in Karumandapam, Trichy"
                src={MAP_SRC}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="cx-map w-full border-0 block"
              />
            </div>
          </div>
        </section>

        <WhatsAppFloat />
        <Footer />
      </div>
    </>
  );
}