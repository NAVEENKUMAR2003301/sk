import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const inputCls =
  "w-full bg-transparent border rounded-xl px-4 py-3 text-base focus:outline-none focus:border-[var(--accent)] transition";
const inputStyle = { borderColor: "var(--border)", color: "var(--fg)" };

const Star = ({ filled }) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill={filled ? "var(--accent)" : "none"} stroke={filled ? "var(--accent)" : "var(--fg-muted)"} strokeWidth="1.6" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/* Pop-up form where a visitor writes a review (bottom sheet on phones) */
export default function TestimonialForm({ onClose }) {
  const [form, setForm] = useState({ name: "", role: "", message: "", rating: 0, website: "" });
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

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

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const shown = hover || form.rating;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.rating) return setError("Please tap the stars to give a rating.");
    setSending(true);
    try {
      await api.post("/testimonials", form);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.msg || "Couldn't send right now. Please try again.");
    }
    setSending(false);
  };

  return (
    <motion.div
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Write a review"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
        className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border p-6 sm:p-8"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 w-11 h-11 rounded-full border flex items-center justify-center"
          style={{ borderColor: "var(--border)", color: "var(--fg)" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {done ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center" style={{ backgroundColor: "var(--accent)" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--fg)" }}>Thank you!</h3>
            <p className="text-sm mb-6" style={{ color: "var(--fg-muted)" }}>
              We really appreciate you taking the time to share your experience with us.
            </p>
            <button type="button" onClick={onClose} className="btn-primary">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="pr-10">
              <p className="label mb-2">[ Your Review ]</p>
              <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight leading-tight" style={{ color: "var(--fg)" }}>
                How was your experience?
              </h3>
            </div>

            {/* star rating */}
            <div>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={form.rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setForm({ ...form, rating: n })}
                    className="p-1 -m-0.5 transition-transform hover:scale-110"
                  >
                    <Star filled={n <= shown} />
                  </button>
                ))}
                <span className="ml-3 text-sm font-medium" style={{ color: "var(--fg-muted)" }}>{LABELS[shown]}</span>
              </div>
            </div>

            <div>
              <label className="label block mb-2 !opacity-100">Your Name</label>
              <input className={inputCls} style={inputStyle} placeholder="e.g. Ramesh Kumar" required maxLength={60} value={form.name} onChange={set("name")} />
            </div>

            <div>
              <label className="label block mb-2 !opacity-100">Event / Company (Optional)</label>
              <input className={inputCls} style={inputStyle} placeholder="e.g. Wedding, Birthday, HR Manager" maxLength={80} value={form.role} onChange={set("role")} />
            </div>

            <div>
              <label className="label block mb-2 !opacity-100">Your Review</label>
              <textarea className={`${inputCls} resize-none`} style={inputStyle} rows="4" placeholder="Tell us what you liked..." required minLength={10} maxLength={600} value={form.message} onChange={set("message")} />
              <p className="text-right text-xs mt-1 font-mono" style={{ color: "var(--fg-muted)" }}>{form.message.length}/600</p>
            </div>

            {/* honeypot — hidden from people, bots fill it in */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set("website")} className="absolute -left-[9999px] w-px h-px opacity-0" />

            {error && <p className="text-sm text-red-500" role="alert">{error}</p>}

            <button disabled={sending} className="btn-primary w-full disabled:opacity-50">
              {sending ? "Sending..." : "Submit Review"}
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
