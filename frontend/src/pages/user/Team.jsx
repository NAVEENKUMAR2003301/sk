import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Reveal from "../../components/Reveal";
import WhatsAppFloat from "../../components/WhatsAppFloat";
import api from "../../api/axios";

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/* Photo with initials fallback */
const Photo = ({ m, className = "" }) =>
  m.photo ? (
    <img src={m.photo} alt={m.name} loading="lazy" className={`w-full h-full object-cover ${className}`} />
  ) : (
    <div className="w-full h-full flex items-center justify-center font-display font-bold text-5xl" style={{ backgroundColor: "var(--bg-soft)", color: "var(--fg-muted)" }}>
      {initials(m.name)}
    </div>
  );

/* One detail row: Age / Qualification / Specialist */
const Detail = ({ label, value }) => (
  <div className="min-w-0">
    <p className="label mb-1">{label}</p>
    <p className="text-sm md:text-base font-medium break-words" style={{ color: "var(--fg)" }}>{value}</p>
  </div>
);

/* ---------- Founder: big feature card ---------- */
const FounderCard = ({ m }) => (
  <div className="grid md:grid-cols-5 gap-6 md:gap-12 items-center rounded-3xl border p-4 sm:p-6 md:p-10" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
    <div className="md:col-span-2 aspect-[4/5] rounded-2xl overflow-hidden">
      <Photo m={m} />
    </div>
    <div className="md:col-span-3 min-w-0">
      <p className="label mb-3" style={{ color: "var(--accent)", opacity: 1 }}>[ Founder ]</p>
      <h3 className="display-md mb-1" style={{ color: "var(--fg)" }}>{m.name}</h3>
      {m.designation && <p className="text-base md:text-lg mb-6" style={{ color: "var(--fg-muted)" }}>{m.designation}</p>}
      <div className="grid sm:grid-cols-3 gap-5 py-6 border-y" style={{ borderColor: "var(--border)" }}>
        <Detail label="Age" value={`${m.age} yrs`} />
        <Detail label="Qualification" value={m.qualification} />
        <Detail label="Specialist" value={m.specialist} />
      </div>
      {m.description && (
        <p className="mt-6 text-sm md:text-base leading-relaxed whitespace-pre-line" style={{ color: "var(--fg-muted)" }}>{m.description}</p>
      )}
    </div>
  </div>
);

/* ---------- Manager / member: grid card ---------- */
const MemberCard = ({ m }) => (
  <div className="h-full rounded-2xl border overflow-hidden flex flex-col transition-transform duration-500 hover:-translate-y-1" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
    <div className="aspect-[4/5] overflow-hidden">
      <Photo m={m} className="transition-transform duration-700 hover:scale-105" />
    </div>
    <div className="p-5 flex-1 flex flex-col min-w-0">
      <h3 className="font-display font-semibold text-xl" style={{ color: "var(--fg)" }}>{m.name}</h3>
      {m.designation && <p className="text-sm mb-4" style={{ color: "var(--accent)" }}>{m.designation}</p>}
      <div className="space-y-3 mt-auto pt-3 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="grid grid-cols-3 gap-3">
          <Detail label="Age" value={m.age} />
          <div className="col-span-2"><Detail label="Qualification" value={m.qualification} /></div>
        </div>
        <Detail label="Specialist" value={m.specialist} />
      </div>
      {m.description && (
        <p className="mt-4 text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--fg-muted)" }}>{m.description}</p>
      )}
    </div>
  </div>
);

const Section = ({ eyebrow, title, items, children }) =>
  items.length === 0 ? null : (
    <section className="py-14 md:py-20 border-t" style={{ borderColor: "var(--border)" }}>
      <div className="container-fluid">
        <Reveal>
          <p className="label mb-3">[ {eyebrow} ]</p>
          <h2 className="display-md mb-10 md:mb-14" style={{ color: "var(--fg)" }}>{title}</h2>
        </Reveal>
        {children}
      </div>
    </section>
  );

const Grid = ({ items }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
    {items.map((m, i) => (
      <Reveal key={m._id} delay={(i % 4) * 0.08} className="h-full">
        <MemberCard m={m} />
      </Reveal>
    ))}
  </div>
);

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get("/team")
      .then((r) => setTeam(r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const founders = team.filter((m) => m.role === "founder");
  const managers = team.filter((m) => m.role === "manager");
  const members = team.filter((m) => m.role === "member");

  return (
    <div style={{ backgroundColor: "var(--bg)" }}>
      <Navbar />

      {/* HERO — fixed dark so the transparent navbar stays readable in both themes */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-24" style={{ backgroundColor: "#0A0A0A" }}>
        <div className="container-fluid">
          <p className="label mb-4 !text-white">[ About Team ]</p>
          <h1 className="display-lg text-white max-w-4xl">The people behind every celebration.</h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-white/60">
            Meet the founder, managers and team who plan, cook and deliver your events with care.
          </p>
        </div>
      </section>

      {loading && (
        <div className="container-fluid py-24 text-center animate-pulse" style={{ color: "var(--fg-muted)" }}>Loading team...</div>
      )}

      {!loading && error && (
        <div className="container-fluid py-24 text-center" style={{ color: "var(--fg-muted)" }}>Couldn't load the team right now. Please try again later.</div>
      )}

      {!loading && !error && team.length === 0 && (
        <div className="container-fluid py-24 text-center" style={{ color: "var(--fg-muted)" }}>Team details coming soon.</div>
      )}

      {!loading && !error && (
        <>
          <Section eyebrow="Founder" title={founders.length > 1 ? "Our Founders" : "Our Founder"} items={founders}>
            <div className="space-y-6 md:space-y-8">
              {founders.map((m) => (
                <Reveal key={m._id}><FounderCard m={m} /></Reveal>
              ))}
            </div>
          </Section>

          <Section eyebrow="Leadership" title="Managers" items={managers}>
            <Grid items={managers} />
          </Section>

          <Section eyebrow="Crew" title="Team Members" items={members}>
            <Grid items={members} />
          </Section>
        </>
      )}

      {/* CTA */}
      <section className="py-16 md:py-24 text-center" style={{ backgroundColor: "var(--fg)" }}>
        <div className="container-fluid">
          <h2 className="display-md mb-6" style={{ color: "var(--bg)" }}>Let's plan your event together.</h2>
          <Link to="/contact" className="btn-pill" style={{ backgroundColor: "var(--accent)", color: "#0A0A0A" }}>Get in touch →</Link>
        </div>
      </section>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
