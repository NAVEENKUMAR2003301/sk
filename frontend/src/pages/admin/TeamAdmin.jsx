import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";

const EMPTY = {
  name: "",
  role: "member",
  designation: "",
  age: "",
  qualification: "",
  specialist: "",
  description: "",
  order: 0,
};

const ROLES = [
  { value: "founder", label: "Founder" },
  { value: "manager", label: "Manager" },
  { value: "member", label: "Team Member" },
];

/* Shrink big phone photos before upload (Vercel rejects bodies > 4.5MB and slow uploads drop) */
const compressImage = (file, maxSide = 1200, quality = 0.82) =>
  new Promise((resolve) => {
    if (!file.type.startsWith("image/") || file.size < 400 * 1024) return resolve(file);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(
        (blob) =>
          resolve(blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file),
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });

const inputCls = "w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition";
const inputStyle = { borderColor: "var(--border)", color: "var(--fg)" };

const Field = ({ label, children, className = "" }) => (
  <div className={className}>
    <label className="label block mb-2 !opacity-100">{label}</label>
    {children}
  </div>
);

export default function TeamAdmin() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/team").then((r) => setMembers(r.data)).catch(() => toast.error("Could not load team"));
  useEffect(() => { load(); }, []);

  // local preview of the chosen photo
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
      role: m.role,
      designation: m.designation || "",
      age: m.age,
      qualification: m.qualification,
      specialist: m.specialist,
      description: m.description || "",
      order: m.order ?? 0,
    });
    setFile(null);
    setPreview(m.photo || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("photo", await compressImage(file));

    const cfg = { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 };
    const send = () =>
      editingId ? api.put(`/team/${editingId}`, fd, cfg) : api.post("/team", fd, cfg);

    try {
      try {
        await send();
      } catch (err) {
        // connection dropped (e.g. ERR_NETWORK_CHANGED) before any response: retry once
        if (err.response) throw err;
        await new Promise((r) => setTimeout(r, 1500));
        await send();
      }
      toast.success(editingId ? "Member updated" : "Member added");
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
    if (!confirm("Delete this member?")) return;
    try {
      await api.delete(`/team/${id}`);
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
        <p className="label mb-2">[ People ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Manage Team</h1>
      </div>

      {/* ============ FORM ============ */}
      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl" style={{ color: "var(--fg)" }}>
            {editingId ? "Edit Member" : "Add New Member"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-sm underline" style={{ color: "var(--fg-muted)" }}>Cancel edit</button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Field label="Role">
            <select className={inputCls} style={{ ...inputStyle, backgroundColor: "var(--card)" }} value={form.role} onChange={set("role")} required>
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </Field>
          <Field label="Full Name" className="lg:col-span-2">
            <input className={inputCls} style={inputStyle} placeholder="e.g. S. Kumar" required value={form.name} onChange={set("name")} />
          </Field>

          <Field label="Designation (Optional)">
            <input className={inputCls} style={inputStyle} placeholder="e.g. Head Chef" value={form.designation} onChange={set("designation")} />
          </Field>
          <Field label="Age">
            <input type="number" min="1" max="120" className={inputCls} style={inputStyle} placeholder="35" required value={form.age} onChange={set("age")} />
          </Field>
          <Field label="Display Order">
            <input type="number" className={inputCls} style={inputStyle} placeholder="0 = first" value={form.order} onChange={set("order")} />
          </Field>

          <Field label="Qualification" className="sm:col-span-1 lg:col-span-1">
            <input className={inputCls} style={inputStyle} placeholder="e.g. B.Sc Catering" required value={form.qualification} onChange={set("qualification")} />
          </Field>
          <Field label="Specialist" className="sm:col-span-1 lg:col-span-2">
            <input className={inputCls} style={inputStyle} placeholder="e.g. Wedding catering & stage décor" required value={form.specialist} onChange={set("specialist")} />
          </Field>
        </div>

        <Field label="Description (Optional)">
          <textarea className={`${inputCls} resize-none`} style={inputStyle} rows="3" placeholder="A short bio..." value={form.description} onChange={set("description")} />
        </Field>

        <Field label="Photo">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-24 h-24 rounded-xl overflow-hidden border shrink-0 flex items-center justify-center" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-soft)" }}>
              {preview ? <img src={preview} alt="preview" className="w-full h-full object-cover" /> : <span className="text-xs" style={{ color: "var(--fg-muted)" }}>No photo</span>}
            </div>
            <div className="flex-1 border-2 border-dashed rounded-xl p-4 text-center transition hover:bg-[var(--bg-soft)]" style={{ borderColor: "var(--border)" }}>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} className="hidden" id="team-upload" />
              <label htmlFor="team-upload" className="cursor-pointer text-sm break-all block" style={{ color: "var(--fg-muted)" }}>
                {file ? file.name : editingId ? "Click to replace photo (optional)" : "Click to upload photo"}
              </label>
            </div>
          </div>
        </Field>

        <button disabled={loading} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {loading ? "Saving..." : editingId ? "Update Member" : "Add Member"}
        </button>
      </form>

      {/* ============ LIST (grouped by role) ============ */}
      {ROLES.map((r) => {
        const list = members.filter((m) => m.role === r.value);
        if (!list.length) return null;
        return (
          <div key={r.value} className="space-y-3">
            <p className="label">[ {r.label}{list.length > 1 ? "s" : ""} · {list.length} ]</p>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              <AnimatePresence>
                {list.map((m) => (
                  <motion.div key={m._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border overflow-hidden min-w-0 flex" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
                    <div className="w-24 sm:w-28 shrink-0" style={{ backgroundColor: "var(--bg-soft)" }}>
                      {m.photo && <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="p-4 flex-1 min-w-0">
                      <h3 className="font-display font-semibold text-lg truncate" style={{ color: "var(--fg)" }}>{m.name}</h3>
                      <p className="text-xs mb-2 truncate" style={{ color: "var(--fg-muted)" }}>{m.designation || r.label} · {m.age} yrs</p>
                      <p className="text-xs truncate" style={{ color: "var(--fg-muted)" }}>{m.qualification}</p>
                      <p className="text-xs truncate" style={{ color: "var(--fg-muted)" }}>{m.specialist}</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => startEdit(m)} className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)", color: "var(--fg)" }}>Edit</button>
                        <button onClick={() => del(m._id)} className="text-xs px-3 py-1.5 rounded-full text-red-500 hover:bg-red-500/10">Delete</button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        );
      })}

      {members.length === 0 && (
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>No members yet. Add the founder first.</p>
      )}
    </div>
  );
}