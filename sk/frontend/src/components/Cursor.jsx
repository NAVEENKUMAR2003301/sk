import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function Cursor() {
  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  // Buttery smooth spring physics for the follower ring
  const springX = useSpring(x, { stiffness: 400, damping: 35, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 400, damping: 35, mass: 0.5 });

  useEffect(() => {
    // Disable custom cursor on touch devices (mobile/tablets)
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const over = (e) => {
      // Check if the element or its parents have a data-cursor attribute
      const el = e.target.closest("[data-cursor]");
      if (el) {
        setHovering(true);
        setLabel(el.getAttribute("data-cursor") || "");
      } else {
        setHovering(false);
        setLabel("");
      }
    };

    // Hide cursor when mouse leaves the window
    const leave = () => setIsVisible(false);
    const enter = () => setIsVisible(true);

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
    };
  }, [x, y, isVisible]);

  // Don't render anything on mobile
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
    return null;
  }

  return (
    <>
      {/* 1. The Inner Dot (Fast, follows exactly) */}
      <motion.div
        style={{ x: x, y: y }}
        animate={{
          scale: hovering ? 0 : 1,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 800, damping: 40 }}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2 mix-blend-difference hidden lg:block"
      >
        {/* mix-blend-difference automatically inverts this dot's color based on the background */}
        <div className="w-full h-full rounded-full bg-white" />
      </motion.div>

      {/* 2. The Outer Follower Ring (Slow, lagging spring effect) */}
      <motion.div
        style={{ x: springX, y: springY }}
        animate={{
          scale: hovering ? 3.5 : 1,
          opacity: isVisible ? 1 : 0,
          borderColor: hovering ? "var(--fg)" : "var(--fg-muted)",
          backgroundColor: hovering ? "rgba(var(--bg), 0.05)" : "transparent",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="fixed top-0 left-0 w-10 h-10 rounded-full border z-[9998] pointer-events-none -translate-x-1/2 -translate-y-1/2 flex items-center justify-center hidden lg:flex mix-blend-difference"
      >
        {label && (
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-[7px] uppercase tracking-widest font-mono font-bold"
            style={{ color: "white" }} // White works best with mix-blend-difference
          >
            {label}
          </motion.span>
        )}
      </motion.div>
    </>
  );
}