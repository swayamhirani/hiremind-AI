import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { analyticsAPI } from "@/api/client";
import { EmptyState, PageHeader, PageShell, Panel } from "@/components/ui/Premium";
import { Award, Flame, Medal, Search, Star, Trophy } from "lucide-react";

export default function Leaderboard() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    analyticsAPI.leaderboard().then((res) => setData(res.data?.leaderboard || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => data.filter((u) => u.name?.toLowerCase().includes(query.toLowerCase())), [data, query]);
  const podium = data.length >= 3 ? [data[1], data[0], data[2]] : data.slice(0, 3);

  return (
    <DashboardLayout>
      <PageShell>
        <PageHeader
          eyebrow="Community benchmark"
          title={<>Global <span className="brand-gradient-text">Leaderboard</span></>}
          description="A premium ranked view of candidate performance, interview consistency, streaks, and badges."
        />

        {!loading && podium.length > 0 && (
          <div className="grid items-end gap-5 md:grid-cols-3">
            {podium.map((user, i) => {
              const winner = user.rank === 1;
              return (
                <motion.div key={user.rank} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <Panel hover className={`p-6 text-center ${winner ? "border-amber-300/35 md:scale-[1.04]" : ""}`}>
                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-white/[0.06]">
                      {winner ? <Trophy className="text-amber-300" /> : <Medal className="text-cyan-200" />}
                    </div>
                    <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-xl font-black">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="truncate text-lg font-black text-white">{user.name}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{user.totalInterviews} interviews</p>
                    <p className="mt-5 text-4xl font-black brand-gradient-text">{user.avgScore?.toFixed(1)}</p>
                    <span className={`chip mt-4 ${winner ? "chip-amber" : "chip-cyan"}`}>{winner ? "Champion" : `Rank #${user.rank}`}</span>
                  </Panel>
                </motion.div>
              );
            })}
          </div>
        )}

        <Panel className="overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-white/[0.08] p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <span className="icon-tile icon-amber"><Trophy size={18} /></span>
              <div>
                <h2 className="text-xl font-black text-white">Ranked table</h2>
                <p className="text-sm text-[var(--text-secondary)]">Sortable-ready structure for scores, streaks, and badges.</p>
              </div>
            </div>
            <div className="relative md:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidate" className="input-field h-11 pl-11" />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={Star} title="No rankings yet" description="Complete interviews to start populating the leaderboard." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-white/[0.025] text-xs uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Rank</th>
                    <th className="px-5 py-4">Candidate</th>
                    <th className="px-5 py-4">Score</th>
                    <th className="px-5 py-4">Streak</th>
                    <th className="px-5 py-4">Interviews</th>
                    <th className="px-5 py-4">Badges</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user, i) => (
                    <motion.tr key={user.rank} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.025 }} className="border-t border-white/[0.08] hover:bg-white/[0.035]">
                      <td className="px-5 py-4 text-lg font-black text-white">#{user.rank}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] font-black text-white">{user.name?.charAt(0).toUpperCase()}</div>
                          <span className="font-bold text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-2xl font-black text-cyan-200">{user.avgScore?.toFixed(1)}</td>
                      <td className="px-5 py-4"><span className="chip chip-amber"><Flame size={13} /> {user.streak || 0}</span></td>
                      <td className="px-5 py-4 text-slate-300">{user.totalInterviews}</td>
                      <td className="px-5 py-4"><span className="chip chip-violet"><Award size={13} /> Top performer</span></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </PageShell>
    </DashboardLayout>
  );
}
