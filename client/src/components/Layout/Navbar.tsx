import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Command, Menu, Search, Sparkles, X } from "lucide-react";
import IconButton from "@/components/ui/IconButton";
import ThemeToggle from "./ThemeToggle";
import UserDropdown from "./UserDropdown";

interface NavbarProps {
  onOpenSidebar: () => void;
}

export default function Navbar({ onOpenSidebar }: NavbarProps) {
  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const navigate = useNavigate();

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;
    if (normalized.includes("resume")) navigate("/resume");
    else if (normalized.includes("interview") || normalized.includes("mock")) navigate("/interview/setup");
    else if (normalized.includes("skill")) navigate("/skills");
    else if (normalized.includes("roadmap")) navigate("/roadmap");
    else if (normalized.includes("coach")) navigate("/coach");
    else navigate("/dashboard");
    setMobileSearchOpen(false);
  };

  return (
    <header className="app-navbar">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <IconButton label="Open navigation" onClick={onOpenSidebar} className="lg:hidden">
            <Menu size={18} />
          </IconButton>

          <form onSubmit={submitSearch} className="hidden h-11 w-[min(42vw,520px)] items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 md:flex">
            <Search size={16} className="text-[var(--text-secondary)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              placeholder="Search reports, interviews, roadmaps..."
              aria-label="Search"
            />
            <button type="submit" className="rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] font-bold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]">
              <Command size={12} className="inline" /> K
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <IconButton label={mobileSearchOpen ? "Close search" : "Open search"} onClick={() => setMobileSearchOpen((value) => !value)} className="md:hidden">
            {mobileSearchOpen ? <X size={18} /> : <Search size={18} />}
          </IconButton>

          <button type="button" onClick={() => navigate("/dashboard")} className="ai-ready-button">
            <Sparkles size={14} />
            <span className="hidden sm:inline">AI Ready</span>
          </button>

          <div className="relative">
            <IconButton label="Notifications" onClick={() => setNoticeOpen((value) => !value)}>
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--accent-cyan)]" />
            </IconButton>
            {noticeOpen && (
              <div className="absolute right-0 top-[calc(100%+10px)] z-[80] w-72 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 shadow-[var(--shadow-card)]">
                <p className="text-sm font-black text-[var(--text-primary)]">Notifications</p>
                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">No new alerts. Your coaching and interview updates will appear here.</p>
              </div>
            )}
          </div>

          <ThemeToggle />
          <UserDropdown />
        </div>
      </div>

      {mobileSearchOpen && (
        <form onSubmit={submitSearch} className="mx-auto max-w-[1440px] pb-4 md:hidden">
          <div className="flex h-12 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4">
            <Search size={16} className="text-[var(--text-secondary)]" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              placeholder="Search HireMind AI..."
              aria-label="Mobile search"
            />
          </div>
        </form>
      )}
    </header>
  );
}
