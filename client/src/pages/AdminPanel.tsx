import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '@/api/client'
import DashboardLayout from '@/components/Layout/DashboardLayout'
import { Users, BarChart2, Shield, FileDown, Search, Trash2, ChevronRight, Loader2, Database } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = ['Stats', 'Users', 'Questions', 'Audit Logs']

export default function AdminPanel() {
  const [tab, setTab] = useState('Stats')
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    if (tab === 'Stats') adminAPI.stats().then(r => setStats(r.data)).catch(() => {})
    if (tab === 'Users') {
      setLoading(true)
      adminAPI.users(1, 20, search || undefined).then(r => setUsers(r.data.users)).catch(() => {}).finally(() => setLoading(false))
    }
    if (tab === 'Questions') {
      setLoading(true)
      adminAPI.questions().then(r => setQuestions(r.data.questions)).catch(() => {}).finally(() => setLoading(false))
    }
    if (tab === 'Audit Logs') {
      setLoading(true)
      adminAPI.auditLogs().then(r => setLogs(r.data.logs)).catch(() => {}).finally(() => setLoading(false))
    }
  }, [tab, search])

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user and all their data?')) return
    try {
      await adminAPI.deleteUser(id)
      setUsers(u => u.filter(x => x.id !== id))
      toast.success('User deleted')
    } catch { toast.error('Delete failed') }
  }

  const exportUsers = async () => {
    try {
      const response = await adminAPI.exportUsers()
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }))
      const a = document.createElement('a'); a.href = url; a.download = 'users_export.csv'; a.click()
      toast.success('Users exported')
    } catch { toast.error('Export failed') }
  }

  const seedQuestions = async () => {
    setSeeding(true)
    try {
      await adminAPI.seedQuestions()
      toast.success('Question bank seeded with company packs!')
    } catch { toast.error('Seeding failed') }
    finally { setSeeding(false) }
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Admin <span className="gradient-text">Panel</span></h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Manage users, content, and analytics</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${tab === t ? 'gradient-bg text-white border-transparent' : 'border-transparent hover:border-indigo-500/30'}`}
              style={{ color: tab !== t ? 'var(--text-secondary)' : undefined }}>
              {t}
            </button>
          ))}
        </div>

        {/* Stats */}
        {tab === 'Stats' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats ? [
              { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#6366f1' },
              { label: 'Interviews', value: stats.totalInterviews, icon: BarChart2, color: '#10b981' },
              { label: 'Resumes', value: stats.totalResumes, icon: FileDown, color: '#06b6d4' },
              { label: 'Active Today', value: stats.activeToday, icon: Shield, color: '#f59e0b' },
            ].map(s => {
              const Icon = s.icon
              return (
                <div key={s.label} className="glass p-5">
                  <div className="w-10 h-10 rounded-xl mb-3 flex items-center justify-center" style={{ background: `${s.color}20` }}>
                    <Icon size={18} style={{ color: s.color }} />
                  </div>
                  <div className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
                </div>
              )
            }) : Array(4).fill(0).map((_, i) => <div key={i} className="glass p-5"><div className="skeleton h-20 rounded" /></div>)}

            <div className="col-span-full glass p-4 flex items-center justify-between">
              <div className="text-sm font-medium">Company Interview Packs</div>
              <button onClick={seedQuestions} disabled={seeding}
                className="btn-glow px-4 py-2 text-sm flex items-center gap-2">
                {seeding ? <Loader2 size={14} className="animate-spin" /> : <Database size={14} />}
                Seed Question Bank
              </button>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'Users' && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search by name or email..." className="input-field pl-9" />
              </div>
              <button onClick={exportUsers} className="btn-glow px-4 py-2 text-sm flex items-center gap-2">
                <FileDown size={14} /> Export CSV
              </button>
            </div>
            <div className="glass overflow-hidden">
              {loading ? (
                <div className="p-4 space-y-3">{Array(8).fill(0).map((_, i) => <div key={i} className="skeleton h-12 rounded" />)}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead style={{ borderBottom: '1px solid var(--border)' }}>
                    <tr className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {['Name', 'Email', 'Role', 'Interviews', 'Avg Score', 'Actions'].map(h => (
                        <th key={h} className="p-3 text-left font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id} style={{ borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none' }}
                        className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-medium">{u.name}</td>
                        <td className="p-3" style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                        <td className="p-3"><span className={`tag ${u.role === 'admin' ? 'tag-purple' : 'tag-cyan'}`}>{u.role}</span></td>
                        <td className="p-3">{u.totalInterviews}</td>
                        <td className="p-3 font-bold" style={{ color: '#10b981' }}>{u.avgScore?.toFixed(1)}%</td>
                        <td className="p-3">
                          <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded-lg hover:bg-red-500/20"
                            style={{ color: '#f43f5e' }}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Questions */}
        {tab === 'Questions' && (
          <div className="glass overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">{Array(8).fill(0).map((_, i) => <div key={i} className="skeleton h-12 rounded" />)}</div>
            ) : (
              <div>
                {questions.map((q, i) => (
                  <div key={q.id} className="p-4 flex items-start gap-3"
                    style={{ borderBottom: i < questions.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{q.question}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="tag tag-purple text-xs">{q.role}</span>
                        <span className={`tag text-xs ${q.difficulty === 'hard' ? 'tag-rose' : q.difficulty === 'medium' ? 'tag-amber' : 'tag-emerald'}`}>{q.difficulty}</span>
                        {q.company && <span className="tag tag-cyan text-xs">{q.company}</span>}
                      </div>
                    </div>
                    <button onClick={async () => { await adminAPI.deleteQuestion(q.id); setQuestions(qs => qs.filter(x => x.id !== q.id)); toast.success('Question deleted') }}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 flex-shrink-0" style={{ color: '#f43f5e' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {questions.length === 0 && (
                  <div className="p-12 text-center">
                    <p style={{ color: 'var(--text-secondary)' }}>No questions. Click "Seed Question Bank" in Stats tab.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Audit Logs */}
        {tab === 'Audit Logs' && (
          <div className="glass overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">{Array(10).fill(0).map((_, i) => <div key={i} className="skeleton h-10 rounded" />)}</div>
            ) : (
              <div>
                {logs.map((l, i) => (
                  <div key={l.id} className="p-3 flex items-center gap-3"
                    style={{ borderBottom: i < logs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <span className="tag tag-purple text-xs w-36 text-center">{l.action}</span>
                    <span className="text-xs flex-1" style={{ color: 'var(--text-secondary)' }}>{JSON.stringify(l.details)}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{l.createdAt?.slice(0, 19).replace('T', ' ')}</span>
                  </div>
                ))}
                {logs.length === 0 && (
                  <div className="p-12 text-center" style={{ color: 'var(--text-secondary)' }}>No audit logs yet.</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
