import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import WhatsAppFloat from "../../components/WhatsAppFloat";

const stats = [
  { n: "25+", l: "Years" },
  { n: "1000+", l: "Events" },
  { n: "900+", l: "Clients" },
  { n: "50+", l: "Venues" },
];

const values = [
  { id: "01", title: "Craft", desc: "Every stage, every plate, every flower arrangement — built with obsessive detail." },
  { id: "02", title: "Care", desc: "We treat every celebration like our own family's. No shortcuts, ever." },
  { id: "03", title: "Consistency", desc: "25 years, 1000+ events, one promise: it works exactly as planned." },
];

export default function About() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const y = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      {/* VIDEO BANNER HERO */}
      <section
        ref={heroRef}
        className="relative h-[75vh] min-h-[600px] flex items-center justify-center overflow-hidden"
      >
        {/* Video Background */}
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80"
            className="w-full h-full object-cover"
          >
            {/* Replace with your local video: /about-banner.mp4 */}
            <source src="/14612597_1920_1080_24fps.mp4" type="video/mp4" />
          </video>
          {/* Dark Overlay to make text readable */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
        </motion.div>

        {/* Content */}
        <div className="container-fluid relative z-10 text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="label mb-6 text-white/80"
          >
            [ 01 ] About Us — Since 1993
          </motion.p>

          <SplitText
            text="We are S.K Events"
            as="h1"
            className="display-xl text-white"
            delay={0.3}
            stagger={0.06}
          />
          <SplitText
            text="& Caterers"
            as="h1"
            className="display-xl text-white italic font-light"
            delay={0.55}
            stagger={0.06}
          />
        </div>
      </section>

      {/* INTRO CONTENT */}
      <section className="py-24 bg-[var(--bg)]">
        <div className="container-fluid grid lg:grid-cols-12 gap-12 items-center">
          <motion.div style={{ y }} className="lg:col-span-7 relative">
            <ZoomImage
              src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=80"
              alt="Our events"
              className="aspect-[4/5] rounded-sm"
            />
          </motion.div>

          <div className="lg:col-span-5">
            <Reveal>
              <p className="label mb-4">Our Story</p>
            </Reveal>
            <SplitText
              text="From a small family kitchen to a full-service celebration house."
              as="h2"
              className="display-md leading-tight"
              stagger={0.03}
              style={{ color: "var(--fg)" }}
            />
            <Reveal delay={0.4}>
              <div className="mt-8 space-y-5 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                <p>A family-run event and catering house based in Trichy, Tamil Nadu. For over three decades, we've been turning ordinary days into memories that last lifetimes.</p>
                <p>Today, our team handles everything from intimate house warmings to grand wedding receptions — with the same care, the same attention, and the same promise: your day matters.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-20" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((s, i) => (
            <Reveal key={s.l} delay={i * 0.1}>
              <p className="display-lg !text-5xl md:!text-6xl font-bold text-[var(--accent)]">{s.n}</p>
              <p className="text-xs uppercase tracking-widest opacity-60 mt-2 font-mono" style={{ color: "var(--bg)" }}>{s.l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* MISSION & VALUES */}
      <section className="py-24 md:py-32 bg-[var(--bg)]">
        <div className="container-fluid grid md:grid-cols-2 gap-12">
          {[
            { label: "Mission", title: "Make every celebration effortless.", text: "To deliver memorable events through quality catering, creative arrangements, and reliable service — so hosts can be present, not stressed." },
            { label: "Vision", title: "Trichy's most trusted event house.", text: "To be the name families pass down — a brand known for creativity, hospitality, quality, and long-term relationships." },
          ].map((c, i) => (
            <Reveal key={c.label} delay={i * 0.15}>
              <p className="label mb-4">{c.label}</p>
              <h3 className="display-md leading-tight" style={{ color: "var(--fg)" }}>{c.title}</h3>
              <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>{c.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}