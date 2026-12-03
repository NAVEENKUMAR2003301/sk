import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Dashboard() {
  const [stats, setStats] = useState({
    events: 0,
    enquiries: 0,
    newEnq: 0,
    testimonials: 0,
  });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      const [e, q, t] = await Promise.all([
        api.get("/events"),
        api.get("/enquiries"),
        api.get("/testimonials"),
      ]);
      setStats({
        events: e.data.length,
        enquiries: q.data.length,
        newEnq: q.data.filter((x) => x.status === "new").length,
        testimonials: t.data.length,
      });
      setRecent(q.data.slice(0, 5));
    })();
  }, []);

  const cards = [
    { label: "Total Events", value: stats.events, color: "bg-gold" },
    { label: "Total Enquiries", value: stats.enquiries, color: "bg-blue-500" },
    { label: "New Enquiries", value: stats.newEnq, color: "bg-green-500" },
    { label: "Testimonials", value: stats.testimonials, color: "bg-purple-500" },
  ];

  return (
    <div>
      <h1 className="section-title">Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-6 mt-6">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl shadow p-6">
            <div className={`w-12 h-12 rounded-full ${c.color} mb-3`} />
            <p className="text-sm opacity-70">{c.label}</p>
            <p className="font-display text-4xl text-navy">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-white rounded-xl shadow p-6">
        <h2 className="font-display text-2xl mb-4">Recent Enquiries</h2>
        <table className="w-full text-sm">
          <thead className="text-left border-b">
            <tr>
              <th className="py-2">Name</th>
              <th>Phone</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r._id} className="border-b">
                <td className="py-2">{r.name}</td>
                <td>{r.phone}</td>
                <td>{r.eventType}</td>
                <td>
                  <span className="text-xs bg-gold/20 px-2 py-1 rounded">{r.status}</span>
                </td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center py-4 opacity-60">
                  No enquiries yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}