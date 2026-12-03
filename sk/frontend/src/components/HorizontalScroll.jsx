import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function HorizontalScroll({ children, count = 4 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", `-${(count - 1) * 100}%`]
  );

  return (
    <section ref={ref} style={{ height: `${count * 100}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center">
        <motion.div style={{ x }} className="flex">
          {children}
        </motion.div>
      </div>
    </section>
  );
}