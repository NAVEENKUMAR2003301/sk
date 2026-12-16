import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios";

const categories = ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"];

export default function GalleryAdmin() {
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({
    title: "",
    category: "Wedding",
    description: "",
    eventDate: "",
    location: "",
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => api.get("/gallery").then((r) => setImages(r.data));
  useEffect(() => {
    load();
  }, []);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (files.length === 0) return toast.error("Please select at least one image");
    setLoading(true);

    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("category", form.category);
    fd.append("description", form.description);
    fd.append("eventDate", form.eventDate);
    fd.append("location", form.location);
    files.forEach((file) => fd.append("images", file));

    try {
      await api.post("/gallery", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(`Gallery item added with ${files.length} images`);
      setForm({ title: "", category: "Wedding", description: "", eventDate: "", location: "" });
      setFiles([]);
      document.getElementById("gallery-upload").value = "";
      load();
    } catch (err) {
      // 👈 Show the exact error from backend
      const errorMsg = err.response?.data?.msg || err.message || "Upload failed";
      toast.error(errorMsg);
      console.error("Upload error:", err.response?.data || err);
    }
    setLoading(false);
  };

  const del = async (id) => {
    if (!confirm("Delete this gallery item?")) return;
    await api.delete(`/gallery/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="label mb-2">[ Portfolio Control ]</p>
        <h1 className="display-md" style={{ color: "var(--fg)" }}>Manage Work Gallery</h1>
      </div>

      <form onSubmit={submit} className="p-4 sm:p-6 md:p-8 rounded-2xl border space-y-5" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
        <h2 className="font-display text-lg sm:text-xl mb-2" style={{ color: "var(--fg)" }}>Upload New Gallery Item</h2>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="label block mb-2 !opacity-100">Title</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="e.g. Grand Wedding Stage" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Category</label>
            <select className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition appearance-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c} style={{ color: "black" }}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Description (Optional)</label>
          <textarea className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition resize-none" style={{ borderColor: "var(--border)", color: "var(--fg)" }} rows="2" placeholder="Brief details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="label block mb-2 !opacity-100">Event Date (Optional)</label>
            <input type="date" className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Location (Optional)</label>
            <input className="w-full bg-transparent border rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)] transition" style={{ borderColor: "var(--border)", color: "var(--fg)" }} placeholder="e.g. Trichy" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label block mb-2 !opacity-100">Images (Select Multiple)</label>
          <div className="border-2 border-dashed rounded-xl p-5 sm:p-6 text-center cursor-pointer transition hover:bg-[var(--bg-soft)]" style={{ borderColor: "var(--border)" }}>
            <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" id="gallery-upload" />
            <label htmlFor="gallery-upload" className="cursor-pointer flex flex-col items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--fg-muted)" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span className="text-sm font-medium" style={{ color: "var(--fg-muted)" }}>
                {files.length > 0 ? `${files.length} image(s) selected` : "Click to select multiple images"}
              </span>
            </label>
          </div>
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {files.map((f, i) => (
              <div key={i} className="w-16 h-16 rounded-md overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                <img src={URL.createObjectURL(f)} alt="preview" className="w-full h-full object-contain" />
              </div>
            ))}
          </div>
        )}

        <button disabled={loading} className="w-full sm:w-auto px-8 py-3 rounded-full font-medium text-sm transition-all hover:scale-105 disabled:opacity-50" style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}>
          {loading ? "Uploading..." : `Upload ${files.length > 0 ? files.length + " Image(s)" : "Images"}`}
        </button>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        <AnimatePresence>
          {images.map((img) => (
            <motion.div key={img._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border overflow-hidden group min-w-0" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
              <div className="h-32 sm:h-40 overflow-hidden relative" style={{ backgroundColor: "var(--bg-soft)" }}>
                <img src={img.images?.[0]} alt={img.title} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                {img.images?.length > 1 && (
                  <div className="absolute bottom-2 right-2 px-2 py-1 rounded text-[9px] font-bold bg-black/70 text-white backdrop-blur-md">
                    {img.images.length} Images
                  </div>
                )}
                <div className="absolute top-2 left-2 px-2 py-1 rounded text-[9px] font-bold uppercase bg-black/60 text-white backdrop-blur-md">
                  {img.category}
                </div>
              </div>
              <div className="p-3">
                <div className="flex justify-between items-start mb-1 gap-1">
                  <p className="text-xs font-semibold truncate pr-2" style={{ color: "var(--fg)" }}>{img.title}</p>
                  <button onClick={() => del(img._id)} aria-label="Delete gallery item" className="text-red-500 hover:bg-red-500/10 p-2 rounded shrink-0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
                {img.description && <p className="text-[10px] opacity-60 line-clamp-2 mb-1" style={{ color: "var(--fg-muted)" }}>{img.description}</p>}
                <div className="flex flex-wrap gap-x-2 text-[9px] font-mono opacity-50" style={{ color: "var(--fg-muted)" }}>
                  {img.eventDate && <span>{img.eventDate}</span>}
                  {img.location && <span>· {img.location}</span>}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}