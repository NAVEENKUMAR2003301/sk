import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * fit="cover"   -> fills the box (crops the edges)      [default, used on other pages]
 * fit="contain" -> shows the WHOLE picture, never crops; the empty space is
 *                  filled with a soft blurred copy of the same photo
 */
export default function ZoomImage({ src, alt, className = "", onClick, fit = "cover" }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  const contain = fit === "contain";
  const url = src || "/logo.png";

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`overflow-hidden relative rounded-sm ${className}`}
      style={contain ? { backgroundColor: "var(--bg-soft)" } : undefined}
      data-cursor={onClick ? "view" : ""}
    >
      {contain && (
        <img
          src={url}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60 pointer-events-none"
        />
      )}

      <motion.img
        src={url}
        alt={alt}
        style={contain ? undefined : { scale }}
        animate={{ scale: hover ? (contain ? 1.03 : 1.06) : 1 }}
        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
        className={`relative w-full h-full ${contain ? "object-contain" : "object-cover"}`}
        loading="lazy"
      />

      <motion.div
        animate={{ opacity: hover ? 1 : 0 }}
        className="absolute inset-0 bg-black/10 pointer-events-none"
      />
    </div>
  );
}
