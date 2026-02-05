import React, { useState, useRef, useEffect } from 'react'
import { useStore } from '../store'

const skills = [
  { name: 'Logo & Branding', icon: '🎨', bg: 'linear-gradient(135deg, #818cf8, #6366f1)' },
  { name: 'Social Media', icon: '📱', bg: 'linear-gradient(135deg, #f472b6, #ec4899)' },
  { name: 'Storyboard', icon: '🎬', bg: 'linear-gradient(135deg, #34d399, #10b981)' },
  { name: 'Brochures', icon: '📰', bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)' },
  { name: 'Amazon Listing', icon: '📦', bg: 'linear-gradient(135deg, #fb923c, #f97316)' },
]

const modes = [
  { id: 'agent', label: 'Agent' },
  { id: 'image-gen', label: 'Image Gen' },
  { id: 'video-gen', label: 'Video Gen' },
]

export default function RightPanel() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const chatMessages = useStore((s) => s.chatMessages)
  const sendChat = useStore((s) => s.sendChat)
  const showToast = useStore((s) => s.showToast)
  const toggleRightPanel = useStore((s) => s.toggleRightPanel)

  const [showPromo, setShowPromo] = useState(true)
  const [chatText, setChatText] = useState('')
  const messagesRef = useRef(null)

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [chatMessages])

  const handleSend = () => {
    const text = chatText.trim()
    if (!text) return
    sendChat(text)
    setChatText('')
  }

  return (
    <div className="right-panel" style={{ position: 'relative' }}>
      <button className="right-panel-close" onClick={toggleRightPanel}>×</button>

      {/* Mode Tabs */}
      <div className="mode-tabs">
        {modes.map((m) => (
          <button
            key={m.id}
            className={`mode-tab ${mode === m.id ? 'active' : ''}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Skills Section */}
      <div className="skills-section">
        <h3 className="skills-title">Try these Lovart Skills</h3>
        <div className="skills-grid">
          {skills.map((skill) => (
            <div
              key={skill.name}
              className="skill-card"
              onClick={() => showToast(`Opening: ${skill.name}`)}
            >
              <div className="skill-icon" style={{ background: skill.bg, color: 'white' }}>
                {skill.icon}
              </div>
              <span>{skill.name}</span>
            </div>
          ))}
        </div>

        <p style={{ fontSize: 11, color: '#999', marginTop: 16, textAlign: 'center' }}>
          Try a Lovart merchandise collection
        </p>
      </div>

      {/* Promo Banner */}
      {showPromo && (
        <div className="promo-banner">
          <span style={{ fontSize: 18 }}>⭐</span>
          <div className="promo-text">
            <strong>Special Offer!</strong>
            <p>Get 365 days free access to Nano Banana Pro!</p>
          </div>
          <button className="promo-close" onClick={() => setShowPromo(false)}>×</button>
        </div>
      )}

      {/* Agent Chat */}
      <div className="agent-chat">
        <div className="chat-messages" ref={messagesRef}>
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`chat-msg ${msg.role}`}>
              {msg.role === 'bot' && <div className="bot-avatar">🤖</div>}
              <div className="msg-bubble">{msg.text}</div>
            </div>
          ))}
        </div>
        <div className="chat-input-area">
          <input
            type="text"
            placeholder="What are we creating today..."
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="chat-send" onClick={handleSend}>➤</button>
        </div>
      </div>
    </div>
  )
}
