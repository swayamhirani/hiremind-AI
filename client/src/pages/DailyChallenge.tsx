import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { analyticsAPI } from "@/api/client";
import { PageHeader, PageShell, Panel, ProgressBar, SectionTitle } from "@/components/ui/Premium";
import { CheckCircle2, Loader2, Send, Sparkles, Trophy, Zap } from "lucide-react";

export default function DailyChallenge() {
  const [challenge, setChallenge] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    analyticsAPI.dailyChallenge().then((res) => setChallenge(res.data)).catch(() => toast.error("Failed to load challenge")).finally(() => setLoading(false));
  }, []);

  const submit = async () => {
    if (!answer.trim()) return toast.error("Please write your answer");
    setSubmitting(true);
    try {
      const { data } = await analyticsAPI.submitChallenge({ question: challenge.question, answer });
      setResult(data);
      toast.success(`Score: ${data.overallScore?.toFixed(0)}/100`);
    } catch {
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Daily challenge"
          title={<>Today&apos;s <span className="brand-gradient-text">Interview Drill</span></>}
          description="One focused question per day to build consistency, improve answer structure, and maintain your streak."
        />

        {loading ? (
          <div className="skeleton h-72" />
        ) : challenge ? (
          <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
            <Panel className="p-5 md:p-6">
              <SectionTitle title="Challenge brief" description={challenge.date || "Today"} />
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="chip chip-amber">{challenge.difficulty}</span>
                <span className="chip chip-violet">{challenge.role}</span>
              </div>
              <h2 className="text-2xl font-black leading-9 text-white">{challenge.question}</h2>
              <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between text-sm"><span className="text-slate-400">Recommended length</span><span className="font-bold text-white">120-180 words</span></div>
                <ProgressBar value={Math.min(100, (answer.length / 700) * 100)} />
              </div>
            </Panel>

            {!result ? (
              <Panel className="p-5 md:p-6">
                <SectionTitle title="Your answer" description="Answer with structure, examples, and specific evidence." />
                <textarea rows={12} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your best answer here..." className="input-field resize-none" />
                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">{answer.length} characters</span>
                  <button onClick={submit} disabled={submitting || !answer.trim()} className="btn-primary">
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />} Submit Challenge
                  </button>
                </div>
              </Panel>
            ) : (
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <Panel className="p-8 text-center">
                  <CheckCircle2 size={52} className="mx-auto mb-4 text-emerald-300" />
                  <div className="text-6xl font-black brand-gradient-text">{result.overallScore?.toFixed(0)}/100</div>
                  <p className="mt-3 text-lg font-bold text-white">Challenge complete</p>
                  <p className="mt-1 text-[var(--text-secondary)]">Come back tomorrow for the next drill.</p>
                </Panel>
                <div className="grid gap-5 md:grid-cols-2">
                  <Panel className="p-5"><p className="mb-3 flex items-center gap-2 font-black text-violet-200"><Sparkles size={16} /> AI Feedback</p><p className="leading-7 text-slate-300">{result.feedback}</p></Panel>
                  <Panel className="p-5"><p className="mb-3 flex items-center gap-2 font-black text-emerald-200"><Trophy size={16} /> Better Answer</p><p className="leading-7 text-slate-300">{result.betterAnswer}</p></Panel>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <Panel className="p-12 text-center"><Zap className="mx-auto mb-4 text-amber-300" /><p className="text-[var(--text-secondary)]">Challenge not available right now.</p></Panel>
        )}
      </PageShell>
    </DashboardLayout>
  );
}
