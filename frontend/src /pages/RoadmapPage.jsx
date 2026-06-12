import { useEffect, useState } from 'react'
import axios from 'axios'
import { API } from '../context/AuthContext'
import { CheckCircle, Circle, ExternalLink, BookOpen, Award, Clock } from 'lucide-react'

export default function RoadmapPage({ latestAnalysis, setActivePage }) {
  const [roadmap, setRoadmap] = useState(null)
  const [activeMonth, setActiveMonth] = useState(0)
  const [progress, setProgress] = useState({})
  const [analysisId, setAnalysisId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRoadmap = async () => {
      try {
        const dash = await axios.get(`${API}/dashboard`)
        const aid = dash.data.latest_analysis_id
        if (!aid) { setLoading(false); return }
        setAnalysisId(aid)
        const [roadmapRes, analysisRes] = await Promise.all([
          axios.get(`${API}/roadmap/${aid}`),
          axios.get(`${API}/analysis/${aid}`)
        ])
        setRoadmap(analysisRes.data.report_json?.roadmap || analysisRes.data.report_json?.roadmap || [])
        const prog = {}
        roadmapRes.data.forEach(r => { prog[r.roadmap_id] = r.completed })
        setProgress(prog)
      } catch (e) { console.error(e) }
      setLoading(false)
    }
    loadRoadmap()
  }, [])

  const toggleProgress = async (roadmapId, completed) => {
    try {
      await axios.post(`${API}/progress/update`, { roadmap_id: roadmapId, completed: !completed })
      setProgress(p => ({ ...p, [roadmapId]: !completed ? 1 : 0 }))
    } catch (e) { console.error(e) }
  }

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spin" style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%' }} /></div>

  if (!roadmap || roadmap.length === 0) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <h2 style={{ marginBottom: 12 }}>No roadmap yet</h2>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Complete an analysis to get your personalized roadmap</p>
      <button className="btn btn-primary" onClick={() => setActivePage('upload')}>Upload Resume</button>
    </div>
  )

  const current = roadmap[activeMonth]

  return (
    <div style={{ padding: 32, maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Learning Roadmap</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 28 }}>Your personalized {roadmap.length}-month plan to bridge skill gaps</p>

      {/* Month tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {roadmap.map((m, i) => (
          <button key={i} onClick={() => setActiveMonth(i)}
            style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', background: i === activeMonth ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--surface2)', color: i === activeMonth ? 'white' : 'var(--muted)', transition: 'all 0.15s' }}>
            Month {m.month}
          </button>
        ))}
      </div>

      {/* Active Month */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>MONTH {current.month}</div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{current.title}</h2>
            <p style={{ color: 'var(--muted)', marginTop: 4 }}>{current.focus || current.duration}</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className={`badge ${current.priority === 'High' ? 'badge-red' : current.priority === 'Medium' ? 'badge-yellow' : 'badge-green'}`}>
              {current.priority || 'Medium'}
            </span>
            <span className="badge badge-blue"><Clock size={11} />{current.duration}</span>
          </div>
        </div>

        {/* Milestone */}
        <div style={{ background: 'var(--surface2)', border: '1px solid #6366f133', borderRadius: 10, padding: '12px 16px', marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Award size={16} color="#f59e0b" style={{ marginTop: 2, flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, marginBottom: 3 }}>MILESTONE</p>
            <p style={{ fontSize: 13, color: 'var(--muted2)' }}>{current.milestone}</p>
          </div>
        </div>

        {/* Skills */}
        {current.skills?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>SKILLS COVERED</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {current.skills.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
            </div>
          </div>
        )}

        {/* Courses */}
        {current.courses?.length > 0 && (
          <div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, fontWeight: 600 }}>📚 RECOMMENDED COURSES</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {current.courses.map((c, i) => (
                <a key={i} href={c.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', transition: 'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <BookOpen size={16} color="var(--accent)" />
                    <div>
                      <p style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>{c.name}</p>
                      <p style={{ fontSize: 11, color: 'var(--muted)' }}>{c.provider} • {c.duration} • ⭐ {c.rating}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`badge ${c.cost === 'Free' ? 'badge-green' : 'badge-yellow'}`}>{c.cost}</span>
                    <ExternalLink size={14} color="var(--accent)" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Progress Timeline */}
      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📅 Full Timeline</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {roadmap.map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: i === activeMonth ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'var(--surface2)', border: `2px solid ${i === activeMonth ? 'var(--accent)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: i === activeMonth ? 'white' : 'var(--muted)', cursor: 'pointer' }}
                  onClick={() => setActiveMonth(i)}>
                  {m.month}
                </div>
                {i < roadmap.length - 1 && <div style={{ width: 2, height: 32, background: 'var(--border)' }} />}
              </div>
              <div style={{ paddingBottom: 16, paddingTop: 6 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: i === activeMonth ? '#a5b4fc' : 'var(--text)' }}>{m.title}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>{m.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
