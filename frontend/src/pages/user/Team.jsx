import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Reveal from "../../components/Reveal";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

/* ------------------------------------------------------------------ */
/* CONSTANTS + HELPERS                                                 */
/* ------------------------------------------------------------------ */

const LINE = "color-mix(in srgb, var(--fg) 22%, transparent)"; // tree line colour
const ROLE_LABEL = { founder: "Founder", manager: "Manager", member: "Team Member" };

const LEVELS = [
  { role: "founder", eyebrow: "Level 01", title: "Founder", titleMany: "Founders" },
  { role: "manager", eyebrow: "Level 02", title: "Manager", titleMany: "Managers" },
  { role: "member", eyebrow: "Level 03", title: "Team Member", titleMany: "Team Members" },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "founder", label: "Founder" },
  { key: "manager", label: "Managers" },
  { key: "member", label: "Team" },
];

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

// Cloudinary: ask for a smaller, auto-format image (faster on mobile)
const optimize = (url, w) =>
  url && url.includes("/upload/") ? url.replace("/upload/", `/upload/w_${w},c_limit,f_auto,q_auto/`) : url;

const chunk = (arr, n) => {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};

// how many cards per row at the current screen width
const getCols = () => {
  if (typeof window === "undefined") return 1;
  const w = window.innerWidth;
  if (w >= 1280) return 4;
  if (w >= 1024) return 3;
  if (w >= 640) return 2;
  return 1;
};

