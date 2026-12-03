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

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  // State to track which image is showing in each card
  const [cardIndex, setCardIndex] = useState({});

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  useEffect(() => {
    api.get("/gallery").then((r) => setImages(r.data)).catch(() => {});
  }, []);

  const filtered = filter === "All" ? images : images.filter((img) => img.category === filter);

  // Move to next/prev image inside a specific card
  const nextImage = (e, id, max) => {
    e.stopPropagation();
    setCardIndex((prev) => ({
      ...prev,
      [id]: ((prev[id] || 0) + 1) % max,
    }));
  };

  const prevImage = (e, id, max) => {
    e.stopPropagation();
    setCardIndex((prev) => ({
      ...prev,
      [id]: ((prev[id] || 0) - 1 + max) % max,
    }));
  };

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      <section ref={heroRef} className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80" className="w-full h-full object-cover">
            <source src="https://cdn.coverr.co/videos/coverr-a-wedding-ceremony-1571/1080p.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid relative z-10 text-center text-white">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="label mb-6 !text-white/80">
            [ 01 ] Portfolio
          </motion.p>
          <SplitText text="Moments we've" as="h1" className="display-xl text-white" stagger={0.05} />
          <SplitText text="crafted together." as="h1" className="display-xl text-white italic font-light" stagger={0.05} delay={0.3} />
        </div>
      </section>

      <section className="sticky top-[72px] z-30 backdrop-blur-md border-y border-[var(--border)]" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid py-4 flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest transition-all whitespace-nowrap ${filter === c ? "bg-[var(--fg)] text-[var(--bg)]" : "hover:bg-[var(--fg)]/5"}`} style={filter !== c ? { color: "var(--fg-muted)" } : {}}>{c}</button>
          ))}
        </div>
      </section>

      <section className="py-16 min-h-[60vh] bg-[var(--bg)]">
        <div className="container-fluid">
          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((g, i) => {
                const currentIdx = cardIndex[g._id] || 0;
                const totalImages = g.images?.length || 1;
                const currentImg = g.images?.[currentIdx] || "";

                return (
                  <motion.div key={g._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5, delay: i * 0.03, ease: [0.19, 1, 0.22, 1] }}>
                    
                    {/* Card Container */}
                    <div className="group relative cursor-pointer" onClick={() => setSelected(g)}>
                      
                      {/* Image Display */}
                      <div className="aspect-[4/5] rounded-sm overflow-hidden relative">
                        <ZoomImage src={currentImg} alt={g.title} className="w-full h-full" onClick={() => setSelected(g)} />
                        
                        {/* Left / Right Arrows (only if multiple images) */}
                        {totalImages > 1 && (
                          <>
                            <button onClick={(e) => prevImage(e, g._id, totalImages)} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              ‹
                            </button>
                            <button onClick={(e) => nextImage(e, g._id, totalImages)} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              ›
                            </button>
                            
                            {/* Dot Indicators */}
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                              {g.images.map((_, idx) => (
                                <span key={idx} className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentIdx ? "bg-white w-3" : "bg-white/50"}`} />
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Text Info */}
                      <div className="mt-3 flex justify-between items-start" style={{ color: "var(--fg)" }}>
                        <div>
                          <p className="font-display text-lg font-semibold">{g.title}</p>
                          {g.description && <p className="text-xs mt-1 opacity-70 line-clamp-2" style={{ color: "var(--fg-muted)" }}>{g.description}</p>}
                          <div className="flex gap-2 text-[10px] uppercase tracking-widest opacity-60 font-mono mt-1">
                            <span>{g.category}</span>
                            {g.eventDate && <span>· {g.eventDate}</span>}
                            {g.location && <span>· {g.location}</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
          {filtered.length === 0 && (
            <Reveal className="text-center py-20">
              <p className="display-md !text-2xl opacity-50" style={{ color: "var(--fg)" }}>No images in this category yet.</p>
            </Reveal>
          )}
        </div>
      </section>

      {/* Lightbox (Full gallery inside modal) */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-12">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }} transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }} onClick={(e) => e.stopPropagation()} className="relative max-w-5xl w-full">
              
              {/* Main Image */}
              <img src={selected.images?.[cardIndex[selected._id] || 0]} alt={selected.title} className="w-full max-h-[70vh] object-contain rounded-lg" />
              
              {/* Thumbnail Strip */}
              {selected.images?.length > 1 && (
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2 no-scrollbar">
                  {selected.images.map((img, idx) => (
                    <button key={idx} onClick={() => setCardIndex({ ...cardIndex, [selected._id]: idx })} className={`shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition ${(cardIndex[selected._id] || 0) === idx ? "border-[var(--accent)]" : "border-transparent opacity-50 hover:opacity-100"}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Text Info */}
              <div className="mt-6 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-display text-2xl">{selected.title}</p>
                    {selected.description && <p className="text-sm opacity-80 mt-2 max-w-2xl">{selected.description}</p>}
                    <div className="flex gap-3 text-xs uppercase tracking-widest opacity-60 font-mono mt-2">
                      <span>{selected.category}</span>
                      {selected.eventDate && <span>· {selected.eventDate}</span>}
                      {selected.location && <span>· {selected.location}</span>}
                    </div>
                  </div>
                  <button onClick={() => setSelected(null)} className="w-12 h-12 rounded-full border border-white/30 text-2xl hover:bg-white/10 transition shrink-0 ml-4">✕</button>
                </div>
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