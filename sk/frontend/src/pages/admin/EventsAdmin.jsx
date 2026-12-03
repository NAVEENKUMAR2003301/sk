import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const categories = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

export default function EventsAdmin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", category: "Wedding", description: "" });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/events").then((r) => setEvents(r.data));
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    Array.from(files).forEach((f) => fd.append("images", f));

    try {
      await api.post("/events", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Event added");
      setForm({ title: "", category: "Wedding", description: "" });
      setFiles([]);
      load();
    } catch {
      toast.error("Upload failed");
    }
    setLoading(false);
  };

  const del = async (id) => {
    if (!confirm("Delete this event?")) return;
    await api.delete(`/events/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <h1 className="section-title">Manage Events</h1>

      <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow mt-4 space-y-3">
        <div className="grid md:grid-cols-2 gap-3">
          <input
            className="input"
            placeholder="Event Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <select
            className="input"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <textarea
          className="input"
          placeholder="Description (optional)"
          rows="2"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setFiles(e.target.files)}
          className="block text-sm"
        />
        <button disabled={loading} className="btn-gold">
          {loading ? "Uploading..." : "Add Event"}
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {events.map((e) => (
          <div key={e._id} className="bg-white rounded-xl shadow overflow-hidden">
            <img
              src={e.images[0] || "https://via.placeholder.com/400"}
              alt=""
              className="w-full h-40 object-cover"
            />
            <div className="p-3">
              <h3 className="font-semibold">{e.title}</h3>
              <p className="text-xs opacity-60">{e.category}</p>
              {e.images.length > 1 && (
                <p className="text-xs opacity-50">{e.images.length} images</p>
              )}
              <button
                onClick={() => del(e._id)}
                className="mt-2 text-crimson text-sm font-semibold hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}