function useCols() {
  const [cols, setCols] = useState(getCols);
  useEffect(() => {
    const onResize = () => setCols(getCols());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return cols;
}

/* ------------------------------------------------------------------ */
/* SMALL UI PIECES                                                     */
/* ------------------------------------------------------------------ */

/* Photo with initials fallback (also used if the image fails to load) */
function Photo({ m, width = 600, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!m.photo || failed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center font-display font-bold text-4xl sm:text-5xl tracking-tight"
        style={{ backgroundColor: "var(--bg-soft)", color: "var(--fg-muted)" }}
        aria-label={m.name}
      >
        {initials(m.name)}
      </div>
    );
  }

  return (
    <img
      src={optimize(m.photo, width)}
      alt={m.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover object-top ${className}`}
    />
  );
}

/* One labelled fact: Age / Qualification / Specialist */
const Fact = ({ label, value, className = "" }) => (
  <div className={`min-w-0 ${className}`}>
    <p className="label !text-[0.6rem] !tracking-[0.22em] mb-1">{label}</p>
    <p className="text-sm font-medium leading-snug break-words" style={{ color: "var(--fg)" }}>
      {value}
    </p>
  </div>
);

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

/* ---------- Founder: large feature card ---------- */
function FounderCard({ m, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(m)}
      data-cursor="View"
      className={`group w-full text-left grid md:grid-cols-5 gap-5 md:gap-10 items-center rounded-3xl border p-3 sm:p-5 md:p-8 transition-shadow duration-500 hover:shadow-2xl ${focusRing}`}
      style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
    >
      <div className="md:col-span-2 aspect-square sm:aspect-[4/3] md:aspect-[4/5] rounded-2xl overflow-hidden">
        <Photo m={m} width={900} className="transition-transform duration-700 group-hover:scale-105" />
      </div>

      <div className="md:col-span-3 min-w-0 px-1 pb-2 md:pb-0">
        <span
          className="inline-block font-mono text-[0.65rem] uppercase tracking-[0.25em] px-3 py-1.5 rounded-full mb-4"
          style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}
        >
          Founder
        </span>
        <h3
          className="font-display font-bold tracking-tight leading-[1.05] text-[clamp(1.75rem,5vw,3rem)]"
          style={{ color: "var(--fg)" }}
        >
          {m.name}
        </h3>
        {m.designation && (
          <p className="mt-2 text-base md:text-lg" style={{ color: "var(--fg-muted)" }}>
            {m.designation}
          </p>
        )}

        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-5 py-5 my-5 border-y"
          style={{ borderColor: "var(--border)" }}
        >
          <Fact label="Age" value={`${m.age} yrs`} />
          <Fact label="Qualification" value={m.qualification} />
          <Fact label="Specialist" value={m.specialist} className="col-span-2 sm:col-span-1" />
        </div>

        {m.description && (
          <p className="text-sm md:text-base leading-relaxed line-clamp-4" style={{ color: "var(--fg-muted)" }}>
            {m.description}
          </p>
        )}
        <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.25em] transition-transform duration-300 group-hover:translate-x-1" style={{ color: "var(--fg)" }}>
          View profile →
        </p>
      </div>
    </button>
  );
}

/* ---------- Manager / member card ---------- */
function MemberCard({ m, onOpen, compact }) {
  const base = `group w-full h-full text-left rounded-2xl border overflow-hidden transition-all duration-500 hover:shadow-xl ${focusRing}`;
  const style = { backgroundColor: "var(--card)", borderColor: "var(--border)" };

  /* Mobile: compact horizontal card, sits on the tree branch */
  if (compact) {
    return (
      <button type="button" onClick={() => onOpen(m)} className={`${base} flex`} style={style}>
        <div className="w-[92px] min-[400px]:w-28 shrink-0 self-stretch min-h-[140px]">
          <Photo m={m} width={400} />
        </div>
        <div className="p-3.5 min-w-0 flex-1 flex flex-col">
          <h3 className="font-display font-semibold text-lg leading-tight tracking-tight" style={{ color: "var(--fg)" }}>
            {m.name}
          </h3>
          <p className="text-xs mt-0.5 mb-2.5 truncate" style={{ color: "var(--accent)" }}>
            {m.designation || ROLE_LABEL[m.role]}
          </p>
          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
            <span className="label !text-[0.55rem]">Age</span>
            <span style={{ color: "var(--fg)" }}>{m.age} yrs</span>
            <span className="label !text-[0.55rem]">Qual.</span>
            <span className="break-words" style={{ color: "var(--fg)" }}>{m.qualification}</span>
            <span className="label !text-[0.55rem]">Skill</span>
            <span className="break-words" style={{ color: "var(--fg)" }}>{m.specialist}</span>
          </div>
          <p className="mt-auto pt-2.5 font-mono text-[0.6rem] uppercase tracking-[0.2em]" style={{ color: "var(--fg-muted)" }}>
            Tap for details →
          </p>
        </div>
      </button>
    );
  }

  /* Tablet / desktop: vertical card */
  return (
    <button type="button" onClick={() => onOpen(m)} data-cursor="View" className={`${base} flex flex-col hover:-translate-y-1`} style={style}>
      <div className="aspect-[4/5] overflow-hidden">
        <Photo m={m} width={600} className="transition-transform duration-700 group-hover:scale-105" />
      </div>
      <div className="p-5 flex-1 flex flex-col min-w-0 w-full">
        <h3 className="font-display font-semibold text-xl leading-tight tracking-tight" style={{ color: "var(--fg)" }}>
          {m.name}
        </h3>
        <p className="text-sm mt-1 mb-4 truncate" style={{ color: "var(--accent)" }}>
          {m.designation || ROLE_LABEL[m.role]}
        </p>
        <div className="grid grid-cols-3 gap-3 pt-4 mt-auto border-t" style={{ borderColor: "var(--border)" }}>
          <Fact label="Age" value={m.age} />
          <Fact label="Qualification" value={m.qualification} className="col-span-2" />
          <Fact label="Specialist" value={m.specialist} className="col-span-3" />
        </div>
        <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.2em] transition-transform duration-300 group-hover:translate-x-1" style={{ color: "var(--fg)" }}>
          View profile →
        </p>
      </div>
    </button>
  );
}

/* ---------- Detail popup (bottom sheet on mobile, dialog on desktop) ---------- */
function ProfileModal({ m, onClose }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-end md:items-center justify-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={m.name}
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
        className="relative w-full md:max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border grid md:grid-cols-5"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border"
          style={{ backgroundColor: "color-mix(in srgb, var(--bg) 85%, transparent)", borderColor: "var(--border)", color: "var(--fg)" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="md:col-span-2 aspect-[4/3] md:aspect-auto md:min-h-[420px]">
          <Photo m={m} width={900} />
        </div>

        <div className="md:col-span-3 p-6 sm:p-8 md:p-10 min-w-0">
          <span
            className="inline-block font-mono text-[0.65rem] uppercase tracking-[0.25em] px-3 py-1.5 rounded-full mb-4"
            style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}
          >
            {ROLE_LABEL[m.role]}
          </span>
          <h3 className="font-display font-bold tracking-tight leading-[1.05] text-3xl md:text-4xl pr-10" style={{ color: "var(--fg)" }}>
            {m.name}
          </h3>
          {m.designation && (
            <p className="mt-2 text-base md:text-lg" style={{ color: "var(--fg-muted)" }}>
              {m.designation}
            </p>
          )}

          <div className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 my-6 border-y" style={{ borderColor: "var(--border)" }}>
            <Fact label="Age" value={`${m.age} yrs`} />
            <Fact label="Qualification" value={m.qualification} />
            <Fact label="Specialist" value={m.specialist} className="col-span-2" />
          </div>

          {m.description ? (
            <p className="text-sm md:text-base leading-relaxed whitespace-pre-line" style={{ color: "var(--fg-muted)" }}>
              {m.description}
            </p>
          ) : (
            <p className="text-sm italic" style={{ color: "var(--fg-muted)" }}>No additional details.</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Loading skeleton ---------- */
const Skeleton = () => (
  <div className="container-fluid py-16 space-y-6 animate-pulse" aria-label="Loading team">
    <div className="h-72 rounded-3xl" style={{ backgroundColor: "var(--bg-soft)" }} />
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-64 rounded-2xl" style={{ backgroundColor: "var(--bg-soft)" }} />
      ))}
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* TREE LEVEL                                                          */
/* ------------------------------------------------------------------ */

function Level({ level, items, cols, onOpen }) {
  const mobile = cols === 1;
  const heading = items.length > 1 ? level.titleMany : level.title;
  const isFounder = level.role === "founder";

  /* ===== MOBILE: spine on the left, every card hangs off a branch ===== */
  if (mobile) {
    return (
      <div className="relative">
        {/* level node */}
        <div className="relative pl-11 mb-5">
          <span
            className="absolute left-[13px] top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-[3px]"
            style={{ backgroundColor: "var(--accent)", borderColor: "var(--bg)", boxShadow: "0 0 0 1px var(--accent)" }}
          />
          <p className="label">[ {level.eyebrow} ]</p>
          <h2 className="font-display font-bold text-3xl tracking-tight leading-none mt-1" style={{ color: "var(--fg)" }}>
            {heading}
            <span className="ml-2 font-mono text-xs align-middle font-medium" style={{ color: "var(--fg-muted)" }}>
              ×{items.length}
            </span>
          </h2>
        </div>

        <div className="space-y-5">
          {items.map((m, i) => (
            <Reveal key={m._id} delay={Math.min(i, 3) * 0.06} y={24}>
              <div className="relative pl-11">
                <span className="absolute left-[13px] top-9 h-px w-[22px]" style={{ backgroundColor: LINE }} />
                <span
                  className="absolute left-[13px] top-9 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                  style={{ backgroundColor: "var(--fg)" }}
                />
                {isFounder ? <FounderCard m={m} onOpen={onOpen} /> : <MemberCard m={m} onOpen={onOpen} compact />}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    );
  }

  /* ===== TABLET / DESKTOP: centre trunk, rows hang off a horizontal rail ===== */
  return (
    <div className="relative">
      {/* level node (masks the trunk behind it) */}
      <div className="relative z-10 flex justify-center">
        <div
          className="flex items-center gap-3 px-5 py-3 rounded-full border"
          style={{ backgroundColor: "var(--bg)", borderColor: LINE }}
        >
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
          <span className="label">{level.eyebrow}</span>
          <h2 className="font-display font-bold text-xl lg:text-2xl tracking-tight leading-none" style={{ color: "var(--fg)" }}>
            {heading}
          </h2>
          <span className="font-mono text-xs" style={{ color: "var(--fg-muted)" }}>×{items.length}</span>
        </div>
      </div>

      {isFounder ? (
        <div className="relative z-10 max-w-4xl mx-auto pt-9 space-y-6">
          {items.map((m) => (
            <Reveal key={m._id}>
              <FounderCard m={m} onOpen={onOpen} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div>
          {chunk(items, cols).map((row, ri) => (
            <div key={ri} className="flex justify-center">
              {row.map((m, i) => {
                const first = i === 0;
                const last = i === row.length - 1;
                const single = row.length === 1;
                return (
                  <div key={m._id} className="relative flex px-3 pt-9 pb-3" style={{ width: `${100 / cols}%` }}>
                    {/* vertical stub */}
                    <span className="absolute top-0 left-1/2 w-px h-9" style={{ backgroundColor: LINE }} />
                    {/* horizontal rail segment */}
                    {!single && (
                      <span
                        className="absolute top-0 h-px"
                        style={{ backgroundColor: LINE, left: first ? "50%" : 0, right: last ? "50%" : 0 }}
                      />
                    )}
                    <Reveal delay={(i % 4) * 0.08} className="w-full relative z-10">
                      <MemberCard m={m} onOpen={onOpen} />
                    </Reveal>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const cols = useCols();

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    api
      .get("/team")
      .then((r) => setTeam(Array.isArray(r.data) ? r.data : []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const closeModal = useCallback(() => setSelected(null), []);

  const counts = useMemo(
    () => ({
      all: team.length,
      founder: team.filter((m) => m.role === "founder").length,
      manager: team.filter((m) => m.role === "manager").length,
      member: team.filter((m) => m.role === "member").length,
    }),
    [team]
  );

  // search applies on top of the selected tab
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (m) =>
      !q ||
      [m.name, m.designation, m.specialist, m.qualification].filter(Boolean).join(" ").toLowerCase().includes(q);
    const out = {};
    LEVELS.forEach((l) => {
      out[l.role] = tab === "all" || tab === l.role ? team.filter((m) => m.role === l.role && matches(m)) : [];
    });
    return out;
  }, [team, tab, query]);

  const visibleLevels = LEVELS.filter((l) => groups[l.role].length > 0);
  const mobile = cols === 1;

  return (
    <div style={{ backgroundColor: "var(--bg)" }}>
      <Navbar />

      {/* ================= HERO (always dark, keeps the transparent navbar readable) ================= */}
      <section className="pt-32 pb-14 md:pt-44 md:pb-20 relative overflow-hidden" style={{ backgroundColor: "#0A0A0A" }}>
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <div className="container-fluid relative">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="label !text-white mb-5"
          >
            [ About Team ]
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.19, 1, 0.22, 1] }}
            className="display-lg text-white max-w-4xl"
          >
            The people behind every celebration.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-6 max-w-2xl text-base md:text-lg text-white/60 leading-relaxed"
          >
            From the founder's vision to the hands on the ground — meet the team that plans, cooks and delivers your events with care.
          </motion.p>

          {!loading && !error && team.length > 0 && (
            <div className="mt-10 grid grid-cols-3 max-w-md gap-4 border-t border-white/10 pt-6">
              {[
                ["Founder", counts.founder],
                ["Managers", counts.manager],
                ["Team", counts.member],
              ].map(([l, v]) => (
                <div key={l}>
                  <p className="font-display font-bold text-3xl text-white leading-none">{v}</p>
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-white/50 mt-2">{l}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= FILTER BAR ================= */}
      {!loading && !error && team.length > 0 && (
        <div className="container-fluid pt-8 md:pt-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div
              className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 md:mx-0 md:px-0"
              role="tablist"
              aria-label="Filter team"
            >
              {TABS.map((t) => {
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.key)}
                    className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors ${focusRing}`}
                    style={{
                      backgroundColor: active ? "var(--fg)" : "transparent",
                      color: active ? "var(--bg)" : "var(--fg)",
                      borderColor: active ? "var(--fg)" : "var(--border)",
                    }}
                  >
                    {t.label}
                    <span className="font-mono text-[0.65rem] opacity-60">{counts[t.key]}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-72">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--fg-muted)" strokeWidth="2" strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or skill..."
                aria-label="Search team"
                className="w-full bg-transparent border rounded-full pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-[var(--accent)] transition"
                style={{ borderColor: "var(--border)", color: "var(--fg)" }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= STATES ================= */}
      {loading && <Skeleton />}

      {!loading && error && (
        <div className="container-fluid py-24 text-center">
          <p className="font-display text-2xl mb-2" style={{ color: "var(--fg)" }}>Couldn't load the team</p>
          <p className="text-sm mb-6" style={{ color: "var(--fg-muted)" }}>Please check your connection and try again.</p>
          <button type="button" onClick={load} className="btn-primary">Try again</button>
        </div>
      )}

      {!loading && !error && team.length === 0 && (
        <div className="container-fluid py-24 text-center">
          <p className="font-display text-2xl mb-2" style={{ color: "var(--fg)" }}>Team details coming soon</p>
          <p className="text-sm" style={{ color: "var(--fg-muted)" }}>We're getting our introductions ready.</p>
        </div>
      )}

      {!loading && !error && team.length > 0 && visibleLevels.length === 0 && (
        <div className="container-fluid py-20 text-center">
          <p className="font-display text-xl mb-2" style={{ color: "var(--fg)" }}>No one matches "{query}"</p>
          <button
            type="button"
            onClick={() => { setQuery(""); setTab("all"); }}
            className="text-sm underline"
            style={{ color: "var(--fg-muted)" }}
          >
            Clear filters
          </button>
        </div>
      )}

      {/* ================= THE TREE ================= */}
      {!loading && !error && visibleLevels.length > 0 && (
        <section className="container-fluid pt-10 md:pt-14 pb-16 md:pb-24">
          <div className="relative max-w-7xl mx-auto">
            {/* trunk */}
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-px left-[13px] md:left-1/2"
              style={{ backgroundColor: LINE }}
            />
            {/* end cap */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-[13px] md:left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: "var(--fg)" }}
            />

            <div className={`relative ${mobile ? "space-y-12 pb-8" : "space-y-14 pb-10"}`}>
              {visibleLevels.map((l) => (
                <Level key={l.role} level={l} items={groups[l.role]} cols={cols} onOpen={setSelected} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="py-16 md:py-24 text-center" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid">
          <h2 className="display-md mb-3" style={{ color: "var(--bg)" }}>Let's plan your event together.</h2>
          <p className="mb-8 max-w-md mx-auto text-sm md:text-base" style={{ color: "var(--bg)", opacity: 0.6 }}>
            Tell us about your celebration and our team will take it from there.
          </p>
          <Link to="/contact" className="btn-pill" style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}>
            Get in touch →
          </Link>
        </div>
      </section>

      <Footer />
      <WhatsAppFloat />

      <AnimatePresence>{selected && <ProfileModal key={selected._id} m={selected} onClose={closeModal} />}</AnimatePresence>
    </div>
  );
}