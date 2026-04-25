import { useLocation, Link } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";

import DashboardLayout from "@/components/Layout/DashboardLayout";
import { interviewAPI } from "@/api/client";

import {
  Trophy,
  RefreshCw,
  Download,
  ArrowRight,
  Target,
  Brain,
} from "lucide-react";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";

import toast from "react-hot-toast";

export default function InterviewResults() {
  const { state } =
    useLocation();

  const result =
    state?.result;

  const [downloading, setDownloading] =
    useState(false);

  if (!result) {
    return (
      <DashboardLayout>
        <div className="w-full px-4 md:px-8 py-10">
          <div className="glass rounded-3xl p-14 text-center">
            <h2 className="text-3xl font-black mb-3">
              No Results
              Found
            </h2>

            <p className="text-muted mb-6">
              Please complete an
              interview first.
            </p>

            <Link
              to="/interview/setup"
              className="btn-glow px-6 h-12 inline-flex items-center gap-2 rounded-2xl"
            >
              Start Interview
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const totalScore =
    result.totalScore ||
    0;

  const scoreColor =
    totalScore >= 80
      ? "#10b981"
      : totalScore >= 60
      ? "#6366f1"
      : totalScore >= 40
      ? "#f59e0b"
      : "#f43f5e";

  const scoreLabel =
    totalScore >= 80
      ? "Excellent"
      : totalScore >= 60
      ? "Good"
      : totalScore >= 40
      ? "Average"
      : "Needs Work";

  const downloadCSV =
    async () => {
      setDownloading(
        true
      );

      try {
        const res =
          await interviewAPI.exportCSV();

        const url =
          window.URL.createObjectURL(
            new Blob([
              res.data,
            ])
          );

        const a =
          document.createElement(
            "a"
          );

        a.href = url;
        a.download =
          "interview_results.csv";
        a.click();

        toast.success(
          "CSV downloaded"
        );
      } catch {
        toast.error(
          "Download failed"
        );
      } finally {
        setDownloading(
          false
        );
      }
    };

  const avg =
    result.questionScores?.reduce(
      (
        acc: any,
        q: any
      ) => ({
        relevance:
          acc.relevance +
          q.relevanceScore /
            result
              .questionScores
              .length,
        confidence:
          acc.confidence +
          q.confidenceScore /
            result
              .questionScores
              .length,
        technical:
          acc.technical +
          q.technicalScore /
            result
              .questionScores
              .length,
        communication:
          acc.communication +
          q.communicationScore /
            result
              .questionScores
              .length,
      }),
      {
        relevance: 0,
        confidence: 0,
        technical: 0,
        communication: 0,
      }
    );

  const radarData =
    avg
      ? [
          {
            subject:
              "Relevance",
            score:
              Math.round(
                avg.relevance
              ),
          },
          {
            subject:
              "Confidence",
            score:
              Math.round(
                avg.confidence
              ),
          },
          {
            subject:
              "Technical",
            score:
              Math.round(
                avg.technical
              ),
          },
          {
            subject:
              "Communication",
            score:
              Math.round(
                avg.communication
              ),
          },
        ]
      : [];

  const actions = [
    {
      title:
        "Detect Skill Gaps",
      to: "/skills",
      icon: Brain,
    },
    {
      title:
        "Generate Roadmap",
      to: "/roadmap",
      icon: Target,
    },
    {
      title:
        "Retry Interview",
      to: "/interview/setup",
      icon: RefreshCw,
    },
  ];

  return (
    <DashboardLayout>
      <div className="w-full px-4 md:px-8 py-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <h1 className="text-4xl md:text-5xl font-black">
              Interview{" "}
              <span className="gradient-text">
                Results
              </span>
            </h1>

            <p className="text-muted mt-2 text-base">
              Detailed AI
              performance report
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={
                downloadCSV
              }
              className="glass px-5 h-12 rounded-2xl flex items-center gap-2"
            >
              {downloading ? (
                "Downloading..."
              ) : (
                <>
                  <Download
                    size={
                      16
                    }
                  />
                  Export
                </>
              )}
            </button>

            <Link
              to="/interview/setup"
              className="btn-glow px-5 h-12 rounded-2xl flex items-center gap-2"
            >
              <RefreshCw
                size={16}
              />
              Retry
            </Link>
          </div>
        </div>

        {/* Score Card */}
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="glass rounded-3xl p-10 text-center"
        >
          <Trophy
            size={34}
            className="mx-auto mb-4 text-yellow-400"
          />

          <div
            className="text-7xl font-black mb-2"
            style={{
              color:
                scoreColor,
            }}
          >
            {totalScore.toFixed(
              1
            )}
          </div>

          <h2 className="text-2xl font-bold mb-2">
            {
              scoreLabel
            }
          </h2>

          <p className="text-muted">
            Out of 100 •{" "}
            {
              result
                .questionScores
                ?.length
            }{" "}
            Questions •{" "}
            {
              result.duration
            }{" "}
            min
          </p>
        </motion.div>

        {/* Radar */}
        {radarData.length >
          0 && (
          <div className="glass rounded-3xl p-8">
            <h2 className="text-2xl font-bold mb-6">
              Performance
              Breakdown
            </h2>

            <ResponsiveContainer
              width="100%"
              height={320}
            >
              <RadarChart
                data={
                  radarData
                }
              >
                <PolarGrid stroke="rgba(99,102,241,0.15)" />

                <PolarAngleAxis
                  dataKey="subject"
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 12,
                  }}
                />

                <Radar
                  dataKey="score"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={
                    0.25
                  }
                  strokeWidth={
                    2
                  }
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Question Breakdown */}
        <div className="space-y-5">
          <h2 className="text-2xl font-bold">
            Question
            Breakdown
          </h2>

          {result.questionScores?.map(
            (
              q: any,
              i: number
            ) => (
              <motion.div
                key={i}
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay:
                    i *
                    0.06,
                }}
                className="glass rounded-3xl p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-2xl gradient-bg text-white font-bold flex items-center justify-center shrink-0">
                      {i +
                        1}
                    </div>

                    <div>
                      <p className="font-semibold text-lg">
                        {
                          q.question
                        }
                      </p>
                    </div>
                  </div>

                  <div
                    className="text-3xl font-black"
                    style={{
                      color:
                        q.overallScore >=
                        70
                          ? "#10b981"
                          : "#f59e0b",
                    }}
                  >
                    {q.overallScore?.toFixed(
                      0
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    [
                      "Relevance",
                      q.relevanceScore,
                    ],
                    [
                      "Confidence",
                      q.confidenceScore,
                    ],
                    [
                      "Technical",
                      q.technicalScore,
                    ],
                    [
                      "Communication",
                      q.communicationScore,
                    ],
                  ].map(
                    (
                      item: any
                    ) => (
                      <div
                        key={
                          item[0]
                        }
                        className="rounded-2xl p-4 bg-white/5"
                      >
                        <p className="text-sm text-muted mb-2">
                          {
                            item[0]
                          }
                        </p>

                        <p className="text-xl font-bold">
                          {item[1]?.toFixed(
                            0
                          )}
                        </p>
                      </div>
                    )
                  )}
                </div>

                <div className="rounded-2xl p-4 bg-indigo-500/5 border border-indigo-500/10">
                  <p className="text-sm font-semibold text-indigo-400 mb-2">
                    Feedback
                  </p>

                  <p className="leading-7">
                    {
                      q.feedback
                    }
                  </p>
                </div>
              </motion.div>
            )
          )}
        </div>

        {/* Actions */}
        <div className="glass rounded-3xl p-8">
          <h2 className="text-2xl font-bold mb-6">
            Next Steps
          </h2>

          <div className="grid md:grid-cols-3 gap-5">
            {actions.map(
              (
                item
              ) => {
                const Icon =
                  item.icon;

                return (
                  <Link
                    key={
                      item.to
                    }
                    to={
                      item.to
                    }
                    className="card-ui rounded-3xl p-6 hover:scale-[1.03] transition-all"
                  >
                    <div className="icon-wrap mb-4">
                      <Icon
                        size={
                          18
                        }
                      />
                    </div>

                    <h3 className="font-bold mb-2">
                      {
                        item.title
                      }
                    </h3>

                    <span className="text-indigo-400 text-sm inline-flex items-center gap-1">
                      Continue{" "}
                      <ArrowRight
                        size={
                          14
                        }
                      />
                    </span>
                  </Link>
                );
              }
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}