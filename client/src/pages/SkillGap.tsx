import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { roadmapAPI } from "@/api/client";
import { EmptyState, PageHeader, PageShell, Panel, ProgressBar, SectionTitle } from "@/components/ui/Premium";
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Loader2, RefreshCw, Rocket, Target } from "lucide-react";

export default function SkillGap() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const detect = async () => {
    setLoading(true);
    try {
      const { data: res } = await roadmapAPI.skillGap();
      setData(res);
    } catch {
      toast.error("Failed to detect skill gaps");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { detect(); }, []);

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Skill intelligence"
          title={<>Skill Gap <span className="brand-gradient-text">Detector</span></>}
          description="Understand missing skills, strong signals, weak topics, recommended actions, and course/project next steps."
          action={<button onClick={detect} disabled={loading} className="btn-secondary">{loading ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />} Refresh</button>}
        />

        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-48" />)}</div>
        ) : data ? (
          <>
            <div className="grid gap-5 xl:grid-cols-2">
              <SkillPanel title="Missing skills" icon={AlertTriangle} tone="rose" items={data.missingSkills} />
              <SkillPanel title="Strong skills" icon={CheckCircle2} tone="emerald" items={data.strongSkills} />
            </div>

            <Panel className="p-5 md:p-6">
              <SectionTitle title="Weak topics" description="Topics that need focused practice before the next interview." />
              <div className="grid gap-4 md:grid-cols-2">
                {(data.weakTopics?.length ? data.weakTopics : ["Behavioral clarity", "Technical depth", "Project storytelling"]).map((topic: string, i: number) => (
                  <motion.div key={topic} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-amber-400/15 bg-amber-400/10 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-bold text-white">{topic}</p>
                      <span className="text-sm font-black text-amber-200">{45 + i * 11}%</span>
                    </div>
                    <ProgressBar value={45 + i * 11} />
                  </motion.div>
                ))}
              </div>
            </Panel>

            <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
              <Panel className="p-5 md:p-6">
                <SectionTitle title="Action roadmap" description="A prioritized plan from your current gaps." />
                <div className="space-y-3">
                  {(data.recommendations?.length ? data.recommendations : ["Complete a targeted mock interview", "Rewrite resume bullets with metrics", "Build one portfolio project"]).map((item: string, i: number) => (
                    <div key={i} className="flex gap-3 rounded-2xl border border-violet-400/15 bg-violet-400/10 p-4">
                      <span className="font-black text-violet-200">{i + 1}</span>
                      <p className="text-sm leading-6 text-slate-300">{item}</p>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel className="p-5 md:p-6">
                <SectionTitle title="Recommended courses" description="Learning resources grouped by missing skill." />
                <div className="grid gap-4 md:grid-cols-2">
                  {(data.resources?.length ? data.resources : [{ skill: "System Design", resources: ["ByteByteGo", "System Design Primer"] }, { skill: "Docker", resources: ["Docker Docs", "KodeKloud"] }]).map((item: any) => (
                    <div key={item.skill} className="rounded-2xl border border-cyan-400/15 bg-cyan-400/10 p-4">
                      <p className="mb-3 flex items-center gap-2 font-black text-cyan-200"><BookOpen size={16} /> {item.skill}</p>
                      <div className="flex flex-wrap gap-2">{item.resources?.map((res: string) => <span key={res} className="chip chip-cyan">{res}</span>)}</div>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>

            <Panel className="p-5 md:p-6">
              <SectionTitle title="Suggested projects" description="Proof-of-work projects that close gaps and improve your profile." />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {(data.suggestedProjects?.length ? data.suggestedProjects : ["FastAPI job tracker", "Resume keyword optimizer", "Interview answer bank"]).map((item: string) => (
                  <div key={item} className="flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                    <Rocket size={18} className="mt-1 shrink-0 text-violet-200" />
                    <p className="font-bold text-white">{item}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Link to="/roadmap" className="btn-primary w-full">Generate Learning Roadmap <ArrowRight size={18} /></Link>
          </>
        ) : (
          <EmptyState icon={Target} title="No skill data yet" description="Upload a resume and complete an interview to unlock skill gap analytics." action={<Link to="/resume" className="btn-primary">Upload resume</Link>} />
        )}
      </PageShell>
    </DashboardLayout>
  );
}

function SkillPanel({ title, icon: Icon, tone, items = [] }: any) {
  return (
    <Panel className="p-5 md:p-6">
      <SectionTitle title={title} />
      <div className="flex flex-wrap gap-2">
        {items?.length ? items.map((item: string) => <span key={item} className={`chip chip-${tone}`}><Icon size={13} /> {item}</span>) : <p className="text-sm text-[var(--text-secondary)]">No items detected.</p>}
      </div>
    </Panel>
  );
}
