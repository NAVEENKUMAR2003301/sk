import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import Reveal from "./Reveal";
import TestimonialForm from "./TestimonialForm";
import api from "../api/axios";

const GAP = 16; // px, must match gap-4 below

const Stars = ({ n }) => (
  <div className="flex gap-0.5" aria-label={`${n} out of 5 stars`} role="img">
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i <= n ? "var(--accent)" : "none"} stroke={i <= n ? "var(--accent)" : "var(--fg-muted)"} strokeWidth="1.6" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </div>
);

const initial = (name = "") => name.trim().charAt(0).toUpperCase() || "?";

function ReviewCard({ t }) {
  return (
    <figure
      className="h-full w-full flex flex-col rounded-2xl border p-6 md:p-7"
      style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
    >
      <Stars n={t.rating} />
      <blockquote className="mt-4 text-[0.95rem] md:text-base leading-relaxed flex-1 break-words" style={{ color: "var(--fg)" }}>
        “{t.message}”
      </blockquote>
      <figcaption className="flex items-center gap-3 mt-6 pt-5 border-t" style={{ borderColor: "var(--border)" }}>
        <span className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-display font-bold" style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}>
          {initial(t.name)}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-sm truncate" style={{ color: "var(--fg)" }}>{t.name}</span>
          {t.role && <span className="block text-xs truncate" style={{ color: "var(--fg-muted)" }}>{t.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/* Home page: carousel of 4★ and 5★ reviews + "Write a review" button */
export default function TestimonialsSection() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const trackRef = useRef(null);
  const paused = useRef(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    api
      .get("/testimonials", { timeout: 8000 })
      .then((r) => setList(Array.isArray(r.data) ? r.data : []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  // how far one "page" scrolls, and how many pages there are
  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.firstElementChild) return { step: 0, visible: 1, total: 1 };
    const step = el.firstElementChild.getBoundingClientRect().width + GAP;
    const visible = Math.max(1, Math.round((el.clientWidth + GAP) / step));
    return { step, visible, total: Math.max(1, Math.ceil(list.length / visible)) };
  }, [list.length]);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { step, visible, total } = measure();
    setPages(total);
    setPage(step ? Math.min(total - 1, Math.round(el.scrollLeft / (step * visible))) : 0);
  }, [measure]);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync, list]);

  const goTo = useCallback(
    (p) => {
      const el = trackRef.current;
      if (!el) return;
      const { step, visible, total } = measure();
      const next = ((p % total) + total) % total;
      el.scrollTo({ left: next * visible * step, behavior: "smooth" });
    },
    [measure]
  );

  // autoplay (stops on hover / touch / focus, when the form is open, or reduced-motion)
  useEffect(() => {
    if (reduce || pages <= 1 || formOpen) return;
    const id = setInterval(() => {
      if (!paused.current) goTo(page + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [page, pages, goTo, reduce, formOpen]);

  const pause = (v) => () => { paused.current = v; };
  const closeForm = useCallback(() => setFormOpen(false), []);

  const arrow =
    "w-11 h-11 rounded-full border flex items-center justify-center text-lg transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]";

  return (
    <section className="py-16 md:py-28 border-t overflow-hidden" style={{ backgroundColor: "var(--bg-soft)", borderColor: "var(--border)" }} aria-labelledby="reviews-heading">
      <div className="container-fluid max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <Reveal>
            <p className="label mb-4">[ Reviews ] · வாடிக்கையாளர் கருத்துகள்</p>
            <h2 id="reviews-heading" className="display-md" style={{ color: "var(--fg)" }}>
              Loved by our clients.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
                Write a review
              </button>
              {pages > 1 && (
                <div className="hidden sm:flex gap-2">
                  <button type="button" aria-label="Previous reviews" onClick={() => goTo(page - 1)} className={arrow} style={{ borderColor: "var(--border)", color: "var(--fg)" }}>‹</button>
                  <button type="button" aria-label="Next reviews" onClick={() => goTo(page + 1)} className={arrow} style={{ borderColor: "var(--border)", color: "var(--fg)" }}>›</button>
                </div>
              )}
            </div>
          </Reveal>
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-56 rounded-2xl" style={{ backgroundColor: "var(--card)" }} />
            ))}
          </div>
        )}

        {!loading && list.length === 0 && (
          <p className="py-10 text-center" style={{ color: "var(--fg-muted)" }}>
            Be the first to share your experience with us.
          </p>
        )}

        {!loading && list.length > 0 && (
          <>
            <div
              ref={trackRef}
              onScroll={sync}
              onMouseEnter={pause(true)}
              onMouseLeave={pause(false)}
              onTouchStart={pause(true)}
              onTouchEnd={pause(false)}
              onFocus={pause(true)}
              onBlur={pause(false)}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 md:mx-0 md:px-0 pb-2"
              style={{ scrollPaddingLeft: "1.5rem" }}
              role="list"
              aria-label="Customer reviews"
            >
              {list.map((t) => (
                <div
                  key={t._id}
                  role="listitem"
                  className="snap-start shrink-0 w-[86%] sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-32px)/3)]"
                >
                  <ReviewCard t={t} />
                </div>
              ))}
            </div>

            {pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-7" role="tablist" aria-label="Review pages">
                {Array.from({ length: pages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === page}
                    aria-label={`Page ${i + 1}`}
                    onClick={() => goTo(i)}
                    className="py-3 px-1"
                  >
                    <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === page ? "w-7" : "w-1.5 opacity-30"}`} style={{ backgroundColor: "var(--fg)" }} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>{formOpen && <TestimonialForm onClose={closeForm} />}</AnimatePresence>
    </section>
  );
}
