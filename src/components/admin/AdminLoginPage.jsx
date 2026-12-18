
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Invalid email or password.");
      setLoading(false);
      return;
    }

    navigate("/admin/dashboard", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbf9f5] px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="font-serif text-3xl text-[#241b2d]">
          Nivitha<span className="text-[#8064a8]">.</span>
        </Link>

        <div className="mt-12">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#8064a8]">
            PRIVATE ACCESS
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#241b2d]">
            Admin login
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#756d7c]">
            Sign in to manage your journal.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-9 space-y-5">
          <div>
            <label className="mb-2 block text-xs text-[#42394a]">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              className="w-full border border-[#ded5e7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8064a8]"
              placeholder="Enter your admin email"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-[#42394a]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full border border-[#ded5e7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8064a8]"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#241b2d] px-5 py-3 text-sm text-white transition hover:bg-[#8064a8] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-8 text-xs text-[#918797]">
          By Nivitha · Private administration
        </p>
      </div>
    </main>
  );
}
