import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back, Admin");
      nav("/admin");
    } catch (err) {
      console.error("Login error:", err);

      // 🧠 Distinguish between real credential errors and network errors
      let message = "Login failed";

      if (err.code === "ERR_NETWORK" || err.message === "Network Error") {
        message = "Cannot reach server. Please check your connection.";
      } else if (err.response?.status === 400) {
        message = err.response?.data?.msg || "Invalid credentials";
      } else if (err.response?.status === 401) {
        message = "Session expired. Please log in again.";
      } else if (err.response?.status >= 500) {
        message = "Server error. Please try again in a moment.";
      } else if (err.response?.data?.msg) {
        message = err.response.data.msg;
      }

      toast.error(message, { duration: 5000 });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--fg)] p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-[var(--accent)] opacity-[0.03] blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
        className="w-full max-w-md bg-[var(--bg)] p-10 md:p-12 rounded-2xl shadow-2xl relative z-10 border border-[var(--border)]"
      >
        <div className="text-center mb-10">
          <p className="label mb-3">[ Secure Access ]</p>
          <h1 className="display-md !text-4xl" style={{ color: "var(--fg)" }}>S.K Admin</h1>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <div>
            <label className="label block mb-2 !opacity-100">Email</label>
            <input
              className="w-full bg-transparent border-0 border-b border-[var(--border)] py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg"
              style={{ color: "var(--fg)" }}
              type="email"
              placeholder="admin@sk.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label block mb-2 !opacity-100">Password</label>
            <input
              className="w-full bg-transparent border-0 border-b border-[var(--border)] py-3 px-0 focus:outline-none focus:border-[var(--fg)] transition text-lg"
              style={{ color: "var(--fg)" }}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            disabled={loading}
            className="w-full mt-4 py-4 rounded-full font-medium text-sm transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
            style={{ backgroundColor: "var(--fg)", color: "var(--bg)" }}
          >
            {loading ? "Authenticating..." : "Sign In →"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs font-mono opacity-50" style={{ color: "var(--fg)" }}>
            Default: admin@sk.com / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
}