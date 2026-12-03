import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function ParallaxVideo({ src, poster, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.08, 1]);

  return (
    <div ref={ref} className={`relative overflow-hidden bg-black ${className}`}>
      <motion.video
        style={{ y, scale }}
        autoPlay
        muted
        loop
        playsInline
        poster={poster}
        className="w-full h-full object-cover"
      >
        <source src={src} type="video/mp4" />
      </motion.video>
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
    </div>
  );
}