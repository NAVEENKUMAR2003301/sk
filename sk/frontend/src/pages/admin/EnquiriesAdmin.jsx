import { useEffect, useState } from "react";
import api from "../../api/axios";
import toast from "react-hot-toast";

const statuses = ["new", "contacted", "confirmed", "cancelled"];

export default function EnquiriesAdmin() {
  const [list, setList] = useState([]);

  const load = () => api.get("/enquiries").then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const update = async (id, status) => {
    await api.put(`/enquiries/${id}`, { status });
    toast.success("Updated");
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete enquiry?")) return;
    await api.delete(`/enquiries/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <h1 className="section-title">Enquiries</h1>
      <div className="overflow-x-auto mt-4 bg-white rounded-xl shadow">
        <table className="w-full text-sm">
          <thead className="bg-navy text-white">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Phone</th>
              <th className="p-3 text-left">Event</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Guests</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e._id} className="border-b">
                <td className="p-3">{e.name}</td>
                <td className="p-3">{e.phone}</td>
                <td className="p-3">{e.eventType}</td>
                <td className="p-3">
                  {e.eventDate ? new Date(e.eventDate).toLocaleDateString() : "—"}
                </td>
                <td className="p-3">{e.guestCount || "—"}</td>
                <td className="p-3">
                  <select
                    value={e.status}
                    onChange={(ev) => update(e._id, ev.target.value)}
                    className="border rounded px-2 py-1 text-xs"
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => del(e._id)}
                    className="text-crimson text-xs font-semibold"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan="7" className="p-6 text-center opacity-60">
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