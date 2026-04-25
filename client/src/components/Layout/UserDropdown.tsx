import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Settings, UserRound } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function UserDropdown() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="user-menu-button"
      >
        <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="block max-w-[140px] truncate text-sm font-extrabold text-[var(--text-primary)]">{user.name}</span>
          <span className="block text-xs font-semibold text-[var(--text-secondary)]">{user.role || "User"}</span>
        </span>
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+10px)] z-[80] w-64 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-2 shadow-[var(--shadow-card)]">
          <div className="border-b border-[var(--border)] p-3">
            <p className="truncate text-sm font-black text-[var(--text-primary)]">{user.name}</p>
            <p className="truncate text-xs text-[var(--text-secondary)]">{user.email}</p>
          </div>
          <Link role="menuitem" to="/profile" onClick={() => setOpen(false)} className="dropdown-item">
            <UserRound size={16} /> Profile
          </Link>
          <Link role="menuitem" to="/dashboard" onClick={() => setOpen(false)} className="dropdown-item">
            <Settings size={16} /> Dashboard
          </Link>
          <button role="menuitem" type="button" onClick={handleLogout} className="dropdown-item w-full text-rose-600">
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
