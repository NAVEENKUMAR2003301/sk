import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function ZoomImage({ src, alt, className = "", onClick }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`overflow-hidden relative rounded-sm ${className}`}
      data-cursor={onClick ? "view" : ""}
    >
      <motion.img
        src={src || "/logo.png"}
        alt={alt}
        style={{ scale }}
        animate={{ scale: hover ? 1.06 : 1 }}
        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
        className="w-full h-full object-cover"
        loading="lazy"
      />
      <motion.div
        animate={{ opacity: hover ? 1 : 0 }}
        className="absolute inset-0 bg-black/20"
      />
    </div>
  );
}