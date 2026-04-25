import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  ChevronDown,
  FileText,
  Map,
  MessageCircle,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { fadeUp, MetricCard, Panel, ProgressBar, stagger } from "@/components/ui/Premium";
import ThemeToggle from "@/components/Layout/ThemeToggle";

const features = [
  { icon: FileText, title: "AI Resume Analyzer", text: "ATS scoring, keyword gaps, rewrite suggestions, and role-fit insights." },
  { icon: Mic, title: "Mock Interview Engine", text: "AI interview rooms with scoring for relevance, confidence, technical depth, and clarity." },
  { icon: Target, title: "Skill Gap Detector", text: "Find missing skills from your resume and interview history, then prioritize what matters." },
  { icon: MessageCircle, title: "AI Career Coach", text: "A focused career assistant for interviews, projects, salary, and job-search strategy." },
  { icon: Map, title: "Personalized Roadmap", text: "Weekly learning plans with projects, milestones, and completion tracking." },
  { icon: Trophy, title: "Leaderboard", text: "Track progress, streaks, and performance against motivated candidates." },
];

const testimonials = [
  { name: "Priya S.", role: "SDE Intern", quote: "HireMind helped me turn vague prep into a daily system. The resume gaps were brutally useful." },
  { name: "Rahul M.", role: "Python Developer", quote: "The interview feedback felt like a senior engineer reviewing my answer, not a generic score." },
  { name: "Ananya K.", role: "Data Analyst", quote: "The roadmap made my weak areas obvious and gave me projects I could actually finish." },
];

