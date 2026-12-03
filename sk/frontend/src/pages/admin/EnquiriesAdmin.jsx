import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const statuses = ["new", "contacted", "confirmed", "cancelled"];

const statusClass = (status) =>
  status === "new"
    ? "bg-green-500/10 text-green-500"
    : status === "confirmed"
    ? "bg-[var(--accent)]/20 text-[var(--accent)]"
    : status === "cancelled"
    ? "bg-red-500/10 text-red-500"
    : "bg-gray-500/10 text-gray-500";

const TrashIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

export default function EnquiriesAdmin() {
  const [list, setList] = useState([]);

  const load = () => api.get("/enquiries").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    await api.put(`/enquiries/${id}`, { status });
    toast.success("Status updated");
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete this enquiry?")) return;
    await api.delete(`/enquiries/${id}`);
    toast.success("Deleted");
    load();
  };

  const StatusSelect = ({ e }) => (
    <select
      value={e.status}
      onChange={(ev) => update(e._id, ev.target.value)}
      className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5 border-none focus:ring-0 cursor-pointer ${statusClass(e.status)}`}
    >
      {statuses.map((s) => <option key={s} value={s} style={{ color: "black" }}>{s}</option>)}
    </select>
  );

  const dateText = (e) =>
    `${e.eventDate ? new Date(e.eventDate).toLocaleDateString() : "No date"} · ${e.guestCount || "?"} guests`;

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Inbox ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Customer Enquiries</h1>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        {/* ---------- Mobile: card list ---------- */}
        <div className="md:hidden divide-y" style={{ borderColor: "var(--border)" }}>
          {list.map((e) => (
            <div key={e._id} className="p-4 space-y-3" style={{ borderColor: "var(--border)" }}>
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate" style={{ color: "var(--fg)" }}>{e.name}</p>
                  <a href={`tel:${e.phone}`} className="text-xs text-[var(--accent)] hover:underline mt-1 block">{e.phone}</a>
                </div>
                <button
                  onClick={() => del(e._id)}
                  aria-label="Delete enquiry"
                  className="p-2.5 rounded-full hover:bg-red-500/10 text-red-500 transition-colors shrink-0"
                >
                  <TrashIcon />
                </button>
              </div>

              <div>
                <p className="text-sm" style={{ color: "var(--fg)" }}>{e.eventType}</p>
                <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{dateText(e)}</p>
              </div>

              <StatusSelect e={e} />
            </div>
          ))}
          {list.length === 0 && (
            <p className="px-6 py-12 text-center text-sm" style={{ color: "var(--fg-muted)" }}>No enquiries found.</p>
          )}
        </div>

        {/* ---------- Tablet / desktop: table ---------- */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="font-mono uppercase tracking-widest text-xs border-b" style={{ backgroundColor: "var(--bg-soft)", color: "var(--fg-muted)", borderColor: "var(--border)" }}>
              <tr>
                <th className="px-4 lg:px-6 py-4 font-medium">Name / Phone</th>
                <th className="px-4 lg:px-6 py-4 font-medium">Event Details</th>
                <th className="px-4 lg:px-6 py-4 font-medium">Status</th>
                <th className="px-4 lg:px-6 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {list.map((e) => (
                <tr key={e._id} className="hover:bg-[var(--bg-soft)] transition-colors">
                  <td className="px-4 lg:px-6 py-5">
                    <p className="font-semibold" style={{ color: "var(--fg)" }}>{e.name}</p>
                    <a href={`tel:${e.phone}`} className="text-xs text-[var(--accent)] hover:underline mt-1 block">{e.phone}</a>
                  </td>
                  <td className="px-4 lg:px-6 py-5">
                    <p style={{ color: "var(--fg)" }}>{e.eventType}</p>
                    <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{dateText(e)}</p>
                  </td>
                  <td className="px-4 lg:px-6 py-5">
                    <StatusSelect e={e} />
                  </td>
                  <td className="px-4 lg:px-6 py-5 text-right">
                    <button onClick={() => del(e._id)} aria-label="Delete enquiry" className="p-2 rounded-full hover:bg-red-500/10 text-red-500 transition-colors">
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan="4" className="px-6 py-12 text-center" style={{ color: "var(--fg-muted)" }}>No enquiries found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}