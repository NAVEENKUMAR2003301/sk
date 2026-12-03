import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import Magnetic from "../../components/Magnetic";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

export default function Services() {
  const [services, setServices] = useState([]);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  useEffect(() => {
    api.get("/services").then((r) => setServices(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      <section ref={heroRef} className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600&q=80" className="w-full h-full object-cover">
            <source src="https://cdn.coverr.co/videos/coverr-setting-up-a-wedding-ceremony-1577/1080p.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid relative z-10 text-center text-white">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="label mb-6 !text-white/80">
            [ 01 ] What We Do
          </motion.p>
          <SplitText text="Everything for" as="h1" className="display-xl text-white" stagger={0.05} />
          <SplitText text="your celebration." as="h1" className="display-xl text-white italic font-light" stagger={0.05} delay={0.3} />
        </div>
      </section>

      <section className="py-16" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid">
          {services.length === 0 ? (
            <p className="text-center py-20" style={{ color: "var(--fg-muted)" }}>Loading services or no services added yet...</p>
          ) : (
            services.map((s, i) => (
              <Reveal key={s._id} delay={0.05}>
                <div className={`grid md:grid-cols-12 gap-8 items-center py-16 border-t ${i % 2 === 1 ? "md:direction-rtl" : ""}`} style={{ borderColor: "var(--border)" }}>
                  <div className={`md:col-span-5 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                    {s.image ? (
                      <ZoomImage src={s.image} alt={s.title} className="aspect-[4/3] rounded-sm" />
                    ) : (
                      <div className="aspect-[4/3] rounded-sm bg-[var(--bg-soft)] flex items-center justify-center">
                        <span className="text-9xl font-display font-bold opacity-10" style={{ color: "var(--fg)" }}>{s.icon}</span>
                      </div>
                    )}
                  </div>
                  <div className={`md:col-span-7 ${i % 2 === 1 ? "md:order-1 md:pr-12" : "md:pl-12"}`}>
                    <p className="label mb-3">Service {s.icon}</p>
                    <h2 className="display-md leading-tight" style={{ color: "var(--fg)" }}>{s.title}</h2>
                    <p className="mt-5 text-base md:text-lg leading-relaxed max-w-xl" style={{ color: "var(--fg-muted)" }}>{s.description}</p>
                    <div className="mt-6">
                      <Magnetic>
                        <Link to="/contact" className="link-underline text-sm font-medium" style={{ color: "var(--fg)" }} data-cursor="Talk">
                          Enquire about {s.title} →
                        </Link>
                      </Magnetic>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))
          )}
        </div>
      </section>

      <section className="py-24 md:py-32" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid">
          <Reveal><p className="label !text-[rgba(242,239,233,0.5)] mb-4">[ 02 ] How We Work</p></Reveal>
          <SplitText text="A simple, proven process." as="h2" className="display-lg mb-16 max-w-3xl" stagger={0.04} style={{ color: "var(--bg)" }} />
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { n: "01", t: "Consult", d: "We listen to your vision, budget, and date." },
              { n: "02", t: "Plan", d: "You receive a tailored proposal with options." },
              { n: "03", t: "Build", d: "Our team coordinates every vendor and detail." },
              { n: "04", t: "Deliver", d: "We execute flawlessly — you enjoy the day." },
            ].map((p, i) => (
              <Reveal key={p.n} delay={i * 0.1}>
                <p className="font-mono text-[var(--accent)] text-sm mb-3">{p.n}</p>
                <h3 className="font-display text-2xl mb-2" style={{ color: "var(--bg)" }}>{p.t}</h3>
                <p className="text-sm leading-relaxed opacity-70" style={{ color: "var(--bg)" }}>{p.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid text-center">
          <Reveal><p className="label mb-6">[ Ready when you are ]</p></Reveal>
          <SplitText text="Let's plan something beautiful." as="h2" className="display-lg max-w-4xl mx-auto" stagger={0.04} style={{ color: "var(--fg)" }} />
          <Reveal delay={0.4}>
            <div className="mt-10"><Link to="/contact" className="btn-primary">Start your enquiry →</Link></div>
          </Reveal>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}