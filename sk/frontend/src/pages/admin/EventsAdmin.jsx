import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";

const categories = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

export default function EventsAdmin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", category: "Wedding", description: "" });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/events").then((r) => setEvents(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    Array.from(files).forEach((f) => fd.append("images", f));

    try {
      await api.post("/events", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Event added successfully");
      setForm({ title: "", category: "Wedding", description: "" });
      setFiles([]);
      load();
    } catch { toast.error("Upload failed"); }
    setLoading(false);
  };

  const del = async (id) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    await api.delete(`/events/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Manage ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Events & Portfolio</h1>
      </div>

      {/* Add Form */}
      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <h2 className="font-display text-lg sm:text-xl mb-2" style={{ color: "var(--fg)" }}>Upload New Event</h2>
        
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="label block mb-2 !opacity-100">Event Title</label>
            <input
              className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition"
              style={{ borderColor: "var(--border)", color: "var(--fg)" }}
              placeholder="e.g. Sri & Kumar Wedding"
              required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Category</label>
            <select
              className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition appearance-none"
              style={{ borderColor: "var(--border)", color: "var(--fg)" }}
              value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => <option key={c} style={{ color: "black" }}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Description (Optional)</label>
          <textarea
            className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition resize-none"
            style={{ borderColor: "var(--border)", color: "var(--fg)" }}
            rows="2" placeholder="Brief details about the event..."
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Images (Multiple)</label>
          <div className="border-2 border-dashed rounded-xl p-5 sm:p-6 text-center cursor-pointer transition hover:bg-[var(--bg-soft)]" style={{ borderColor: "var(--border)" }}>
            <input type="file" multiple accept="image/*" onChange={(e) => setFiles(e.target.files)} className="hidden" id="file-upload" />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--fg-muted)" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span className="text-sm" style={{ color: "var(--fg-muted)" }}>
                {files.length > 0 ? `${files.length} files selected` : "Click to upload images"}
              </span>
            </label>
          </div>
        </div>

        <button disabled={loading} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {loading ? "Uploading..." : "Add Event"}
        </button>
      </form>

      {/* List */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        <AnimatePresence>
          {events.map((e) => (
            <motion.div key={e._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-2xl border overflow-hidden group min-w-0" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
              <div className="h-44 sm:h-48 overflow-hidden relative">
                <img src={e.images?.[0] || "https://via.placeholder.com/400"} alt={e.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/60 text-white backdrop-blur-md">
                  {e.category}
                </div>
              </div>
              <div className="p-4 sm:p-5 flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-lg truncate" style={{ color: "var(--fg)" }}>{e.title}</h3>
                  <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{e.images?.length || 0} images</p>
                </div>
                <button onClick={() => del(e._id)} className="p-2.5 rounded-full hover:bg-red-500/10 text-red-500 transition-colors shrink-0" title="Delete" aria-label="Delete event">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}