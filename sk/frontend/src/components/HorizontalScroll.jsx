import { Children, useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  useMotionValueEvent,
} from "framer-motion";

/**
 * Horizontal scroll section (drop-in replacement, same API: <HorizontalScroll>{children}</HorizontalScroll>)
 *
 * Fixes vs. the previous version:
 *  1. Translate math: the track is `n * 100%` wide, and a % translate is measured
 *     against the track's OWN width. So the correct end value is -((n-1)/n)*100%,
 *     not -(n-1)*100% (that overshot by a factor of n and left huge blank space).
 *  2. Scroll range: offset ["start start","end end"] so movement happens only
 *     while the section is pinned (default offset started early / ended late).
 *  3. Panels are sized in % of the sticky frame, never w-screen/100vw
 *     (100vw includes the scrollbar and caused sideways overflow).
 *  4. Item count comes from the real children, so late API data can't mis-size it.
 *  5. Sticky guard: overflow:hidden on any ancestor breaks position:sticky; it is
 *     swapped to overflow:clip while mounted and restored on unmount.
 *  6. Smooth spring + progress bar + clickable dots.
 */

const pad2 = (n) => String(n).padStart(2, "0");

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

export default function HorizontalScroll({ children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const items = Children.toArray(children);
  const n = Math.max(items.length, 1);
  const [active, setActive] = useState(0);

  useStickyFix(ref);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const spring = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
    restDelta: 0.0005,
  });
  const progress = reduce ? scrollYProgress : spring;

  const x = useTransform(progress, [0, 1], ["0%", `-${((n - 1) / n) * 100}%`]);
  const bar = useTransform(progress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = n > 1 ? Math.min(n - 1, Math.max(0, Math.round(v * (n - 1)))) : 0;
    setActive((cur) => (cur === idx ? cur : idx));
  });

  const goTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + i * window.innerHeight, behavior: "smooth" });
  };

  return (
    <section
      ref={ref}
      // total scroll distance = (n - 1) * 100vh while pinned
      style={{ height: `${n * 100}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <motion.div
          style={{ x, width: `${n * 100}%` }}
          className="flex h-full will-change-transform"
        >
          {items.map((child, i) => (
            <div
              key={child.key ?? i}
              style={{ width: `${100 / n}%` }}
              className="h-full shrink-0 overflow-hidden [&>*]:!w-full [&>*]:!h-full"
            >
              {child}
            </div>
          ))}
        </motion.div>

        {n > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
            <span className="font-mono text-xs tracking-widest" style={{ color: "var(--fg-muted)" }}>
              {pad2(active + 1)} / {pad2(n)}
            </span>
            <div className="relative w-40 h-px" style={{ backgroundColor: "var(--border)" }}>
              <motion.div
                style={{ scaleX: bar, transformOrigin: "0% 50%", backgroundColor: "var(--fg)" }}
                className="absolute inset-0"
              />
            </div>
            <div className="flex items-center gap-2">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to panel ${i + 1}`}
                  aria-current={active === i}
                  onClick={() => goTo(i)}
                  className="w-2 h-2 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: "var(--fg)",
                    opacity: active === i ? 1 : 0.25,
                    transform: active === i ? "scale(1.3)" : "scale(1)",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}