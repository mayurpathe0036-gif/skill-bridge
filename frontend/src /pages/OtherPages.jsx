import { useEffect, useState } from 'react'
import axios from 'axios'
import { API } from '../context/AuthContext'
import { BookOpen, ExternalLink, CheckCircle, Circle, TrendingUp, Award } from 'lucide-react'

export function CoursesPage({ setActivePage }) {
  const [roadmap, setRoadmap] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/dashboard`).then(r => {
      if (r.data.latest_analysis_id) {
        axios.get(`${API}/analysis/${r.data.latest_analysis_id}`).then(res => {
          setRoadmap(res.data.report_json?.roadmap || [])
        }).finally(() => setLoading(false))
      } else setLoading(false)
    })
  }, [])

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spin" style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%' }} /></div>

  const allCourses = roadmap.flatMap(m => (m.courses || []).map(c => ({ ...c, month: m.month, skill: m.title })))

  if (allCourses.length === 0) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <h2 style={{ marginBottom: 12 }}>No courses yet</h2>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Complete an analysis to get personalized course recommendations</p>
      <button className="btn btn-primary" onClick={() => setActivePage('upload')}>Upload Resume</button>
    </div>
  )

  const providers = ['All', ...new Set(allCourses.map(c => c.provider))]
  const [filter, setFilter] = useState('All')
  const filtered = filter === 'All' ? allCourses : allCourses.filter(c => c.provider === filter)

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Course Recommendations</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>{allCourses.length} personalized courses for your roadmap</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {providers.map(p => (
          <button key={p} onClick={() => setFilter(p)}
            style={{ padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', background: filter === p ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--surface2)', color: filter === p ? 'white' : 'var(--muted)' }}>
            {p}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((c, i) => (
          <a key={i} href={c.url} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 20px', transition: 'border-color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: '#0f172a', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen size={20} color="var(--accent)" />
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 600 }}>{c.name}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{c.provider} • {c.duration} • ⭐ {c.rating} • Month {c.month}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <span className={`badge ${c.cost === 'Free' ? 'badge-green' : 'badge-yellow'}`}>{c.cost}</span>
              <ExternalLink size={16} color="var(--accent)" />
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export function ProgressPage({ setActivePage }) {
  const [roadmapItems, setRoadmapItems] = useState([])
  const [progress, setProgress] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/dashboard`).then(r => {
      if (r.data.latest_analysis_id) {
        axios.get(`${API}/roadmap/${r.data.latest_analysis_id}`).then(res => {
          setRoadmapItems(res.data)
          const prog = {}
          res.data.forEach(item => { prog[item.roadmap_id] = item.completed })
          setProgress(prog)
        }).finally(() => setLoading(false))
      } else setLoading(false)
    })
  }, [])

  const toggle = async (id) => {
    const newVal = !progress[id]
    setProgress(p => ({ ...p, [id]: newVal ? 1 : 0 }))
    await axios.post(`${API}/progress/update`, { roadmap_id: id, completed: newVal })
  }

  const completed = Object.values(progress).filter(v => v).length
  const total = roadmapItems.length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spin" style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%' }} /></div>

  if (roadmapItems.length === 0) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <h2 style={{ marginBottom: 12 }}>No progress to track yet</h2>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Complete an analysis first</p>
      <button className="btn btn-primary" onClick={() => setActivePage('upload')}>Upload Resume</button>
    </div>
  )

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Progress Tracker</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Track your learning journey</p>

      {/* Progress bar */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 16 }}>Overall Progress</span>
          <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: 18 }}>{pct}%</span>
        </div>
        <div style={{ height: 10, background: 'var(--surface2)', borderRadius: 5, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 5, transition: 'width 0.5s' }} />
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--green)' }}>✅ {completed} completed</span>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>⏳ {total - completed} remaining</span>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>📚 {total} total</span>
        </div>
      </div>

      {/* Skills list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {roadmapItems.map((item, i) => {
          const done = progress[item.roadmap_id]
          return (
            <div key={i} onClick={() => toggle(item.roadmap_id)}
              style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: done ? '#0d2818' : 'var(--surface)', border: `1px solid ${done ? '#10b98133' : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s' }}>
              {done ? <CheckCircle size={22} color="var(--green)" /> : <Circle size={22} color="var(--muted)" />}
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 15, fontWeight: 600, color: done ? 'var(--green)' : 'var(--text)', textDecoration: done ? 'line-through' : 'none' }}>{item.skill_name}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>{item.priority} Priority • {item.duration}</p>
              </div>
              {done && <span className="badge badge-green"><Award size={11} /> Done</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
