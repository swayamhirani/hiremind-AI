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
  User,
} from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Enter your full name");
      return;
    }

    if (!email.trim()) {
      toast.error("Enter your email");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

     await register(name, email, password);

      toast.success("Account created successfully");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-100 text-slate-900 lg:grid-cols-[1.05fr_.95fr]">
      {/* LEFT SIDE */}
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
            Create workspace
          </span>

          <h1 className="text-6xl font-black leading-tight">
            Build your
            <br />
            AI job-prep system.
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-300">
            Create your profile and unlock resume analysis, AI interviews,
            roadmap planning, and career coaching.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {["Resume AI", "Mock Interview", "Roadmap"].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm font-semibold"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* RIGHT SIDE */}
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

          {/* CARD */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl md:p-8">
            <div className="mb-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
                Create Workspace
              </p>

              <h2 className="text-3xl font-black text-slate-900">
                Start your AI job-prep system
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Build your candidate profile and unlock resume, interview,
                coach, and roadmap tools.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* FULL NAME */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Full name
                </span>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="User"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-4 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </label>

              {/* EMAIL */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Email address
                </span>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-4 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </label>

              {/* PASSWORD */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Password
                </span>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-12 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </label>

              {/* CONFIRM PASSWORD */}
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Confirm password
                </span>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-100 pl-12 pr-12 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showConfirm ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </label>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 font-bold text-white shadow-lg shadow-violet-300 transition hover:scale-[1.02]"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    Create Account <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-violet-600 transition hover:text-violet-700"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* FOOTER CARD */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
            <div className="mb-1 flex items-center justify-center gap-2 font-bold text-emerald-600">
              <ShieldCheck size={15} />
              Secure Signup
            </div>

            <p className="text-sm text-slate-500">
              Your data is encrypted and protected.
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}