import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";

// reviews with this many stars or more are shown on the home page
const HOME_MIN = 4;

const EMPTY = { name: "", role: "", message: "", rating: 5 };
const inputCls = "w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition";
const inputStyle = { borderColor: "var(--border)", color: "var(--fg)" };

const Stars = ({ n }) => (
  <div className="flex gap-0.5 shrink-0" aria-label={`${n} stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= n ? "var(--accent)" : "none"} stroke={i <= n ? "var(--accent)" : "var(--fg-muted)"} strokeWidth="1.6" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </div>
);

// where does this review show up?
const statusOf = (t) => {
  if (t.visible === false) return { key: "hidden", label: "Hidden by admin", color: "#9ca3af" };
  if (t.rating < HOME_MIN) return { key: "low", label: `Below ${HOME_MIN}★ · not on home`, color: "#f97316" };
  return { key: "home", label: "Live on home page", color: "#22c55e" };
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export default function TestimonialsAdmin() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = () =>
    api
      .get("/testimonials/all")
      .then((r) => setList(r.data))
      .catch(() => toast.error("Could not load reviews"))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const startEdit = (t) => {
    setEditingId(t._id);
    setForm({ name: t.name, role: t.role || "", message: t.message, rating: t.rating });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/testimonials/${editingId}`, form);
        toast.success("Review updated");
      } else {
        await api.post("/testimonials", form);
        toast.success("Review added");
      }
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed");
    }
    setSaving(false);
  };

  const toggleVisible = async (t) => {
    try {
      await api.put(`/testimonials/${t._id}`, { visible: t.visible === false });
      toast.success(t.visible === false ? "Shown again" : "Hidden from home page");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete this review permanently?")) return;
    try {
      await api.delete(`/testimonials/${id}`);
      toast.success("Deleted");
      if (editingId === id) reset();
      load();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const counts = useMemo(() => {
    const c = { all: list.length, home: 0, low: 0, hidden: 0 };
    list.forEach((t) => { c[statusOf(t).key] += 1; });
    return c;
  }, [list]);

  const average = useMemo(
    () => (list.length ? (list.reduce((s, t) => s + t.rating, 0) / list.length).toFixed(1) : "–"),
    [list]
  );

  const shown = filter === "all" ? list : list.filter((t) => statusOf(t).key === filter);

  const TABS = [
    { key: "all", label: "All" },
    { key: "home", label: "On home page" },
    { key: "low", label: `Below ${HOME_MIN}★` },
    { key: "hidden", label: "Hidden" },
  ];

  const STATS = [
    { label: "Total reviews", value: counts.all },
    { label: "Average rating", value: average },
    { label: "On home page", value: counts.home },
    { label: `Below ${HOME_MIN}★`, value: counts.low },
  ];

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Social Proof ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Client Testimonials</h1>
        <p className="text-sm mt-2 max-w-2xl" style={{ color: "var(--fg-muted)" }}>
          Customers submit reviews from the home page. Only <b>{HOME_MIN}★ and 5★</b> reviews appear in the
          home page carousel. You can see all of them here, edit them, hide them or delete them.
        </p>
      </div>

      {/* ===== stats ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {STATS.map((s) => (
          <div key={s.label} className="p-4 sm:p-5 rounded-2xl border" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
            <p className="font-display font-bold text-3xl leading-none" style={{ color: "var(--fg)" }}>{s.value}</p>
            <p className="label mt-2 !text-[0.6rem]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ===== add / edit form ===== */}
      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl" style={{ color: "var(--fg)" }}>
            {editingId ? "Edit Review" : "Add Review Manually"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-sm underline" style={{ color: "var(--fg-muted)" }}>Cancel edit</button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className="label block mb-2 !opacity-100">Client Name</label>
            <input className={inputCls} style={inputStyle} placeholder="e.g. Ramesh Kumar" required maxLength={60} value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Event / Company</label>
            <input className={inputCls} style={inputStyle} placeholder="e.g. Wedding, HR Manager" maxLength={80} value={form.role} onChange={set("role")} />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="label block mb-2 !opacity-100">Rating</label>
            <select className={`${inputCls} appearance-none`} style={{ ...inputStyle, backgroundColor: "var(--card)" }} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Star{r > 1 ? "s" : ""}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Message</label>
          <textarea className={`${inputCls} resize-none`} style={inputStyle} rows="3" placeholder="What did they say about your service?" required minLength={10} maxLength={600} value={form.message} onChange={set("message")} />
        </div>

        <button disabled={saving} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {saving ? "Saving..." : editingId ? "Update Review" : "Add Review"}
        </button>
      </form>

      {/* ===== filter tabs ===== */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => {
          const active = filter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors"
              style={{
                backgroundColor: active ? "var(--fg)" : "transparent",
                color: active ? "var(--bg)" : "var(--fg)",
                borderColor: active ? "var(--fg)" : "var(--border)",
              }}
            >
              {t.label}
              <span className="font-mono text-[0.65rem] opacity-60">{counts[t.key]}</span>
            </button>
          );
        })}
      </div>

      {/* ===== list ===== */}
      {loading ? (
        <p className="animate-pulse text-sm" style={{ color: "var(--fg-muted)" }}>Loading reviews...</p>
      ) : shown.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: "var(--fg-muted)" }}>No reviews here yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          <AnimatePresence>
            {shown.map((t) => {
              const st = statusOf(t);
              return (
                <motion.div
                  key={t._id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: t.visible === false ? 0.6 : 1 }}
                  exit={{ opacity: 0 }}
                  className="p-4 sm:p-6 rounded-2xl border flex flex-col justify-between min-w-0"
                  style={{ backgroundColor: "var(--card)", borderColor: editingId === t._id ? "var(--accent)" : "var(--border)" }}
                >
                  <div>
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <div className="min-w-0">
                        <p className="font-semibold truncate" style={{ color: "var(--fg)" }}>{t.name}</p>
                        <p className="text-xs font-mono truncate" style={{ color: "var(--fg-muted)" }}>{t.role || "—"}</p>
                      </div>
                      <Stars n={t.rating} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: st.color }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: st.color }} />
                        {st.label}
                      </span>
                      <span className="text-[11px] font-mono uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                        {t.source === "customer" ? "Customer" : "Added by admin"} · {fmtDate(t.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm italic opacity-80 break-words" style={{ color: "var(--fg)" }}>"{t.message}"</p>
                  </div>

                  <div className="flex flex-wrap justify-end gap-1 mt-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
                    <button onClick={() => startEdit(t)} className="text-xs font-semibold py-2 px-3 rounded-full hover:bg-[var(--bg-soft)]" style={{ color: "var(--fg)" }}>Edit</button>
                    <button onClick={() => toggleVisible(t)} className="text-xs font-semibold py-2 px-3 rounded-full hover:bg-[var(--bg-soft)]" style={{ color: "var(--fg)" }}>
                      {t.visible === false ? "Show" : "Hide"}
                    </button>
                    <button onClick={() => del(t._id)} className="text-xs font-semibold text-red-500 py-2 px-3 rounded-full hover:bg-red-500/10">Delete</button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
