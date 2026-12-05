import { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitText from "../../components/SplitText";
import Reveal from "../../components/Reveal";
import Magnetic from "../../components/Magnetic";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

const eventTypes = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", eventType: "Wedding", eventDate: "", venue: "", guestCount: "", message: "" });
  const [loading, setLoading] = useState(false);
  
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/enquiries", form);
      toast.success("Enquiry sent! We'll contact you soon.");
      setForm({ name: "", phone: "", eventType: "Wedding", eventDate: "", venue: "", guestCount: "", message: "" });
    } catch {
      toast.error("Something went wrong. Try again.");
    }
    setLoading(false);
  };

  return (
    <>
      <div className="noise-overlay" />
      <Navbar />

      {/* VIDEO BANNER HERO */}
      <section ref={heroRef} className="relative h-[65vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: videoScale }} className="absolute inset-0 -z-10">
          <video
            autoPlay muted loop playsInline
            poster="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1600&q=80"
            className="w-full h-full object-cover"
          >
            <source src="https://cdn.coverr.co/videos/coverr-setting-up-a-wedding-ceremony-1577/1080p.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </motion.div>

        <div className="container-fluid relative z-10 text-center text-white">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="label mb-6 !text-white/80">
            [ 01 ] Let's Talk
          </motion.p>
          <SplitText text="Plan your" as="h1" className="display-xl text-white" stagger={0.05} />
          <SplitText text="next celebration." as="h1" className="display-xl text-white italic font-light" stagger={0.05} delay={0.3} />
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="py-16 md:py-24 bg-[var(--bg)]">
        <div className="container-fluid grid lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-4 space-y-12">
            <Reveal>
              <p className="label mb-4">Studio</p>
              <p className="text-lg leading-relaxed" style={{ color: "var(--fg)" }}>
                No.17, Vasantha Nagar,<br />Viswas Nagar Extension,<br />Karumandapam, Trichy,<br />Tamil Nadu
              </p>
            </Reveal>
            
            <Reveal delay={0.1}>
              <p className="label mb-4">Call</p>
              <div className="space-y-2">
                <a href="tel:9443412661" className="block display-md !text-2xl md:!text-3xl link-underline" style={{ color: "var(--fg)" }} data-cursor="Call">94434 12661</a>
                <a href="tel:9342012661" className="block display-md !text-2xl md:!text-3xl link-underline" style={{ color: "var(--fg)" }} data-cursor="Call">93420 12661</a>
              </div>
            </Reveal>
            
            <Reveal delay={0.2}>
              <p className="label mb-4">Message</p>
              <Magnetic>
                <a href="https://wa.me/919443412661" target="_blank" rel="noreferrer" className="btn-primary inline-flex items-center gap-2" data-cursor="Chat">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                  WhatsApp Us
                </a>
              </Magnetic>
            </Reveal>
            
            <Reveal delay={0.3}>
              <p className="label mb-4">Connect</p>
              <div className="flex gap-3">
                <a href="https://www.instagram.com/skeventstrichy/?hl=en" target="_blank" rel="noreferrer" aria-label="Instagram"
                  className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                  style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
                <a href="https://www.facebook.com/profile.php?id=61596992551897" target="_blank" rel="noreferrer" aria-label="Facebook"
                  className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                  style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                </a>
                <a href="https://jsdl.in/DT-57S8WNK3" target="_blank" rel="noreferrer" aria-label="JustDial"
                  className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                  style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"></path></svg>
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.4}>
              <p className="label mb-4">Hours</p>
              <p className="leading-relaxed" style={{ color: "var(--fg-muted)" }}>Mon – Sat: 9 AM – 8 PM<br />Sunday: By appointment</p>
            </Reveal>
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }} className="lg:col-span-8">
            <div className="border rounded-lg p-6 md:p-10" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
              <p className="label mb-2">Enquiry Form</p>
              <h2 className="display-md !text-3xl md:!text-4xl mb-8" style={{ color: "var(--fg)" }}>Tell us about your event</h2>

              <form onSubmit={submit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="label block mb-2 !opacity-100">Your Name *</label>
                    <input className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="Jane Doe" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label block mb-2 !opacity-100">Phone *</label>
                    <input className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="98765 43210" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="label block mb-2 !opacity-100">Event Type</label>
                  <div className="flex flex-wrap gap-2">
                    {eventTypes.map((t) => (
                      <button type="button" key={t} onClick={() => setForm({ ...form, eventType: t })} className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${form.eventType === t ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-transparent border hover:border-[var(--fg)]"}`} style={form.eventType !== t ? { borderColor: "var(--border)", color: "var(--fg)" } : {}}>{t}</button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="label block mb-2 !opacity-100">Event Date</label>
                    <input type="date" className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg" style={{ borderColor: "var(--border)", color: "var(--fg)" }} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label block mb-2 !opacity-100">Venue / Location</label>
                    <input className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="Trichy" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="label block mb-2 !opacity-100">Estimated Guests</label>
                  <input type="number" className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="200" value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: e.target.value })} />
                </div>

                <div>
                  <label className="label block mb-2 !opacity-100">Tell us more</label>
                  <textarea rows="4" className="w-full bg-transparent border-0 border-b py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg resize-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="Your vision, special requests, anything we should know..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </div>

                <div className="pt-4">
                  <Magnetic>
                    <button disabled={loading} className="btn-primary !py-4 !px-10 disabled:opacity-50" data-cursor="Send">
                      {loading ? "Sending..." : "Send Enquiry →"}
                    </button>
                  </Magnetic>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MAP */}
      <section className="border-t" style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}>
        <div className="container-fluid py-16">
          <p className="label mb-6">[ Find Us ]</p>
          <div className="rounded-lg overflow-hidden border grayscale hover:grayscale-0 transition duration-700" style={{ borderColor: "var(--border)" }}>
            <iframe title="map" src="https://www.google.com/maps?q=Karumandapam,Trichy&output=embed" className="w-full h-[400px] border-0" />
          </div>
        </div>
      </section>

      <WhatsAppFloat />
      <Footer />
    </>
  );
}