import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import ZoomImage from "../../components/ZoomImage";
import Magnetic from "../../components/Magnetic";
import WhatsAppFloat from "../../components/WhatsAppFloat";

const services = [
  { id: "01", title: "Wedding & Reception", desc: "Complete wedding planning — from engagement to reception. Stage décor, mandap setup, guest coordination, and catering.", img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80" },
  { id: "02", title: "Catering", desc: "South & North Indian menus, veg & non-veg, custom packages. Live counters, traditional feasts, and contemporary spreads.", img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80" },
  { id: "03", title: "Corporate Events", desc: "Product launches, annual meets, award nights, and team offsites — professionally handled from brief to breakdown.", img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80" },
  { id: "04", title: "Birthday Celebrations", desc: "Themed décor, entertainment, and party arrangements for every age — toddlers to milestone birthdays.", img: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80" },
  { id: "05", title: "Family Functions", desc: "Engagements, house warmings, baby showers, and anniversary parties — intimate gatherings done with care.", img: "https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=1200&q=80" },
  { id: "06", title: "Stage & Floral Décor", desc: "Custom stage design, floral installations, lighting, and entrance setups that transform any venue.", img: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=1200&q=80" },
  { id: "07", title: "Guest Logistics", desc: "Rental cars for bridal party transport, airport pickups, and comfortable guest room arrangements.", img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80" },
  { id: "08", title: "Sound, Light & DJ", desc: "Professional audio, curated playlists, and lighting that sets the mood for every moment.", img: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80" },
];

export default function Services() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      {/* VIDEO BANNER HERO */}
      <section
        ref={heroRef}
        className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden"
      >
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600&q=80"
            className="w-full h-full object-cover"
          >
            {/* Replace with your local video: /services-banner.mp4 */}
            <source src="/15496435_1920_1080_50fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid relative z-10 text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="label mb-6 text-white/80"
          >
            [ 01 ] What We Do
          </motion.p>
          <SplitText
            text="Everything for"
            as="h1"
            className="display-xl text-white"
            stagger={0.05}
          />
          <SplitText
            text="your celebration."
            as="h1"
            className="display-xl text-white italic font-light"
            stagger={0.05}
            delay={0.3}
          />
        </div>
      </section>

      {/* SERVICES LIST */}
      <section className="py-16" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid">
          {services.map((s, i) => (
            <Reveal key={s.id} delay={0.05}>
              <div
                className={`grid md:grid-cols-12 gap-8 items-center py-16 border-t ${
                  i % 2 === 1 ? "md:direction-rtl" : ""
                }`}
                style={{ borderColor: "var(--border)" }}
              >
                <div className={`md:col-span-5 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                  <ZoomImage
                    src={s.img}
                    alt={s.title}
                    className="aspect-[4/3] rounded-sm"
                  />
                </div>
                <div className={`md:col-span-7 ${i % 2 === 1 ? "md:order-1 md:pr-12" : "md:pl-12"}`}>
                  <p className="label mb-3">Service {s.id}</p>
                  <h2 className="display-md leading-tight" style={{ color: "var(--fg)" }}>
                    {s.title}
                  </h2>
                  <p className="mt-5 text-base md:text-lg leading-relaxed max-w-xl" style={{ color: "var(--fg-muted)" }}>
                    {s.desc}
                  </p>
                  <div className="mt-6">
                    <Magnetic>
                      <Link
                        to="/contact"
                        className="link-underline text-sm font-medium"
                        style={{ color: "var(--fg)" }}
                        data-cursor="Talk"
                      >
                        Enquire about {s.title} →
                      </Link>
                    </Magnetic>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PROCESS SECTION (Dark) */}
      <section className="py-24 md:py-32" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid">
          <Reveal>
            <p className="label !text-[rgba(242,239,233,0.5)] mb-4">[ 02 ] How We Work</p>
          </Reveal>
          <SplitText
            text="A simple, proven process."
            as="h2"
            className="display-lg mb-16 max-w-3xl"
            stagger={0.04}
            style={{ color: "var(--bg)" }}
          />
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { n: "01", t: "Consult", d: "We listen to your vision, budget, and date." },
              { n: "02", t: "Plan", d: "You receive a tailored proposal with options." },
              { n: "03", t: "Build", d: "Our team coordinates every vendor and detail." },
              { n: "04", t: "Deliver", d: "We execute flawlessly — you enjoy the day." },
            ].map((p, i) => (
              <Reveal key={p.n} delay={i * 0.1}>
                <p className="font-mono text-[var(--accent)] text-sm mb-3">{p.n}</p>
                <h3 className="font-display text-2xl mb-2" style={{ color: "var(--bg)" }}>
                  {p.t}
                </h3>
                <p className="text-sm leading-relaxed opacity-70" style={{ color: "var(--bg)" }}>
                  {p.d}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24" style={{ backgroundColor: "var(--bg)" }}>
        <div className="container-fluid text-center">
          <Reveal>
            <p className="label mb-6">[ Ready when you are ]</p>
          </Reveal>
          <SplitText
            text="Let's plan something beautiful."
            as="h2"
            className="display-lg max-w-4xl mx-auto"
            stagger={0.04}
            style={{ color: "var(--fg)" }}
          />
          <Reveal delay={0.4}>
            <div className="mt-10">
              <Link to="/contact" className="btn-primary">
                Start your enquiry →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}