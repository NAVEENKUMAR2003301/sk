import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const statuses = ["new", "contacted", "confirmed", "cancelled"];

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

  return (
    <div className="space-y-8">
      <div>
        <p className="label mb-2">[ Inbox ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Customer Enquiries</h1>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="font-mono uppercase tracking-widest text-xs border-b" style={{ backgroundColor: "var(--bg-soft)", color: "var(--fg-muted)", borderColor: "var(--border)" }}>
              <tr>
                <th className="px-6 py-4 font-medium">Name / Phone</th>
                <th className="px-6 py-4 font-medium">Event Details</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {list.map((e) => (
                <tr key={e._id} className="hover:bg-[var(--bg-soft)] transition-colors">
                  <td className="px-6 py-5">
                    <p className="font-semibold" style={{ color: "var(--fg)" }}>{e.name}</p>
                    <a href={`tel:${e.phone}`} className="text-xs text-[var(--accent)] hover:underline mt-1 block">{e.phone}</a>
                  </td>
                  <td className="px-6 py-5">
                    <p style={{ color: "var(--fg)" }}>{e.eventType}</p>
                    <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>
                      {e.eventDate ? new Date(e.eventDate).toLocaleDateString() : "No date"} · {e.guestCount || "?"} guests
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <select
                      value={e.status}
                      onChange={(ev) => update(e._id, ev.target.value)}
                      className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5 border-none focus:ring-0 cursor-pointer ${
                        e.status === 'new' ? 'bg-green-500/10 text-green-500' :
                        e.status === 'confirmed' ? 'bg-[var(--accent)]/20 text-[var(--accent)]' :
                        e.status === 'cancelled' ? 'bg-red-500/10 text-red-500' :
                        'bg-gray-500/10 text-gray-500'
                      }`}
                    >
                      {statuses.map((s) => <option key={s} value={s} style={{ color: "black" }}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button onClick={() => del(e._id)} className="p-2 rounded-full hover:bg-red-500/10 text-red-500 transition-colors">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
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