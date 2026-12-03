import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";

export default function TestimonialsAdmin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", role: "", message: "", rating: 5 });

  const load = () => api.get("/testimonials").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/testimonials", form);
      toast.success("Testimonial added");
      setForm({ name: "", role: "", message: "", rating: 5 });
      load();
    } catch { toast.error("Failed"); }
  };

  const del = async (id) => {
    if (!confirm("Delete this testimonial?")) return;
    await api.delete(`/testimonials/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="label mb-2">[ Social Proof ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Client Testimonials</h1>
      </div>

      <form onSubmit={submit} className="p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <h2 className="font-display text-xl mb-2" style={{ color: "var(--fg)" }}>Add Testimonial</h2>
        
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="label block mb-2 !opacity-100">Client Name</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="e.g. Ramesh Kumar" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Role / Company</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="e.g. HR Manager" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Rating</label>
            <select className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition appearance-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r} style={{ color: "black" }}>{r} Stars</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Message</label>
          <textarea className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition resize-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} rows="3" placeholder="What did they say about your service?" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>

        <button className="px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          Add Testimonial
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-6">
        {list.map((t) => (
          <div key={t._id} className="p-6 rounded-2xl border flex flex-col justify-between" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-semibold" style={{ color: "var(--fg)" }}>{t.name}</p>
                  <p className="text-xs font-mono" style={{ color: "var(--fg-muted)" }}>{t.role}</p>
                </div>
                <div className="flex gap-0.5 text-[var(--accent)]">
                  {[...Array(t.rating)].map((_, i) => <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>)}
                </div>
              </div>
              <p className="text-sm italic opacity-80" style={{ color: "var(--fg)" }}>"{t.message}"</p>
            </div>
            <div className="text-right mt-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
               <button onClick={() => del(t._id)} className="text-xs font-semibold text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}