const faqs = [
  "Can I use HireMind AI for technical and HR rounds?",
  "Does the resume analyzer check ATS keywords?",
  "Can I generate a custom roadmap for my role?",
  "Is there a free plan for students?",
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="pointer-events-none fixed inset-0 bg-[var(--app-ambient)]" />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border)] bg-[var(--bg-card)]/85 backdrop-blur-2xl">
        <div className="container-app flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-3 rounded-2xl outline-none transition hover:opacity-85 focus-visible:ring-4 focus-visible:ring-[var(--ring-primary)]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#06B6D4] text-white">
              <Brain size={21} />
            </span>
            <span className="font-display text-xl font-black">HireMind AI</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-bold text-[var(--text-secondary)] md:flex">
            <a href="#features" className="transition hover:text-[var(--text-primary)]">Features</a>
            <a href="#workflow" className="transition hover:text-[var(--text-primary)]">How it works</a>
            <a href="#pricing" className="transition hover:text-[var(--text-primary)]">Pricing</a>
            <a href="#faq" className="transition hover:text-[var(--text-primary)]">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/login" className="hidden btn-secondary sm:inline-flex">Login</Link>
            <Link to="/register" className="btn-primary">
              Start Free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative">
          <div className="container-app relative grid min-h-[calc(100vh-10px)] items-center gap-14 pb-20 pt-32 lg:grid-cols-12">
            <motion.div initial="hidden" animate="show" variants={stagger} className="lg:col-span-6">
              <motion.div variants={fadeUp} className="chip chip-cyan mb-6">
                <Sparkles size={14} /> AI career intelligence platform
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-balance font-display text-5xl font-black leading-[1.02] md:text-7xl">
                Land Your Dream Job with AI
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-7 max-w-2xl text-lg leading-8 text-[var(--text-secondary)] md:text-xl">
                HireMind AI turns resume analysis, mock interviews, skill gaps, coaching, and learning roadmaps into one premium career operating system.
              </motion.p>
              <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-4">
                <Link to="/register" className="btn-primary px-7">
                  Start Free <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn-secondary px-7">
                  <Play size={17} /> Watch Demo
                </Link>
              </motion.div>
              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-5 text-sm font-semibold text-[var(--text-secondary)]">
                <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-500 dark:text-emerald-300" /> Recruiter-grade feedback</span>
                <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-500 dark:text-cyan-300" /> ATS + interview scoring</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-6"
            >
              <Panel className="p-4 md:p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">Career Readiness Dashboard</p>
                    <p className="text-xs text-[var(--text-secondary)]">Live candidate intelligence</p>
                  </div>
                  <span className="chip chip-violet">87% ready</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <MetricCard icon={Mic} label="Interviews" value="24" tone="violet" detail="+18%" />
                  <MetricCard icon={FileText} label="ATS Score" value="91" tone="cyan" detail="Strong" />
                  <MetricCard icon={Target} label="Skill Fit" value="84" tone="emerald" detail="Rising" />
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
                  <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <p className="font-bold text-[var(--text-primary)]">Score trend</p>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">+12.4%</span>
                    </div>
                    <div className="flex h-44 items-end gap-3">
                      {[38, 48, 44, 62, 58, 76, 83, 91].map((h, i) => (
                        <motion.div
                          key={i}
                          className="flex-1 rounded-t-xl bg-gradient-to-t from-[#7C3AED] to-[#06B6D4]"
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ delay: 0.4 + i * 0.05 }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <p className="font-bold text-[var(--text-primary)]">Recommended actions</p>
                    {["Rewrite summary", "Practice decorators", "Ship API project"].map((item, i) => (
                      <div key={item} className="rounded-2xl bg-[var(--bg-card)] p-3">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span>{item}</span>
                          <span className="text-[var(--text-secondary)]">{72 + i * 8}%</span>
                        </div>
                        <ProgressBar value={72 + i * 8} />
                      </div>
                    ))}
                  </div>
                </div>
              </Panel>
            </motion.div>
          </div>
        </section>

        <section className="container-app border-y border-[var(--border)] py-10">
          <p className="mb-6 text-center text-sm font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">Trusted by ambitious candidates preparing for</p>
          <div className="grid grid-cols-2 gap-3 text-center text-sm font-black text-[var(--text-secondary)] md:grid-cols-6">
            {["Google", "Amazon", "Microsoft", "Meta", "TCS", "Infosys"].map((name) => (
              <div key={name} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-4">{name}</div>
            ))}
          </div>
        </section>

        <section id="features" className="container-app py-24">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <p className="eyebrow mb-3">Product suite</p>
            <h2 className="font-display text-4xl font-black md:text-6xl">Everything serious candidates need</h2>
            <p className="mt-5 text-lg leading-8 text-[var(--text-secondary)]">A complete AI workflow for getting from uncertain preparation to confident interviews.</p>
          </div>
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={stagger} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <motion.div key={title} variants={fadeUp}>
                <Panel hover className="h-full p-6">
                  <span className="icon-tile icon-violet mb-6"><Icon size={20} /></span>
                  <h3 className="text-xl font-black">{title}</h3>
                  <p className="mt-3 leading-7 text-[var(--text-secondary)]">{text}</p>
                </Panel>
              </motion.div>
            ))}
          </motion.div>
        </section>

        <section id="workflow" className="container-app py-20">
          <Panel className="p-6 md:p-10">
            <div className="grid gap-10 lg:grid-cols-4">
              {[
                ["01", "Analyze", "Upload your resume and target role."],
                ["02", "Practice", "Run realistic AI mock interviews."],
                ["03", "Diagnose", "Find weak skills and answer patterns."],
                ["04", "Improve", "Follow a weekly roadmap and track growth."],
              ].map(([step, title, text]) => (
                <div key={step}>
                  <div className="mb-5 text-5xl font-black text-[color:color-mix(in_srgb,var(--text-primary),transparent_84%)]">{step}</div>
                  <h3 className="text-xl font-black">{title}</h3>
                  <p className="mt-3 leading-7 text-[var(--text-secondary)]">{text}</p>
                </div>
              ))}
            </div>
          </Panel>
        </section>

        <section className="container-app py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-3">Testimonials</p>
              <h2 className="font-display text-4xl font-black">Candidates get clarity fast</h2>
            </div>
            <span className="chip chip-emerald">4.9 average user rating</span>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <Panel key={item.name} hover className="p-6">
                <p className="leading-7 text-[var(--text-secondary)]">"{item.quote}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface)] text-sm font-black text-[var(--text-primary)]">{item.name[0]}</div>
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">{item.name}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{item.role}</p>
                  </div>
                </div>
              </Panel>
            ))}
          </div>
        </section>

        <section id="pricing" className="container-app py-20">
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              ["Free", "$0", "Resume analysis and starter interview practice."],
              ["Pro", "$12", "Unlimited prep, roadmap, coach, and advanced analytics."],
              ["Teams", "Custom", "Cohorts, hiring programs, admin reporting, and exports."],
            ].map(([name, price, text], i) => (
              <Panel key={name} hover className={`p-7 ${i === 1 ? "border-violet-400/40" : ""}`}>
                <p className="text-lg font-black">{name}</p>
                <div className="mt-5 text-5xl font-black">{price}</div>
                <p className="mt-4 min-h-14 leading-7 text-[var(--text-secondary)]">{text}</p>
                <Link to="/register" className={i === 1 ? "btn-primary mt-7 w-full" : "btn-secondary mt-7 w-full"}>
                  Get started <ArrowRight size={16} />
                </Link>
              </Panel>
            ))}
          </div>
        </section>

        <section id="faq" className="container-app py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-8 text-center font-display text-4xl font-black">FAQ</h2>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <Panel key={faq} className="flex items-center justify-between p-5">
                  <span className="font-bold">{faq}</span>
                  <ChevronDown size={18} className="text-[var(--text-secondary)]" />
                </Panel>
              ))}
            </div>
          </div>
        </section>

        <section className="container-app pb-20 pt-10">
          <Panel className="p-8 text-center md:p-14">
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4]">
              <Zap size={28} />
            </div>
            <h2 className="font-display text-4xl font-black md:text-6xl">Prepare like the offer depends on it</h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">Start with your resume, practice your first interview, and get a focused plan in minutes.</p>
            <Link to="/register" className="btn-primary mt-8 px-8">
              Start Free <ArrowRight size={18} />
            </Link>
          </Panel>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-10 text-center text-sm text-[var(--text-secondary)]">
        HireMind AI 2026. Intelligent interview preparation and career readiness.
      </footer>
    </div>
  );
}
