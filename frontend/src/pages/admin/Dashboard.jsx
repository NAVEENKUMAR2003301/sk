import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios";

export default function Dashboard() {
  const [stats, setStats] = useState({ events: 0, enquiries: 0, newEnq: 0, testimonials: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [e, q, t] = await Promise.all([
          api.get("/events"),
          api.get("/enquiries"),
          api.get("/testimonials/all"),
        ]);
        setStats({
          events: e.data.length,
          enquiries: q.data.length,
          newEnq: q.data.filter((x) => x.status === "new").length,
          testimonials: t.data.length,
        });
        setRecent(q.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const cards = [
    { label: "Total Events", value: stats.events, icon: "M4 4h16v16H4z" },
    { label: "Total Enquiries", value: stats.enquiries, icon: "M22 12h-6l-2 3h-4l-2-3H2" },
    { label: "New Enquiries", value: stats.newEnq, icon: "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" },
    { label: "Testimonials", value: stats.testimonials, icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" },
  ];

  if (loading) return <div className="animate-pulse text-[var(--fg)]">Loading dashboard...</div>;

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="label mb-2">[ Overview ]</p>
          <h1 className="display-md" style={{ color: "var(--fg)" }}>Dashboard</h1>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 sm:p-6 rounded-2xl border min-w-0"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="flex justify-between items-start gap-2 mb-3 sm:mb-4">
              <p className="text-xs sm:text-sm font-medium" style={{ color: "var(--fg-muted)" }}>{c.label}</p>
              <div className="w-8 h-8 shrink-0 rounded-full bg-[var(--bg-soft)] flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--fg)" strokeWidth="2"><path d={c.icon}></path></svg>
              </div>
            </div>
            <p className="font-display text-3xl sm:text-4xl font-bold" style={{ color: "var(--fg)" }}>{c.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Enquiries Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <div className="p-4 sm:p-6 border-b flex justify-between items-center" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-lg sm:text-xl" style={{ color: "var(--fg)" }}>Recent Enquiries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="font-mono uppercase tracking-widest text-xs" style={{ backgroundColor: "var(--bg-soft)", color: "var(--fg-muted)" }}>
              <tr>
                <th className="px-4 sm:px-6 py-4 font-medium">Name</th>
                <th className="px-4 sm:px-6 py-4 font-medium">Phone</th>
                <th className="px-4 sm:px-6 py-4 font-medium">Event</th>
                <th className="px-4 sm:px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {recent.map((r) => (
                <tr key={r._id} className="hover:bg-[var(--bg-soft)] transition-colors">
                  <td className="px-4 sm:px-6 py-4 font-medium" style={{ color: "var(--fg)" }}>{r.name}</td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap" style={{ color: "var(--fg-muted)" }}>{r.phone}</td>
                  <td className="px-4 sm:px-6 py-4" style={{ color: "var(--fg-muted)" }}>{r.eventType}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      r.status === 'new' ? 'bg-green-500/10 text-green-500' : 
                      r.status === 'confirmed' ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 
                      'bg-gray-500/10 text-gray-500'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan="4" className="px-6 py-8 text-center" style={{ color: "var(--fg-muted)" }}>No enquiries yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}