import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import DashboardLayout from "@/components/Layout/DashboardLayout";
import { interviewAPI } from "@/api/client";

import {
  Mic,
  Loader2,
  ChevronRight,
  Building2,
  Clock3,
} from "lucide-react";

import toast from "react-hot-toast";

const ROLES = [
  "Python Developer",
  "React Developer",
  "Data Scientist",
  "Full Stack Developer",
  "DevOps Engineer",
  "Node.js Developer",
];

const DIFFICULTIES = [
  {
    value: "easy",
    label: "Easy",
    color: "#10b981",
    desc: "Fundamentals & basics",
  },
  {
    value: "medium",
    label: "Medium",
    color: "#6366f1",
    desc: "Real interview level",
  },
  {
    value: "hard",
    label: "Hard",
    color: "#f43f5e",
    desc: "FAANG level",
  },
];

const COMPANIES = [
  { value: "", label: "General" },
  { value: "Google", label: "Google" },
  { value: "Amazon", label: "Amazon" },
  { value: "TCS", label: "TCS" },
  { value: "Infosys", label: "Infosys" },
];

const COUNTS = [3, 5, 7, 10];

export default function InterviewSetup() {
  const navigate = useNavigate();

  const [form, setForm] =
    useState({
      role: ROLES[0],
      difficulty: "medium",
      questionCount: 5,
      company: "",
    });

  const [loading, setLoading] =
    useState(false);

  const updateField = (
    key: string,
    value: any
  ) =>
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  const startInterview =
    async () => {
      setLoading(true);

      try {
        const { data } =
          await interviewAPI.create(
            form
          );

        toast.success(
          "Interview session created!"
        );

        navigate(
          `/interview/session/${data.id}`,
          {
            state: {
              session: data,
            },
          }
        );
      } catch (err: any) {
        toast.error(
          err?.response?.data
            ?.detail ||
            "Failed to create session"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <DashboardLayout>
      <div className="w-full px-4 md:px-8 py-6 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl md:text-5xl font-black leading-tight">
            Mock{" "}
            <span className="gradient-text">
              Interview
            </span>{" "}
            Setup
          </h1>

          <p className="text-muted text-base md:text-lg mt-2">
            Configure your AI mock
            interview session
          </p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-3xl p-6 md:p-8 space-y-8">
          {/* Roles */}
          <section>
            <h2 className="text-xl font-bold mb-4">
              Target Role
            </h2>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {ROLES.map((role) => {
                const active =
                  form.role === role;

                return (
                  <button
                    key={role}
                    onClick={() =>
                      updateField(
                        "role",
                        role
                      )
                    }
                    className="rounded-2xl px-5 py-4 text-left border transition-all hover:scale-[1.02]"
                    style={{
                      borderColor:
                        active
                          ? "#6366f1"
                          : "var(--border)",
                      background:
                        active
                          ? "rgba(99,102,241,0.12)"
                          : "rgba(255,255,255,0.02)",
                    }}
                  >
                    <span
                      className={`font-semibold ${
                        active
                          ? "text-indigo-300"
                          : "text-white"
                      }`}
                    >
                      {role}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Difficulty */}
          <section>
            <h2 className="text-xl font-bold mb-4">
              Difficulty
            </h2>

            <div className="grid md:grid-cols-3 gap-4">
              {DIFFICULTIES.map(
                (item) => {
                  const active =
                    form.difficulty ===
                    item.value;

                  return (
                    <button
                      key={
                        item.value
                      }
                      onClick={() =>
                        updateField(
                          "difficulty",
                          item.value
                        )
                      }
                      className="rounded-2xl border p-5 text-center transition-all hover:scale-[1.02]"
                      style={{
                        borderColor:
                          active
                            ? item.color
                            : "var(--border)",
                        background:
                          active
                            ? `${item.color}15`
                            : "rgba(255,255,255,0.02)",
                      }}
                    >
                      <div
                        className="text-lg font-bold"
                        style={{
                          color:
                            active
                              ? item.color
                              : "white",
                        }}
                      >
                        {
                          item.label
                        }
                      </div>

                      <p className="text-sm text-muted mt-1">
                        {
                          item.desc
                        }
                      </p>
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* Company */}
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Building2
                size={18}
                className="text-indigo-400"
              />
              Company Pack
            </h2>

            <div className="flex flex-wrap gap-3">
              {COMPANIES.map(
                (item) => {
                  const active =
                    form.company ===
                    item.value;

                  return (
                    <button
                      key={
                        item.label
                      }
                      onClick={() =>
                        updateField(
                          "company",
                          item.value
                        )
                      }
                      className="px-5 py-2.5 rounded-xl border font-medium transition-all"
                      style={{
                        borderColor:
                          active
                            ? "#6366f1"
                            : "var(--border)",
                        background:
                          active
                            ? "rgba(99,102,241,0.12)"
                            : "rgba(255,255,255,0.02)",
                        color:
                          active
                            ? "#c7d2fe"
                            : "var(--text-secondary)",
                      }}
                    >
                      {
                        item.label
                      }
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* Question Count */}
          <section>
            <h2 className="text-xl font-bold mb-4">
              Number of Questions
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {COUNTS.map(
                (count) => {
                  const active =
                    form.questionCount ===
                    count;

                  return (
                    <button
                      key={
                        count
                      }
                      onClick={() =>
                        updateField(
                          "questionCount",
                          count
                        )
                      }
                      className="rounded-2xl py-4 border font-bold text-lg transition-all"
                      style={{
                        borderColor:
                          active
                            ? "#6366f1"
                            : "var(--border)",
                        background:
                          active
                            ? "rgba(99,102,241,0.15)"
                            : "rgba(255,255,255,0.02)",
                        color:
                          active
                            ? "#c7d2fe"
                            : "var(--text-secondary)",
                      }}
                    >
                      {
                        count
                      }
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* Summary */}
          <section
            className="rounded-2xl border p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            style={{
              borderColor:
                "var(--border)",
              background:
                "rgba(255,255,255,0.02)",
            }}
          >
            <div className="text-base leading-relaxed">
              <span className="font-bold text-white">
                {
                  form.questionCount
                }
              </span>{" "}
              Questions •{" "}
              <span className="font-bold text-white">
                {form.role}
              </span>{" "}
              •{" "}
              <span className="capitalize font-bold text-white">
                {
                  form.difficulty
                }
              </span>

              {form.company && (
                <>
                  {" "}
                  •{" "}
                  <span className="text-indigo-400 font-semibold">
                    {
                      form.company
                    }
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-muted font-medium">
              <Clock3 size={16} />
              ~
              {form.questionCount *
                2}{" "}
              min
            </div>
          </section>

          {/* Button */}
          <motion.button
            whileTap={{
              scale: 0.98,
            }}
            onClick={
              startInterview
            }
            disabled={loading}
            className="btn-primary w-full h-14 rounded-2xl text-lg flex items-center justify-center gap-3 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Generating Questions...
              </>
            ) : (
              <>
                <Mic size={20} />
                Start Interview
                <ChevronRight
                  size={18}
                />
              </>
            )}
          </motion.button>
        </div>
      </div>
    </DashboardLayout>
  );
}