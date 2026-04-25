import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { coachAPI } from "@/api/client";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader, PageShell, Panel } from "@/components/ui/Premium";
import { Bot, Brain, BriefcaseBusiness, Clock3, Loader2, MessageCircle, Plus, Send, Sparkles, User } from "lucide-react";

const ROLES = ["Python Developer", "React Developer", "Data Scientist", "Full Stack Developer", "DevOps Engineer"];
const STARTERS = [
  "Review my interview answer structure",
  "What projects should I build for my resume?",
  "How should I negotiate salary?",
  "Create a 7-day prep plan for me",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function CareerCoach() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0] || "there"}. I am your AI Career Coach. Ask me about interviews, resumes, salary, career paths, or skills.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [targetRole, setTargetRole] = useState(ROLES[0]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (starter?: string) => {
    const text = starter || input.trim();
    if (!text || loading) return;
    const userMsg = { role: "user", content: text } as Message;
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const history = messages.slice(-6).map((m) => ({
        user: m.role === "user" ? m.content : "",
        assistant: m.role === "assistant" ? m.content : "",
      }));
      const { data } = await coachAPI.chat(text, history, targetRole);
      setMessages((prev) => [...prev, { role: "assistant", content: data.response }]);
    } catch {
      toast.error("Coach unavailable right now");
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I am temporarily unavailable. Please try again shortly." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageShell className="h-[calc(100vh-128px)] min-h-[760px]">
        <PageHeader
          eyebrow="AI career coach"
          title={<>Career Coach <span className="brand-gradient-text">Workspace</span></>}
          description="A focused chat workspace for interview strategy, resume positioning, projects, salary, and career decisions."
        />

        <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[320px_1fr]">
          <Panel className="flex min-h-0 flex-col p-4">
            <button className="btn-primary mb-4 w-full"><Plus size={17} /> New coaching thread</button>
            <div className="mb-4">
              <label className="mb-2 block text-sm font-bold text-slate-300">Target role</label>
              <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-field h-12">
                {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
            </div>
            <div className="mb-4 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4">
              <p className="mb-3 flex items-center gap-2 text-sm font-black text-white"><BriefcaseBusiness size={15} /> Suggested prompts</p>
              <div className="space-y-2">
                {STARTERS.map((item) => (
                  <button key={item} onClick={() => send(item)} className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3 text-left text-sm text-slate-300 transition hover:bg-white/[0.06]">
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <p className="mb-3 px-1 text-xs font-black uppercase tracking-[0.14em] text-slate-500">History</p>
              <div className="space-y-2">
                {["Interview plan", "Resume rewrite", "Project ideas"].map((item, i) => (
                  <button key={item} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left text-sm text-slate-300 hover:bg-white/[0.05]">
                    <Clock3 size={15} className="text-slate-500" />
                    <span>{item}</span>
                    {i === 0 && <span className="ml-auto chip chip-cyan">Active</span>}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <Panel className="flex min-h-0 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4]"><Brain size={22} /></span>
                <div>
                  <h2 className="text-lg font-black text-white">HireMind Coach</h2>
                  <p className="text-sm text-emerald-300">Online, role-aware, context-ready</p>
                </div>
              </div>
              <span className="chip chip-violet"><Sparkles size={13} /> {targetRole}</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6">
              <div className="mx-auto max-w-4xl space-y-5">
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && <Avatar icon={Bot} />}
                    <div className={`max-w-[86%] rounded-3xl px-5 py-4 text-sm leading-7 ${msg.role === "user" ? "bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white" : "border border-white/[0.08] bg-white/[0.045] text-slate-200"}`}>
                      {msg.role === "assistant" ? <ReactMarkdown>{msg.content}</ReactMarkdown> : msg.content}
                    </div>
                    {msg.role === "user" && <Avatar icon={User} subtle />}
                  </motion.div>
                ))}
                <AnimatePresence>
                  {loading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-3">
                      <Avatar icon={Brain} />
                      <div className="flex items-center gap-2 rounded-3xl border border-white/[0.08] bg-white/[0.045] px-5 py-4">
                        {[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-cyan-300" style={{ animationDelay: `${d * 0.13}s` }} />)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>
            </div>

            <div className="border-t border-white/[0.08] p-4 md:p-5">
              <div className="mx-auto flex max-w-4xl items-end gap-3">
                <textarea
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Ask your career coach..."
                  className="input-field min-h-[54px] flex-1 resize-none"
                />
                <button onClick={() => send()} disabled={!input.trim() || loading} className="btn-primary h-[54px] w-[54px] px-0">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </div>
          </Panel>
        </div>
      </PageShell>
    </DashboardLayout>
  );
}

function Avatar({ icon: Icon, subtle = false }: { icon: any; subtle?: boolean }) {
  return (
    <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${subtle ? "bg-white/[0.06] text-cyan-200" : "bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white"}`}>
      <Icon size={17} />
    </div>
  );
}
