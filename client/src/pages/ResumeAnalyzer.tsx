import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { resumeAPI } from "@/api/client";
import { PageHeader, PageShell, Panel, ScoreRing, SectionTitle } from "@/components/ui/Premium";
import { AlertTriangle, Brain, CheckCircle2, Download, FileText, Loader2, ScanLine, Sparkles, Upload, X, Zap } from "lucide-react";

const ROLES = ["Python Developer", "React Developer", "Data Scientist", "Full Stack Developer", "DevOps Engineer", "UI/UX Designer"];

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) {
      setFile(accepted[0]);
      setResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
  });

  const analyze = async () => {
    if (!file) return toast.error("Upload resume first");
    setLoading(true);
    try {
      const { data } = await resumeAPI.upload(file, role || undefined);
      setResult(data);
      toast.success("Resume analyzed");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    if (!result?.id) return;
    setDownloading(true);
    try {
      const res = await resumeAPI.exportPDF(result.id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "hiremind_resume_report.pdf";
      a.click();
      toast.success("Report downloaded");
    } catch {
      toast.error("Download failed");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Resume intelligence"
          title={<>AI Resume <span className="brand-gradient-text">Analyzer</span></>}
          description="Upload a PDF or DOCX resume to get ATS scoring, role-fit gaps, strengths, improvements, and a recruiter-style rewrite direction."
          action={<button onClick={analyze} disabled={!file || loading} className="btn-primary">{loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />} Analyze Resume</button>}
        />

        <div className="grid gap-5 xl:grid-cols-[.95fr_1.05fr]">
          <Panel className="p-5 md:p-6">
            <SectionTitle title="Upload resume" description="Drag a file or browse from your device." />
            <div
              {...getRootProps()}
              className={`group flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed p-8 text-center transition ${
                isDragActive ? "border-cyan-300 bg-cyan-300/10" : "border-white/[0.14] bg-white/[0.035] hover:bg-white/[0.055]"
              }`}
            >
              <input {...getInputProps()} />
              <div className="mb-6 grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] shadow-xl shadow-violet-950/30">
                <Upload size={34} className="text-white" />
              </div>
              {file ? (
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-3">
                    <FileText size={18} className="text-cyan-300" />
                    <span className="max-w-[280px] truncate font-bold text-white">{file.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setResult(null);
                      }}
                      className="icon-wrap h-8 w-8"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{(file.size / 1024).toFixed(1)} KB ready for analysis</p>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-black text-white">Drop your resume here</h3>
                  <p className="mt-2 max-w-md leading-7 text-[var(--text-secondary)]">PDF or DOCX, max 10MB. Use a role target for sharper keyword scoring.</p>
                </>
              )}
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto]">
              <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field h-12">
                <option value="">Select target role</option>
                {ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <button onClick={analyze} disabled={!file || loading} className="btn-secondary md:min-w-44">
                {loading ? <Loader2 size={17} className="animate-spin" /> : <ScanLine size={17} />} Run scan
              </button>
            </div>
          </Panel>

          <Panel className="p-5 md:p-6">
            <SectionTitle title="Resume preview" description="A focused preview of the file and expected recruiter signal." />
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5">
              <div className="mb-5 flex items-center gap-3">
                <span className="icon-tile icon-cyan"><FileText size={18} /></span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-white">{file?.name || "No resume uploaded"}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{role || "Choose a target role for better scoring"}</p>
                </div>
              </div>
              <div className="space-y-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className={`h-3 rounded-full bg-white/[0.07] ${i % 3 === 0 ? "w-11/12" : i % 3 === 1 ? "w-8/12" : "w-full"}`} />
                ))}
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {["ATS", "Keywords", "Impact"].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4 text-center">
                    <p className="text-xs text-[var(--text-secondary)]">{item}</p>
                    <p className="mt-1 text-xl font-black text-white">{result ? "Ready" : "--"}</p>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <Panel className="p-5 md:p-7">
                <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <SectionTitle title="ATS report" description="Generated from resume content, role fit, grammar, and extracted skills." />
                  <button onClick={downloadPDF} disabled={downloading} className="btn-secondary">
                    {downloading ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />} Export PDF
                  </button>
                </div>
                <div className="grid gap-8 md:grid-cols-3">
                  <ScoreRing value={result.atsScore} label="ATS Score" tone="#7C3AED" />
                  <ScoreRing value={result.roleScore} label="Role Fit" tone="#10B981" />
                  <ScoreRing value={result.grammarScore} label="Grammar" tone="#06B6D4" />
                </div>
              </Panel>

              <div className="grid gap-5 xl:grid-cols-2">
                <InsightCard icon={AlertTriangle} title="Keyword gaps" tone="rose" items={result.missingSkills} />
                <InsightCard icon={CheckCircle2} title="Strengths" tone="emerald" items={result.strengths} />
                <InsightCard icon={Brain} title="Detected skills" tone="cyan" items={result.extractedSkills} wide />
                <Panel className="p-5 md:p-6 xl:col-span-2">
                  <SectionTitle title="Suggested rewrite" description="Concrete improvements to raise recruiter confidence." />
                  <div className="grid gap-4 md:grid-cols-2">
                    {result.improvements?.map((tip: string, i: number) => (
                      <div key={i} className="rounded-2xl border border-violet-400/15 bg-violet-400/10 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-black text-violet-200"><Sparkles size={15} /> Improvement {i + 1}</div>
                        <p className="text-sm leading-6 text-slate-300">{tip}</p>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </PageShell>
    </DashboardLayout>
  );
}

function InsightCard({ icon: Icon, title, tone, items = [], wide = false }: any) {
  return (
    <Panel className={`p-5 md:p-6 ${wide ? "xl:col-span-2" : ""}`}>
      <SectionTitle title={title} />
      <div className="flex flex-wrap gap-2">
        {items?.length ? items.map((item: string) => <span key={item} className={`chip chip-${tone}`}>{<Icon size={13} />} {item}</span>) : <p className="text-sm text-[var(--text-secondary)]">No items detected yet.</p>}
      </div>
    </Panel>
  );
}
