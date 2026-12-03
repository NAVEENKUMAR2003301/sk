import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

const categories = ["All", "Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

const FALLBACK = [
  { img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80", category: "Wedding", title: "Outdoor Wedding" },
  { img: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80", category: "Wedding", title: "Stage Décor" },
  { img: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80", category: "Birthday", title: "Birthday Party" },
  { img: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80", category: "Corporate", title: "Corporate Event" },
  { img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80", category: "Catering", title: "Catering Spread" },
  { img: "https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=1200&q=80", category: "Family", title: "Family Gathering" },
];

export default function Gallery() {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  useEffect(() => {
    api.get("/events").then((r) => setEvents(r.data)).catch(() => {});
  }, []);

  const allImages = events.length > 0 ? events.flatMap((e) => e.images.map((img) => ({ img, title: e.title, category: e.category }))) : FALLBACK;
  const filtered = filter === "All" ? allImages : allImages.filter((e) => e.category === filter);

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      {/* VIDEO BANNER HERO */}
      <section ref={heroRef} className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay muted loop playsInline
            poster="https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80"
            className="w-full h-full object-cover"
          >
             {/* Replace with your local video: /gallery-banner.mp4 */}
            <source src="/14920515_1920_1080_100fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid relative z-10 text-center">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="label mb-6 text-white/80">
            [ 01 ] Portfolio
          </motion.p>
          <SplitText text="Moments we've" as="h1" className="display-xl text-white" stagger={0.05} />
          <SplitText text="crafted together." as="h1" className="display-xl text-white italic font-light" stagger={0.05} delay={0.3} />
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="sticky top-[72px] z-30 backdrop-blur-md border-y border-[var(--border)]" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid py-4 flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest transition-all whitespace-nowrap ${filter === c ? "bg-[var(--fg)] text-[var(--bg)]" : "hover:bg-[var(--fg)]/5"}`}
              style={filter !== c ? { color: "var(--fg-muted)" } : {}}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* GALLERY GRID */}
      <section className="py-16 min-h-[60vh] bg-[var(--bg)]">
        <div className="container-fluid">
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((g, i) => (
                <motion.div key={`${g.img}-${i}`} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5, delay: i * 0.03, ease: [0.19, 1, 0.22, 1] }}>
                  <div onClick={() => setSelected(g)}>
                    <ZoomImage src={g.img} alt={g.title} className="aspect-[4/5] rounded-sm" onClick={() => setSelected(g)} />
                    <div className="mt-3 flex justify-between items-start" style={{ color: "var(--fg)" }}>
                      <div>
                        <p className="font-display text-lg font-semibold">{g.title}</p>
                        <p className="text-xs uppercase tracking-widest opacity-60 font-mono mt-0.5">{g.category}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-12">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }} transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }} onClick={(e) => e.stopPropagation()} className="relative max-w-5xl w-full">
              <img src={selected.img} alt={selected.title} className="w-full max-h-[80vh] object-contain rounded-lg" />
              <div className="mt-6 flex justify-between items-center text-white">
                <div>
                  <p className="font-display text-2xl">{selected.title}</p>
                  <p className="text-xs uppercase tracking-widest opacity-60 font-mono mt-1">{selected.category}</p>
                </div>
                <button onClick={() => setSelected(null)} className="w-12 h-12 rounded-full border border-white/30 text-2xl hover:bg-white/10 transition">✕</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}