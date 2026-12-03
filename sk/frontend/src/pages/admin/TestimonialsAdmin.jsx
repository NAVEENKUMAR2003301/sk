import { useEffect, useState } from "react";
import api from "../../api/axios";
import toast from "react-hot-toast";

export default function TestimonialsAdmin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", role: "", message: "", rating: 5 });

  const load = () => api.get("/testimonials").then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/testimonials", form);
      toast.success("Added");
      setForm({ name: "", role: "", message: "", rating: 5 });
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/testimonials/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <h1 className="section-title">Testimonials</h1>

      <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow mt-4 space-y-3">
        <div className="grid md:grid-cols-3 gap-3">
          <input
            className="input"
            placeholder="Client Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="input"
            placeholder="Role / Company"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
          <select
            className="input"
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Star{r > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>
        <textarea
          className="input"
          placeholder="Message"
          required
          rows="2"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
        <button className="btn-gold">Add Testimonial</button>
      </form>

      <div className="grid md:grid-cols-2 gap-4 mt-8">
        {list.map((t) => (
          <div key={t._id} className="bg-white p-4 rounded-xl shadow">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs opacity-60">{t.role}</p>
              </div>
              <span className="text-gold">{"★".repeat(t.rating)}</span>
            </div>
            <p className="text-sm mt-2 italic">"{t.message}"</p>
            <button
              onClick={() => del(t._id)}
              className="text-crimson text-xs mt-2"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}