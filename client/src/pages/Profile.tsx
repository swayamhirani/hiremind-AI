import { motion } from "framer-motion";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { MetricCard, PageHeader, PageShell, Panel, SectionTitle } from "@/components/ui/Premium";
import ProfileForm from "@/components/profile/ProfileForm";
import { Brain, Flame, ShieldCheck, Trophy } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Profile system"
          title={<>Candidate <span className="brand-gradient-text">Profile</span></>}
          description="Manage your identity, account details, and career-readiness stats across HireMind AI."
          action={<span className="chip chip-emerald"><ShieldCheck size={14} /> Verified account</span>}
        />

        <div className="grid gap-5 xl:grid-cols-[1fr_.45fr]">
          <Panel className="p-5 md:p-7">
            <div className="mb-7 flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-2xl font-black text-white">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
              <h2 className="truncate text-2xl font-black text-[var(--text-primary)]">{user.name}</h2>
                <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">{user.email}</p>
              </div>
            </div>
            <ProfileForm />
          </Panel>

          <Panel className="p-5 md:p-7">
            <SectionTitle title="Membership" description="Your account timeline." />
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5">
              <p className="text-sm text-[var(--text-secondary)]">Member since</p>
              <p className="mt-2 text-xl font-black text-[var(--text-primary)]">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "N/A"}
              </p>
            </div>
            <div className="mt-4 rounded-3xl border border-emerald-400/15 bg-emerald-400/10 p-5">
              <p className="font-black text-emerald-700 dark:text-emerald-200">Active candidate profile</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Used to personalize coaching, reports, and preparation analytics.</p>
            </div>
          </Panel>
        </div>

        <motion.div initial="hidden" animate="show" className="grid gap-4 md:grid-cols-3">
          <MetricCard icon={Brain} label="Interviews" value={user.totalInterviews || 0} tone="violet" />
          <MetricCard icon={Trophy} label="Average Score" value={`${user.avgScore?.toFixed(0) || 0}%`} tone="emerald" />
          <MetricCard icon={Flame} label="Current Streak" value={user.streak || 0} tone="amber" />
        </motion.div>
      </PageShell>
    </DashboardLayout>
  );
}
