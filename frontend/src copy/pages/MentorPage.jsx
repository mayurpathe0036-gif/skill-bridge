import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { API } from '../context/AuthContext'
import { Send, Brain, User, Zap } from 'lucide-react'

const SUGGESTIONS = [
  "What should I learn next?",
  "Can I get a job in 6 months?",
  "Suggest projects for my roadmap",
  "How to improve my ATS score?",
  "Which skills are most important?",
  "How to prepare for interviews?"
]

export default function MentorPage() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hi! I'm your AI Career Mentor 🧠 I've analyzed your resume and roadmap. Ask me anything about your career journey, skills to learn, or interview prep!" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysisId, setAnalysisId] = useState(null)
  const bottomRef = useRef()

  useEffect(() => {
    axios.get(`${API}/dashboard`).then(r => setAnalysisId(r.data.latest_analysis_id))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (question) => {
    const q = question || input.trim()
    if (!q) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: q }])
    setLoading(true)
    try {
      const r = await axios.post(`${API}/mentor/chat`, { question: q, analysis_id: analysisId })
      setMessages(m => [...m, { role: 'ai', text: r.data.answer }])
    } catch (e) {
      setMessages(m => [...m, { role: 'ai', text: 'Sorry, I had trouble connecting. Please try again.' }])
    }
    setLoading(false)
  }

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Brain size={24} color="var(--accent)" /> AI Career Mentor
        </h1>
        <p style={{ color: 'var(--muted)' }}>Ask me anything about your career path, skills, or interview prep</p>
      </div>

      {/* Chat */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 16, paddingRight: 4 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {m.role === 'ai' && (
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4 }}>
                <Brain size={16} color="white" />
              </div>
            )}
            <div style={{
              maxWidth: '75%', padding: '12px 16px', borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              background: m.role === 'user' ? 'linear-gradient(135deg,#4f46e5,#7c3aed)' : 'var(--surface)',
              border: m.role === 'user' ? 'none' : '1px solid var(--border)',
              fontSize: 14, lineHeight: 1.7, color: 'var(--text)'
            }}>
              {m.text}
            </div>
            {m.role === 'user' && (
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4, border: '1px solid var(--border)' }}>
                <User size={16} color="var(--muted)" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Brain size={16} color="white" />
            </div>
            <div style={{ padding: '12px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px 16px 16px 4px', display: 'flex', gap: 6, alignItems: 'center' }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {SUGGESTIONS.slice(0, 3).map(s => (
          <button key={s} onClick={() => send(s)}
            style={{ padding: '6px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 20, fontSize: 12, color: 'var(--muted2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <Zap size={11} color="var(--accent)" />{s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !loading && send()}
          placeholder="Ask your AI mentor anything..." style={{ flex: 1 }} disabled={loading} />
        <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || loading} style={{ padding: '12px 18px' }}>
          <Send size={16} />
        </button>
      </div>
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`}</style>
    </div>
  )
}
