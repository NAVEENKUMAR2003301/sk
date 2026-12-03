import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
      toast.success("Welcome back!");
      nav("/admin");
    } catch (err) {
      console.log("Login error:", err.response?.data || err.message);
      toast.error(err.response?.data?.msg || "Invalid credentials");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy px-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm">
        <h1 className="font-display text-3xl text-center text-navy mb-1">S.K Admin</h1>
        <p className="text-center text-sm opacity-60 mb-6">Secure Login</p>

        <input
          className="input mb-3"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input mb-4"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button disabled={loading} className="btn-gold w-full">
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p className="text-xs text-center mt-4 opacity-50">
          Default: admin@sk.com / admin123
        </p>
      </form>
    </div>
  );
}