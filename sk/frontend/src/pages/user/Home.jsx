import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import Magnetic from "../../components/Magnetic";
import Marquee from "../../components/Marquee";
import ParallaxVideo from "../../components/ParallaxVideo";
import HorizontalScroll from "../../components/HorizontalScroll";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

const services = [
  { id: "01", title: "Wedding Planning", desc: "Full-service planning, décor & coordination for your big day." },
  { id: "02", title: "Catering", desc: "South & North Indian, veg & non-veg multi-cuisine experiences." },
  { id: "03", title: "Corporate Events", desc: "Launches, meets, awards — executed flawlessly for your brand." },
  { id: "04", title: "Birthday & Family", desc: "Themed celebrations for every milestone and family gathering." },
];

const SHOWCASE = [
  {
    img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=80",
    title: "Wedding Ceremonies",
    category: "Wedding",
    year: "2024",
  },
  {
    img: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&q=80",
    title: "Stage & Floral Design",
    category: "Décor",
    year: "2024",
  },
  {
    img: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1400&q=80",
    title: "Birthday Celebrations",
    category: "Birthday",
    year: "2023",
  },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  useEffect(() => {
    api.get("/events").then((r) => setEvents(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col justify-between pt-32 pb-8 overflow-hidden"
      >
        <motion.div style={{ scale: heroScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600&q=80"
            className="w-full h-full object-cover"
          >
            <source src="/14947123_1920_1080_50fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid flex-1 flex flex-col justify-center relative text-white">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="label mb-6 !text-white/80"
          >
            Trichy, India — Since 1993
          </motion.p>

          <SplitText
            text="We craft celebrations"
            as="h1"
            className="display-xl text-white"
            delay={0.4}
            stagger={0.06}
          />
          <SplitText
            text="that people remember"
            as="h1"
            className="display-xl text-white italic font-light"
            delay={0.7}
            stagger={0.06}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-12 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <Link 
                to="/contact" 
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full font-medium text-sm transition-all duration-500 bg-white text-black hover:bg-[var(--accent)] hover:text-black" 
                data-cursor="Go"
              >
                Start Planning
              </Link>
            </Magnetic>
            <Magnetic>
              <Link 
                to="/gallery" 
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full font-medium text-sm transition-all duration-500 border border-white/30 text-white hover:bg-white hover:text-black" 
                data-cursor="See"
              >
                View Work
              </Link>
            </Magnetic>
          </motion.div>
        </div>

        <div className="container-fluid relative z-10">
          <div className="border-t border-white/20 pt-4 flex justify-between items-center text-xs font-mono uppercase tracking-widest text-white/60">
            <span>Scroll ↓</span>
            <span>Weddings · Catering · Events</span>
            <span>© SK</span>
          </div>
        </div>
      </section>

      {/* ================= INTRO / ABOUT (Optimized Magic Layout) ================= */}
      <section className="py-24 md:py-32" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid">
          <Reveal>
            <p className="label mb-8 md:mb-12" style={{ color: "var(--fg-muted)" }}>[ 01 ] About</p>
          </Reveal>
          
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-end">
            {/* Left Text Block (8 Columns) */}
            <div className="lg:col-span-8">
              <SplitText
                text="Based in Trichy, Tamil Nadu — we are a full-service event and catering company crafting memorable celebrations for over 25 years."
                as="p"
                className="display-md leading-snug mb-8"
                stagger={0.02}
                style={{ color: "var(--fg)" }}
              />
            </div>
            
            {/* Right Action Block (4 Columns) */}
            <div className="lg:col-span-4 flex lg:justify-end">
              <Magnetic>
                <Link 
                  to="/about" 
                  className="group flex items-center justify-center gap-4 px-8 py-4 rounded-full border transition-all duration-500 hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                  style={{ borderColor: "var(--border)", color: "var(--fg)" }}
                  data-cursor="Read"
                >
                  <span className="font-medium text-sm">Our Story</span>
                  <span className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-soft)] group-hover:bg-[var(--bg)] group-hover:text-[var(--fg)] transition-colors">
                    →
                  </span>
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HORIZONTAL SERVICES ================= */}
      <HorizontalScroll count={4}>
        {services.map((s) => (
          <div
            key={s.id}
            className="w-screen h-screen flex flex-col justify-center px-6 md:px-24 relative"
            style={{ backgroundColor: "var(--bg)" }}
          >
            <div 
              className="text-[30vw] md:text-[20vw] font-display font-bold leading-none absolute top-10 left-6 md:left-10 pointer-events-none select-none"
              style={{ color: "var(--fg)", opacity: 0.03 }}
            >
              {s.id}
            </div>
            
            <div className="relative max-w-3xl z-10">
              <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>Service {s.id}</p>
              <h3 className="display-lg mb-8" style={{ color: "var(--fg)" }}>{s.title}</h3>
              <p className="text-lg md:text-2xl leading-relaxed max-w-xl" style={{ color: "var(--fg-muted)" }}>
                {s.desc}
              </p>
              <div className="mt-10">
                <Link to="/services" className="link-underline text-sm font-medium" style={{ color: "var(--fg)" }}>
                  Explore Service →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </HorizontalScroll>

      {/* ================= SHOWCASE (Inverted Colors) ================= */}
      <section className="py-24 md:py-32" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid">
          <div className="flex justify-between items-end mb-16 md:mb-24">
            <Reveal>
              <p className="label" style={{ color: "var(--bg)", opacity: 0.6 }}>[ 02 ] Selected Work</p>
            </Reveal>
            <Reveal delay={0.2}>
              <Link 
                to="/gallery" 
                className="link-underline text-sm font-medium" 
                style={{ color: "var(--bg)" }} 
                data-cursor="See"
              >
                View all projects →
              </Link>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-2 gap-12 md:gap-24">
            {SHOWCASE.map((item, i) => (
              <Reveal
                key={item.title}
                delay={i * 0.15}
                className={i % 2 === 1 ? "md:mt-32" : ""}
              >
                <ZoomImage
                  src={item.img}
                  alt={item.title}
                  className="aspect-[4/5] rounded-sm"
                />
                <div className="mt-6 flex justify-between items-start" style={{ color: "var(--bg)" }}>
                  <div>
                    <p className="display-md !text-2xl md:!text-3xl">{item.title}</p>
                    <p className="text-xs uppercase tracking-widest mt-2 font-mono opacity-60">
                      {item.category} — {item.year}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <section className="py-16 md:py-24 border-y overflow-hidden" style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}>
        <Marquee className="display-lg">
          <span className="font-display font-bold" style={{ color: "var(--fg)", opacity: 0.1 }}>
            Weddings · Catering · Corporate · Celebrations ·
          </span>
        </Marquee>
      </section>

      {/* ================= VIDEO PARALLAX ================= */}
      <section className="relative h-[70vh] md:h-screen">
        <ParallaxVideo
          src="https://cdn.coverr.co/videos/coverr-a-wedding-ceremony-1571/1080p.mp4"
          poster="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600&q=80"
          className="h-full w-full"
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-white mix-blend-difference">
            <p className="label mb-6">Crafted with care</p>
            <h2 className="display-xl">Every detail</h2>
          </div>
        </div>
      </section>

      {/* ================= RECENT EVENTS ================= */}
      {events.length > 0 && (
        <section className="py-24 md:py-32" style={{ backgroundColor: "var(--bg)" }}>
          <div className="container-fluid">
            <div className="flex justify-between items-end mb-16 md:mb-24">
              <Reveal>
                <p className="label" style={{ color: "var(--fg-muted)" }}>[ 03 ] Latest Events</p>
              </Reveal>
              <Reveal delay={0.2}>
                <Link to="/gallery" className="link-underline text-sm font-medium" style={{ color: "var(--fg)" }}>
                  View all →
                </Link>
              </Reveal>
            </div>

            <div className="grid md:grid-cols-3 gap-8 md:gap-12">
              {events.map((e, i) => (
                <Reveal key={e._id} delay={i * 0.1}>
                  <ZoomImage
                    src={e.images?.[0]}
                    alt={e.title}
                    className="aspect-[4/5] rounded-sm"
                  />
                  <div className="mt-6">
                    <p className="font-display text-xl md:text-2xl font-semibold" style={{ color: "var(--fg)" }}>{e.title}</p>
                    <p className="text-xs uppercase tracking-widest mt-2 font-mono opacity-60" style={{ color: "var(--fg-muted)" }}>
                      {e.category}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="py-32 md:py-48 text-center relative overflow-hidden" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="container-fluid relative z-10">
          <Reveal>
            <p className="label mb-8" style={{ color: "var(--bg)", opacity: 0.6 }}>[ Let's talk ]</p>
          </Reveal>
          <SplitText
            text="Have a celebration in mind?"
            as="h2"
            className="display-lg mb-12"
            stagger={0.05}
            style={{ color: "var(--bg)" }}
          />
          <Reveal delay={0.4}>
            <div className="flex flex-wrap justify-center gap-4">
              <Magnetic>
                <Link 
                  to="/contact" 
                  className="inline-flex items-center justify-center px-8 py-4 rounded-full font-medium text-sm transition-all duration-500 bg-[var(--accent)] text-black hover:bg-white" 
                  data-cursor="Go"
                >
                  Plan Your Event
                </Link>
              </Magnetic>
              <Magnetic>
                <a 
                  href="tel:9443412661" 
                  className="inline-flex items-center justify-center px-8 py-4 rounded-full font-medium text-sm transition-all duration-500 border border-white/20 text-white hover:bg-white hover:text-black"
                >
                  📞 94434 12661
                </a>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}