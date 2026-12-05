import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";

export default function ServicesAdmin() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", icon: "01" });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/services").then((r) => setServices(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("icon", form.icon);
    if (file) fd.append("image", file);

    try {
      await api.post("/services", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Service added");
      setForm({ title: "", description: "", icon: "01" });
      setFile(null);
      load();
    } catch {
      toast.error("Failed");
    }
    setLoading(false);
  };

  const del = async (id) => {
    if (!confirm("Delete this service?")) return;
    await api.delete(`/services/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Offerings ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Manage Services</h1>
      </div>

      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <h2 className="font-display text-lg sm:text-xl mb-2" style={{ color: "var(--fg)" }}>Add New Service</h2>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <label className="label block mb-2 !opacity-100">Service Title</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="e.g. Wedding Planning" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Service Number</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="01" required value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Description</label>
          <textarea className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition resize-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} rows="2" placeholder="Brief description..." required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Service Image (Optional)</label>
          <div className="border-2 border-dashed rounded-xl p-5 sm:p-6 text-center cursor-pointer transition hover:bg-[var(--bg-soft)]" style={{ borderColor: "var(--border)" }}>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="hidden" id="service-upload" />
            <label htmlFor="service-upload" className="cursor-pointer flex flex-col items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--fg-muted)" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span className="text-sm break-all" style={{ color: "var(--fg-muted)" }}>
                {file ? file.name : "Click to upload image"}
              </span>
            </label>
          </div>
        </div>

        <button disabled={loading} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {loading ? "Uploading..." : "Add Service"}
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        <AnimatePresence>
          {services.map((s) => (
            <motion.div key={s._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border overflow-hidden min-w-0" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
              {s.image && (
                <div className="h-40 overflow-hidden">
                  <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 sm:p-5 flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="label mb-1">{s.icon}</p>
                  <h3 className="font-display font-semibold text-lg" style={{ color: "var(--fg)" }}>{s.title}</h3>
                  <p className="text-sm mt-1" style={{ color: "var(--fg-muted)" }}>{s.description}</p>
                </div>
                <button onClick={() => del(s._id)} aria-label="Delete service" className="text-red-500 hover:bg-red-500/10 p-2.5 rounded shrink-0">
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