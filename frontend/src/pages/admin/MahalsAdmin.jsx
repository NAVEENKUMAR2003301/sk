import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";
import compressImage from "../../utils/compressImage";

const EMPTY = { name: "", address: "", capacity: "", phone: "", mapLink: "", description: "", order: 0 };
const inputCls = "w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition";
const inputStyle = { borderColor: "var(--border)", color: "var(--fg)" };

const isHttp = (u) => /^https?:\/\//i.test(u || "");
// the same link the Home page will use for "Get directions"
const directionsUrl = (m) =>
  isHttp(m.mapLink)
    ? m.mapLink
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([m.name, m.address].filter(Boolean).join(", "))}`;

const Field = ({ label, hint, children, className = "" }) => (
  <div className={className}>
    <label className="label block mb-2 !opacity-100">{label}</label>
    {children}
    {hint && <p className="text-xs mt-1.5" style={{ color: "var(--fg-muted)" }}>{hint}</p>}
  </div>
);

export default function MahalsAdmin() {
  const [mahals, setMahals] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () =>
    api.get("/mahals").then((r) => setMahals(r.data)).catch(() => toast.error("Could not load mahals"));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const reset = () => {
    setForm(EMPTY);
    setFile(null);
    setPreview("");
    setEditingId(null);
  };

  const startEdit = (m) => {
    setEditingId(m._id);
    setForm({
      name: m.name,
      address: m.address,
      capacity: m.capacity || "",
      phone: m.phone || "",
      mapLink: m.mapLink || "",
      description: m.description || "",
      order: m.order ?? 0,
    });
    setFile(null);
    setPreview(m.photo || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.mapLink && !isHttp(form.mapLink)) {
      return toast.error("Map link must start with https://");
    }
    setLoading(true);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("photo", await compressImage(file));

    const cfg = { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 };
    const send = () => (editingId ? api.put(`/mahals/${editingId}`, fd, cfg) : api.post("/mahals", fd, cfg));

    try {
      try {
        await send();
      } catch (err) {
        if (err.response) throw err; // real server answer -> don't retry
        await new Promise((r) => setTimeout(r, 1500)); // connection dropped -> retry once
        await send();
      }
      toast.success(editingId ? "Mahal updated" : "Mahal added");
      reset();
      load();
    } catch (err) {
      toast.error(
        err.response?.data?.msg ||
          (err.response ? `Failed (${err.response.status})` : "Network problem - check your internet and try again")
      );
    }
    setLoading(false);
  };

  const del = async (id) => {
    if (!confirm("Delete this mahal?")) return;
    try {
      await api.delete(`/mahals/${id}`);
      toast.success("Deleted");
      if (editingId === id) reset();
      load();
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Venues ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Manage Mahals</h1>
        <p className="text-sm mt-2 max-w-2xl" style={{ color: "var(--fg-muted)" }}>
          These show on the Home page when a visitor hovers (or taps) the "Sudha House" badge, each with a
          "Get directions" button.
        </p>
      </div>

      {/* ============ FORM ============ */}
      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl" style={{ color: "var(--fg)" }}>
            {editingId ? "Edit Mahal" : "Add New Mahal"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-sm underline" style={{ color: "var(--fg-muted)" }}>Cancel edit</button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Mahal Name">
            <input className={inputCls} style={inputStyle} placeholder="e.g. Sudha Mahal" required maxLength={100} value={form.name} onChange={set("name")} />
          </Field>
          <Field label="Capacity (Optional)">
            <input className={inputCls} style={inputStyle} placeholder="e.g. 800 guests" maxLength={80} value={form.capacity} onChange={set("capacity")} />
          </Field>
        </div>

        <Field label="Address / Area">
          <input className={inputCls} style={inputStyle} placeholder="e.g. Karumandapam, Trichy" required maxLength={300} value={form.address} onChange={set("address")} />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Phone (Optional)">
            <input type="tel" className={inputCls} style={inputStyle} placeholder="e.g. 94434 12661" maxLength={40} value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="Display Order" hint="Smaller number shows first (0 = first).">
            <input type="number" className={inputCls} style={inputStyle} value={form.order} onChange={set("order")} />
          </Field>
        </div>

        <Field
          label="Directions Link - Google Maps (Optional)"
          hint='Open Google Maps, search the mahal, tap Share, then "Copy link" and paste it here. If you leave this empty, the button searches the name and address instead.'
        >
          <input type="url" className={inputCls} style={inputStyle} placeholder="https://maps.app.goo.gl/..." maxLength={500} value={form.mapLink} onChange={set("mapLink")} />
        </Field>

        <Field label="Description (Optional)">
          <textarea className={`${inputCls} resize-none`} style={inputStyle} rows="3" placeholder="e.g. AC hall, parking for 100 cars, dining for 400" maxLength={400} value={form.description} onChange={set("description")} />
        </Field>

        <Field label="Photo (Optional)">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-28 h-24 rounded-xl overflow-hidden border shrink-0 flex items-center justify-center" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-soft)" }}>
              {preview ? <img src={preview} alt="preview" className="w-full h-full object-contain" /> : <span className="text-xs" style={{ color: "var(--fg-muted)" }}>No photo</span>}
            </div>
            <div className="flex-1 border-2 border-dashed rounded-xl p-4 text-center transition hover:bg-[var(--bg-soft)]" style={{ borderColor: "var(--border)" }}>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} className="hidden" id="mahal-upload" />
              <label htmlFor="mahal-upload" className="cursor-pointer text-sm break-all block" style={{ color: "var(--fg-muted)" }}>
                {file ? file.name : editingId ? "Click to replace photo (optional)" : "Click to upload photo"}
              </label>
            </div>
          </div>
        </Field>

        <button disabled={loading} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {loading ? "Saving..." : editingId ? "Update Mahal" : "Add Mahal"}
        </button>
      </form>

      {/* ============ LIST ============ */}
      {mahals.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>No mahals yet. Add the first one above.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          <AnimatePresence>
            {mahals.map((m) => (
              <motion.div key={m._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border overflow-hidden min-w-0 flex" style={{ backgroundColor: "var(--card)", borderColor: editingId === m._id ? "var(--accent)" : "var(--border)" }}>
                {m.photo && (
                  <div className="w-24 sm:w-28 shrink-0" style={{ backgroundColor: "var(--bg-soft)" }}>
                    <img src={m.photo} alt={m.name} className="w-full h-full object-contain" />
                  </div>
                )}
                <div className="p-4 flex-1 min-w-0">
                  <h3 className="font-display font-semibold text-lg truncate" style={{ color: "var(--fg)" }}>{m.name}</h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--fg-muted)" }}>{m.address}</p>
                  {(m.capacity || m.phone) && (
                    <p className="text-xs mt-1" style={{ color: "var(--fg-muted)" }}>{[m.capacity, m.phone].filter(Boolean).join(" · ")}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-1 mt-3">
                    <a href={directionsUrl(m)} target="_blank" rel="noopener noreferrer" className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>
                      Test directions ↗
                    </a>
                    <button onClick={() => startEdit(m)} className="text-xs px-3 py-1.5 rounded-full hover:bg-[var(--bg-soft)]" style={{ color: "var(--fg)" }}>Edit</button>
                    <button onClick={() => del(m._id)} className="text-xs px-3 py-1.5 rounded-full text-red-500 hover:bg-red-500/10">Delete</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
