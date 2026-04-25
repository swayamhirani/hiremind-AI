import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowRight,
  Brain,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-100 text-slate-900 lg:grid-cols-[1.05fr_.95fr]">
      {/* LEFT PANEL */}
      <section className="relative hidden overflow-hidden border-r border-slate-200 bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-700/20 via-cyan-500/10 to-transparent" />

        <Link
          to="/"
          className="relative flex items-center gap-3 rounded-2xl transition hover:opacity-90"
        >
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-white">
            <Brain size={21} />
          </span>

          <span className="text-xl font-black">HireMind AI</span>
        </Link>

        <div className="relative max-w-xl">
          <span className="mb-6 inline-flex rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-300">
            <Sparkles size={14} className="mr-2" />
            Career readiness cloud
          </span>

          <h1 className="text-6xl font-black leading-tight">
            Practice smarter.
            <br />
            Interview sharper.
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-300">
            Resume intelligence, AI interviews, skill diagnosis, and career
            coaching in one calm workspace.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-3">
          {["ATS analyzer", "AI interview", "Roadmap"].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm font-semibold text-white"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* RIGHT PANEL */}
      <section className="flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* MOBILE LOGO */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white">
              <Brain size={24} />
            </div>

            <h1 className="text-3xl font-black">HireMind AI</h1>
          </div>

          {/* LOGIN CARD */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl md:p-8">
            <div className="mb-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                Welcome back
              </p>

              <h2 className="text-3xl font-black text-slate-900">
                Sign in to your workspace
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Continue preparing with interviews, analytics, and your AI
                career coach.
              </p>
            </div>

            {/* SSO BUTTON */}
            <button className="mb-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700 transition hover:bg-slate-100">
              <Brain size={17} />
              Continue with workspace SSO
            </button>

            {/* DIVIDER */}
            <div className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              Or use email
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* EMAIL */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Email address
                </span>

                <span className="relative block">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-4 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </span>
              </label>

              {/* PASSWORD */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Password
                </span>

                <span className="relative block">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-12 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 font-bold text-white shadow-lg shadow-violet-300 transition hover:scale-[1.02]"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    Sign In <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              New to HireMind AI?{" "}
              <Link
                to="/register"
                className="font-bold text-violet-600 transition hover:text-violet-700"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* DEMO CARD */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
            <div className="mb-1 flex items-center justify-center gap-2 font-bold text-emerald-600">
              <ShieldCheck size={15} />
              Demo access
            </div>

            <p className="text-sm text-slate-500">
              demo@hiremind.ai / demo123456
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}