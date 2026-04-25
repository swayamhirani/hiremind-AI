import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "./ThemeToggle";
import {
  LayoutDashboard,
  FileText,
  Mic,
  Map,
  TrendingUp,
  Trophy,
  Zap,
  MessageCircle,
  User,
  LogOut,
  Brain,
  Shield,
  X,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
  { icon: FileText, label: "Resume", to: "/resume" },
  { icon: Mic, label: "Interview", to: "/interview/setup" },
  { icon: TrendingUp, label: "Skills", to: "/skills" },
  { icon: Map, label: "Roadmap", to: "/roadmap" },
  { icon: Trophy, label: "Ranks", to: "/leaderboard" },
  { icon: Zap, label: "Challenge", to: "/challenge" },
  { icon: MessageCircle, label: "Coach", to: "/coach" },
  { icon: User, label: "Profile", to: "/profile" },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.button
            aria-label="Close sidebar"
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -308 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="fixed left-0 top-0 z-50 h-screen w-[292px] border-r border-[var(--border)] bg-[var(--bg-card)]/95 backdrop-blur-2xl lg:static lg:translate-x-0"
      >
        <div className="flex h-full flex-col p-4">
          <div className="mb-5 flex items-center justify-between px-1">
            <Link to={user ? "/dashboard" : "/"} onClick={onClose} className="flex items-center gap-3 rounded-2xl outline-none transition hover:opacity-85 focus-visible:ring-4 focus-visible:ring-[var(--ring-primary)]">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#06B6D4] shadow-lg shadow-violet-950/40">
                <Brain size={21} className="text-white" />
              </div>
              <div>
                <h2 className="font-display text-lg font-black text-[var(--text-primary)]">HireMind AI</h2>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">Interview OS</p>
              </div>
            </Link>
            <button onClick={onClose} className="icon-wrap lg:hidden" aria-label="Close navigation">
              <X size={16} />
            </button>
          </div>

          {user && (
            <div className="premium-panel mb-5 p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-sm font-black text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--text-primary)]">{user.name}</p>
                  <p className="truncate text-xs text-[var(--text-secondary)]">{user.email}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-[var(--surface)] p-3">
                  <p className="text-lg font-black text-[var(--text-primary)]">{user.totalInterviews || 0}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">Interviews</p>
                </div>
                <div className="rounded-2xl bg-[var(--surface)] p-3">
                  <p className="text-lg font-black text-[var(--text-primary)]">{user.avgScore?.toFixed?.(0) || 0}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">Avg Score</p>
                </div>
              </div>
            </div>
          )}

          <nav className="flex-1 space-y-1 overflow-y-auto px-1 pr-2">
            {navItems.map(({ icon: Icon, label, to }) => (
              <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
            {user?.role === "admin" && (
              <NavLink to="/admin" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                <Shield size={18} />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>

          <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
            <div className="premium-panel p-4">
              <div className="flex items-start gap-3">
                <span className="icon-tile icon-cyan h-9 w-9">
                  <Sparkles size={15} />
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">Readiness plan</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Use resume + interview data to prioritize next actions.</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl px-2 py-1">
              <span className="text-sm font-bold text-[var(--text-secondary)]">Theme</span>
              <ThemeToggle />
            </div>
            <button onClick={handleLogout} className="sidebar-link w-full text-rose-300 hover:bg-rose-500/10">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
