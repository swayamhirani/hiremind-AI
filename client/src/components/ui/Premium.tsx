import { ReactNode } from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] space-y-8", className)}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-normal md:text-5xl">
          {title}
        </h1>
        {description && <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--text-secondary)]">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}

export function Panel({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return <div className={cn("premium-panel", hover && "premium-hover", className)}>{children}</div>;
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = "violet",
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail?: string;
  tone?: "violet" | "cyan" | "emerald" | "amber" | "rose";
}) {
  return (
    <motion.div variants={fadeUp} className="premium-panel premium-hover p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className={`icon-tile icon-${tone}`}>
          <Icon size={18} />
        </span>
        {detail && <span className={`chip chip-${tone}`}>{detail}</span>}
      </div>
      <div className="text-3xl font-black tracking-normal text-[var(--text-primary)]">{value}</div>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">{label}</p>
    </motion.div>
  );
}

export function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-5 flex flex-col gap-1">
      <h2 className="text-xl font-bold text-[var(--text-primary)]">{title}</h2>
      {description && <p className="text-sm text-[var(--text-secondary)]">{description}</p>}
    </div>
  );
}

export function ScoreRing({
  value,
  label,
  tone = "#7C3AED",
  size = 124,
}: {
  value: number;
  label: string;
  tone?: string;
  size?: number;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={tone}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - (safe / 100) * circumference }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-[var(--text-primary)]">{safe.toFixed(0)}</span>
          <span className="text-xs text-[var(--text-secondary)]">/100</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-[var(--text-secondary)]">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Panel className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
      <span className="icon-tile icon-violet mb-5 h-14 w-14">
        <Icon size={24} />
      </span>
      <h3 className="text-xl font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </Panel>
  );
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-[var(--surface)]", className)}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#06B6D4]"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value || 0))}%` }}
      />
    </div>
  );
}
