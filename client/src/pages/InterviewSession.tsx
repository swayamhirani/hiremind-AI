import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { interviewAPI } from "@/api/client";
import { EmptyState, PageShell, Panel, ProgressBar, SectionTitle } from "@/components/ui/Premium";
import { Bot, Camera, ChevronRight, Clock, Loader2, Mic, MicOff, PhoneOff, Send, Sparkles, UserRound } from "lucide-react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

function Timer({ startTime }: { startTime: number }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startTime]);
  const m = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const s = (elapsed % 60).toString().padStart(2, "0");
  return <span className="font-mono font-black">{m}:{s}</span>;
}

export default function InterviewSession() {
  const { id } = useParams<{ id: string }>();
  const { state } = useLocation();
  const navigate = useNavigate();
  const session = state?.session;
  const questions: string[] = session?.questions || [];
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState("");
  const [scores, setScores] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [startTime] = useState(Date.now());
  const recognitionRef = useRef<any>(null);

  const latestScore = scores[scores.length - 1];
  const allAnswered = questions.length > 0 && scores.length === questions.length;
  const progress = questions.length ? ((scores.length + (scores.length <= currentQ ? 0 : 1)) / questions.length) * 100 : 0;

  const startVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast.error("Voice input not supported");
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = (e: any) => {
      const transcript = Array.from(e.results).map((r: any) => r[0].transcript).join("");
      setAnswer(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  }, []);

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const submitAnswer = async () => {
    if (!answer.trim()) return toast.error("Please provide an answer");
    setSubmitting(true);
    try {
      const res = await interviewAPI.submitAnswer({ interviewId: id, questionIndex: currentQ, question: questions[currentQ], answer });
      setScores((prev) => [...prev, res.data]);
      toast.success(`Score: ${res.data.overallScore?.toFixed(0)}/100`);
      setAnswer("");
      if (currentQ < questions.length - 1) setCurrentQ((q) => q + 1);
    } catch {
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const finishInterview = async () => {
    setCompleting(true);
    try {
      const res = await interviewAPI.complete(id!);
      navigate(`/interview/results/${id}`, { state: { result: res.data } });
    } catch {
      toast.error("Failed to complete interview");
    } finally {
      setCompleting(false);
    }
  };

  if (!session || !questions.length) {
    return (
      <DashboardLayout>
        <PageShell>
          <EmptyState icon={Bot} title="Session not found" description="Start a new interview to enter the AI interview room." />
        </PageShell>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageShell>
        <Panel className="p-5 md:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="eyebrow mb-2">AI interview room</p>
              <h1 className="font-display text-3xl font-black text-white md:text-4xl">{session.role}</h1>
              <p className="mt-2 capitalize text-[var(--text-secondary)]">{session.difficulty} difficulty, {questions.length} questions</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="chip chip-cyan"><Clock size={14} /> <Timer startTime={startTime} /></span>
              <span className="chip chip-violet">Question {currentQ + 1}/{questions.length}</span>
              <button onClick={finishInterview} disabled={completing || scores.length === 0} className="btn-secondary">
                <PhoneOff size={16} /> End Interview
              </button>
            </div>
          </div>
          <div className="mt-6"><ProgressBar value={progress} className="h-3" /></div>
        </Panel>

        <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr_.85fr]">
          <Panel className="p-5 md:p-6">
            <SectionTitle title="Candidate camera" description="Camera preview placeholder." />
            <div className="grid aspect-video place-items-center rounded-3xl border border-white/[0.08] bg-[radial-gradient(circle_at_50%_20%,rgba(124,58,237,.18),transparent_40%),rgba(255,255,255,.035)]">
              <div className="text-center">
                <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-white/[0.06] text-slate-300">
                  <Camera size={26} />
                </span>
                <p className="font-bold text-white">Camera off</p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">Practice mode</p>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4">
              <div className="mb-3 flex items-center gap-3">
                <span className="icon-tile icon-violet"><Bot size={18} /></span>
                <div>
                  <p className="font-bold text-white">AI Interviewer</p>
                  <p className="text-sm text-emerald-300">Online and listening</p>
                </div>
              </div>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">Answer naturally. The evaluator scores relevance, technical quality, confidence, and communication.</p>
            </div>
          </Panel>

          <div className="space-y-5">
            <AnimatePresence mode="wait">
              <motion.div key={currentQ} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
                <Panel className="p-6 md:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] font-black text-white">{currentQ + 1}</span>
                    <div>
                      <p className="text-sm font-bold text-cyan-300">Current question</p>
                      <p className="text-xs text-[var(--text-secondary)]">Think aloud and structure your answer.</p>
                    </div>
                  </div>
                  <h2 className="text-balance text-2xl font-black leading-9 text-white md:text-3xl">{questions[currentQ]}</h2>
                </Panel>
              </motion.div>
            </AnimatePresence>

            {!allAnswered && scores.length <= currentQ && (
              <Panel className="p-5 md:p-6">
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <SectionTitle title="Your answer" description="Use examples, tradeoffs, and concrete implementation details." />
                  <button onClick={isListening ? stopVoice : startVoice} className={`btn-secondary ${isListening ? "border-rose-400/30 bg-rose-500/10 text-rose-200" : ""}`}>
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />} {isListening ? "Stop voice" : "Voice input"}
                  </button>
                </div>
                <textarea rows={9} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer here..." className="input-field resize-none" />
                <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">{answer.length} characters</span>
                  <button onClick={submitAnswer} disabled={submitting || !answer.trim()} className="btn-primary">
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />} Submit Answer
                  </button>
                </div>
              </Panel>
            )}
          </div>

          <Panel className="p-5 md:p-6">
            <SectionTitle title="Live transcript" description="Your current answer feed." />
            <div className="min-h-[220px] rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 text-sm leading-7 text-slate-300">
              {answer || "Transcript will appear here when you type or use voice input."}
            </div>
            <div className="mt-5 space-y-3">
              {questions.map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-black ${i < scores.length ? "bg-emerald-400/15 text-emerald-200" : i === currentQ ? "bg-violet-400/20 text-violet-200" : "bg-white/[0.05] text-slate-500"}`}>{i + 1}</span>
                  <div className="flex-1"><ProgressBar value={i < scores.length ? 100 : i === currentQ ? 45 : 0} /></div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {latestScore && (
          <Panel className="p-5 md:p-6">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <SectionTitle title="AI feedback" description="Immediate evaluation of your last answer." />
              <div className="text-4xl font-black brand-gradient-text">{latestScore.overallScore?.toFixed(0)}/100</div>
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              {[["Relevance", "relevanceScore"], ["Confidence", "confidenceScore"], ["Technical", "technicalScore"], ["Communication", "communicationScore"]].map(([label, key]) => (
                <div key={key} className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-bold text-white">{label}</span>
                    <span className="text-slate-300">{latestScore[key]?.toFixed(0)}</span>
                  </div>
                  <ProgressBar value={latestScore[key]} />
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-violet-400/15 bg-violet-400/10 p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-black text-violet-200"><Sparkles size={15} /> Feedback</p>
                <p className="leading-7 text-slate-300">{latestScore.feedback}</p>
              </div>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/10 p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-black text-emerald-200"><UserRound size={15} /> Better answer</p>
                <p className="leading-7 text-slate-300">{latestScore.betterAnswer}</p>
              </div>
            </div>
          </Panel>
        )}

        {allAnswered && (
          <button onClick={finishInterview} disabled={completing} className="btn-primary w-full">
            {completing ? <Loader2 className="animate-spin" /> : <>View Final Results <ChevronRight size={18} /></>}
          </button>
        )}
      </PageShell>
    </DashboardLayout>
  );
}
