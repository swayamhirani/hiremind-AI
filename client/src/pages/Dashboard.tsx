import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { analyticsAPI } from "@/api/client";
import { useAuth } from "@/contexts/AuthContext";
import { EmptyState, fadeUp, MetricCard, PageHeader, PageShell, Panel, ProgressBar, SectionTitle, stagger } from "@/components/ui/Premium";
import { formatPercent, scoreTone } from "@/lib/utils";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  CalendarCheck,
  FileText,
  Flame,
  LineChart as LineIcon,
  Map,
  Mic,
  Radar,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar as RadarShape,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const fallbackActivity = [
  { day: "Mon", interviews: 1, tasks: 3 },
  { day: "Tue", interviews: 2, tasks: 4 },
  { day: "Wed", interviews: 1, tasks: 5 },
  { day: "Thu", interviews: 3, tasks: 4 },
  { day: "Fri", interviews: 2, tasks: 6 },
  { day: "Sat", interviews: 4, tasks: 7 },
  { day: "Sun", interviews: 2, tasks: 5 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI
      .dashboard()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const scoreHistory = data?.scoreHistory?.length ? data.scoreHistory : [
    { date: "W1", score: 52 },
    { date: "W2", score: 61 },
    { date: "W3", score: 68 },
    { date: "W4", score: 74 },
  ];

  const radarData = [
    { skill: "Resume", value: data?.atsScore || 58 },
    { skill: "Interview", value: data?.avgScore || 52 },
    { skill: "Readiness", value: data?.readinessScore || 48 },
    { skill: "Consistency", value: Math.min((data?.streak || 0) * 12, 100) || 36 },
    { skill: "Growth", value: Math.max(20, Math.min(100, 60 + (data?.improvementRate || 0))) },
  ];

  const actions = [
    { title: "Run a mock interview", detail: "Use your weakest topic as the next prompt.", to: "/interview/setup", icon: Mic },
    { title: "Refresh your resume score", detail: "Upload the latest version and compare ATS gaps.", to: "/resume", icon: FileText },
    { title: "Generate this week roadmap", detail: "Turn missing skills into a focused plan.", to: "/roadmap", icon: Map },
  ];

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Dashboard analytics"
          title={<>Welcome back, <span className="brand-gradient-text">{user?.name?.split(" ")[0] || "there"}</span></>}
          description="A recruiter-grade view of your readiness, interview growth, skill gaps, and next best actions."
          action={<Link to="/interview/setup" className="btn-primary"><Zap size={17} /> New Interview</Link>}
        />

        <motion.div initial="hidden" animate="show" variants={stagger} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {loading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-36" />) : (
            <>
              <MetricCard icon={Mic} label="Interviews Taken" value={data?.totalInterviews || 0} tone="violet" detail="Lifetime" />
              <MetricCard icon={FileText} label="ATS Score" value={formatPercent(data?.atsScore)} tone="cyan" detail="Resume" />
              <MetricCard icon={Target} label="Readiness Score" value={formatPercent(data?.readinessScore)} tone="emerald" detail="Job fit" />
              <MetricCard icon={Trophy} label="Improvement" value={`${(data?.improvementRate || 0) >= 0 ? "+" : ""}${(data?.improvementRate || 0).toFixed(1)}%`} tone="amber" detail="Trend" />
              <MetricCard icon={Flame} label="Weekly Growth" value={data?.streak || 0} tone="rose" detail="Streak" />
            </>
          )}
        </motion.div>

        <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
          <Panel className="p-5 md:p-6">
            <SectionTitle title="Interview Progress" description="Score trend across recent attempts." />
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scoreHistory}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.42} />
                      <stop offset="100%" stopColor="#06B6D4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#94A3B8", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#151B2E", border: "1px solid rgba(255,255,255,.10)", borderRadius: 16, color: "#fff" }} />
                  <Area type="monotone" dataKey="score" stroke="#A855F7" strokeWidth={3} fill="url(#scoreFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="p-5 md:p-6">
            <SectionTitle title="Skills Radar" description="Balanced readiness across signals." />
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.10)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <RadarShape dataKey="value" stroke="#06B6D4" fill="#7C3AED" fillOpacity={0.35} />
                  <Tooltip contentStyle={{ background: "#151B2E", border: "1px solid rgba(255,255,255,.10)", borderRadius: 16, color: "#fff" }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
          <Panel className="p-5 md:p-6">
            <SectionTitle title="Recommended Actions" description="Prioritized steps based on your latest signals." />
            <div className="space-y-3">
              {actions.map(({ title, detail, to, icon: Icon }) => (
                <Link key={title} to={to} className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 transition hover:bg-white/[0.06]">
                  <span className="icon-tile icon-violet"><Icon size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-white">{title}</span>
                    <span className="mt-1 block text-sm text-[var(--text-secondary)]">{detail}</span>
                  </span>
                  <ArrowRight size={17} className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" />
                </Link>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 md:p-6">
            <SectionTitle title="Weekly Activity" description="Preparation volume across interviews and roadmap tasks." />
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fallbackActivity}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#94A3B8", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#94A3B8", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#151B2E", border: "1px solid rgba(255,255,255,.10)", borderRadius: 16, color: "#fff" }} />
                  <Line type="monotone" dataKey="interviews" stroke="#A855F7" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="tasks" stroke="#06B6D4" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Panel className="p-5 md:p-6 lg:col-span-2">
            <SectionTitle title="Recent Interviews" description="Latest score movement and weak topics." />
            {data?.scoreHistory?.length ? (
              <div className="space-y-3">
                {data.scoreHistory.slice(-5).reverse().map((item: any, i: number) => (
                  <div key={`${item.date}-${i}`} className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                    <span className="icon-tile icon-cyan"><LineIcon size={17} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white">{item.role || "Interview session"}</p>
                      <p className="text-sm text-[var(--text-secondary)]">{item.date}</p>
                    </div>
                    <span className={`text-2xl font-black ${scoreTone(item.score)}`}>{item.score}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={Brain} title="No interviews yet" description="Start your first mock interview to unlock detailed performance history." action={<Link to="/interview/setup" className="btn-primary">Start interview</Link>} />
            )}
          </Panel>

          <Panel className="p-5 md:p-6">
            <SectionTitle title="Upcoming Roadmap Tasks" description="Suggested weekly focus." />
            <div className="space-y-4">
              {["Practice two technical answers", "Rewrite resume summary", "Build one portfolio proof point"].map((task, i) => (
                <div key={task} className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="icon-tile icon-emerald h-8 w-8"><CalendarCheck size={15} /></span>
                    <p className="text-sm font-bold text-white">{task}</p>
                  </div>
                  <ProgressBar value={[42, 68, 26][i]} />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </PageShell>
    </DashboardLayout>
  );
}
