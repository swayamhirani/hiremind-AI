import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { roadmapAPI } from "@/api/client";
import { PageHeader, PageShell, Panel, ProgressBar, SectionTitle } from "@/components/ui/Premium";
import { BookOpen, CheckCircle2, Code2, Loader2, Map, Sparkles } from "lucide-react";

const ROLES = ["Python Developer", "React Developer", "Data Scientist", "Full Stack Developer"];
const LEVELS = ["beginner", "intermediate", "advanced"];
const HOURS = [5, 10, 15, 20];

export default function RoadmapGenerator() {
  const [form, setForm] = useState({ role: ROLES[0], currentLevel: "beginner", weeklyHours: 10 });
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);
  const set = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }));

  const generate = async () => {
    setLoading(true);
    try {
      const { data } = await roadmapAPI.generate(form);
      setRoadmap(data);
      toast.success("Roadmap generated");
    } catch {
      toast.error("Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Personalized roadmap"
          title={<>AI Roadmap <span className="brand-gradient-text">Generator</span></>}
          description="Build a week-by-week learning timeline with topics, projects, resources, and completion states."
          action={<button onClick={generate} disabled={loading} className="btn-primary">{loading ? <Loader2 size={18} className="animate-spin" /> : <Map size={18} />} Generate</button>}
        />

        <Panel className="p-5 md:p-7">
          <div className="grid gap-8 lg:grid-cols-3">
            <Chooser title="Target role" options={ROLES} value={form.role} onChange={(v: string) => set("role", v)} />
            <Chooser title="Current level" options={LEVELS} value={form.currentLevel} onChange={(v: string) => set("currentLevel", v)} capitalize />
            <Chooser title="Weekly hours" options={HOURS.map(String)} value={String(form.weeklyHours)} onChange={(v: string) => set("weeklyHours", Number(v))} suffix="h" />
          </div>
        </Panel>

        {roadmap && (
          <div className="grid gap-5 xl:grid-cols-[.3fr_.7fr]">
            <Panel className="p-5 md:p-6">
              <SectionTitle title="Timeline summary" description={`${roadmap.totalWeeks || roadmap.weeklyPlan?.length || 0} week plan`} />
              <div className="space-y-4">
                {(roadmap.weeklyPlan || []).map((week: any, i: number) => (
                  <div key={week.week} className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-400/15 text-sm font-black text-violet-200">{week.week}</span>
                    <div className="flex-1"><ProgressBar value={i === 0 ? 35 : 0} /></div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="space-y-5">
              {roadmap.weeklyPlan?.map((week: any, i: number) => <WeekCard key={week.week} week={week} index={i} />)}
            </div>
          </div>
        )}
      </PageShell>
    </DashboardLayout>
  );
}

function Chooser({ title, options, value, onChange, capitalize, suffix = "" }: any) {
  return (
    <div>
      <p className="mb-3 text-sm font-black text-white">{title}</p>
      <div className="grid gap-3">
        {options.map((option: string) => {
          const active = value === option;
          return (
            <button key={option} onClick={() => onChange(option)} className={`rounded-2xl border px-4 py-3 text-left font-bold transition ${active ? "border-violet-400/40 bg-violet-400/15 text-white" : "border-white/[0.08] bg-white/[0.035] text-slate-300 hover:bg-white/[0.06]"}`}>
              <span className={capitalize ? "capitalize" : ""}>{option}{suffix && !String(option).endsWith(suffix) ? suffix : ""}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekCard({ week, index }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Panel className="p-5 md:p-6">
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] font-black text-white">{week.week}</span>
            <div>
              <h3 className="text-xl font-black text-white">Week {week.week}: {week.title}</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{week.estimatedHours} hours, {week.topics?.length || 0} topics</p>
            </div>
          </div>
          <span className="chip chip-cyan"><Sparkles size={13} /> In progress</span>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-black text-cyan-200"><BookOpen size={15} /> Topics</p>
            <div className="space-y-2">{week.topics?.map((topic: string) => <p key={topic} className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle2 size={14} className="text-emerald-300" /> {topic}</p>)}</div>
          </div>
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-black text-violet-200"><Code2 size={15} /> Projects</p>
            <div className="flex flex-wrap gap-2">{week.projects?.map((p: string) => <span key={p} className="chip chip-violet">{p}</span>)}</div>
          </div>
        </div>
      </Panel>
    </motion.div>
  );
}
