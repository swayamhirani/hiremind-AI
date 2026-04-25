import { ReactNode, useState } from "react";
import { NavLink } from "react-router-dom";
import Sidebar, { navItems } from "./Sidebar";
import Navbar from "./Navbar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileItems = navItems.slice(0, 5);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="fixed inset-0 pointer-events-none bg-[var(--app-ambient)]" />
      <div className="relative flex min-h-screen">
        <div className="hidden lg:block">
          <Sidebar isOpen={true} onClose={() => {}} />
        </div>
        <div className="lg:hidden">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

          <main className="relative flex-1 overflow-y-auto px-4 py-6 pb-24 md:px-6 lg:px-8 lg:pb-8">
            {children}
          </main>

          <nav className="fixed bottom-3 left-3 right-3 z-40 grid grid-cols-5 rounded-3xl border border-[var(--border)] bg-[var(--bg-card)]/95 p-2 shadow-2xl backdrop-blur-2xl lg:hidden">
            {mobileItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-bold transition ${isActive ? "bg-[var(--surface)] text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
