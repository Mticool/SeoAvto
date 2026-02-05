import React, { useState } from 'react'
import { useStore } from '../store'

const VIDEO_MODELS = [
  'Sora 2', 'Sora 2 Pro', 'Veo 3.1', 'Veo 3.1 Fast',
  'Kling 01', 'Kling 2.6', 'Seedance Pro 1.5', 'Kling 2.5 Turbo',
]

const IMAGE_MODELS = ['DALL-E 3', 'Midjourney v6', 'Stable Diffusion XL', 'Flux Pro']

const RATIOS = ['16:9', '9:16', '1:1', '4:3']
const DURATIONS = ['4s', '5s', '8s', '10s', '12s']

export default function BottomPanel() {
  const selectedNode = useStore((s) => s.getSelectedNode())
  const updateNodeProperty = useStore((s) => s.updateNodeProperty)
  const showToast = useStore((s) => s.showToast)
  const [activeTab, setActiveTab] = useState('frames')

  if (!selectedNode) return null

  const { id, type, properties } = selectedNode
  const isVideo = type === 'video'
  const models = isVideo ? VIDEO_MODELS : IMAGE_MODELS

  const handleGenerate = () => {
    const prompt = properties.prompt?.trim()
    if (prompt) {
      showToast(`Generating ${type}...`)
    } else {
      showToast('Please enter a prompt')
    }
  }

  return (
    <div className="bottom-panel">
      {/* Prompt Input */}
      <div className="panel-prompt">
        <input
          type="text"
          placeholder="What are we creating today..."
          value={properties.prompt || ''}
          onChange={(e) => updateNodeProperty(id, 'prompt', e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
        />
        <button className="generate-btn" onClick={handleGenerate} title="Generate">
          ➤
        </button>
      </div>

      <div className="panel-sep" />

      {/* Frame Buttons (video only) */}
      {isVideo && (
        <>
          <button className="panel-frame-btn" title="Start Frame" onClick={() => showToast('Start Frame')}>+</button>
          <button className="panel-frame-btn" title="End Frame" onClick={() => showToast('End Frame')}>+</button>

          <button
            className={`panel-tab ${activeTab === 'frames' ? 'active' : ''}`}
            onClick={() => setActiveTab('frames')}
          >
            Frames
          </button>
          <button
            className={`panel-tab ${activeTab === 'motion' ? 'active' : ''}`}
            onClick={() => setActiveTab('motion')}
          >
            Motion Control
          </button>

          <div className="panel-sep" />
        </>
      )}

      {/* Model Select */}
      <select
        className="panel-select"
        value={properties.model || models[0]}
        onChange={(e) => updateNodeProperty(id, 'model', e.target.value)}
      >
        {models.map((m) => (
          <option key={m} value={m}>{m} {isVideo ? '(Premium)' : ''}</option>
        ))}
      </select>

      {/* Ratio Select */}
      <select
        className="panel-select"
        value={properties.ratio || '16:9'}
        onChange={(e) => updateNodeProperty(id, 'ratio', e.target.value)}
      >
        {RATIOS.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>

      {/* Duration (video only) */}
      {isVideo && (
        <select
          className="panel-select"
          value={properties.duration || '5s'}
          onChange={(e) => updateNodeProperty(id, 'duration', e.target.value)}
        >
          {DURATIONS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      )}

      {/* Quality */}
      {isVideo && (
        <span className="panel-badge">720P</span>
      )}

      {/* Credit Counter */}
      <span className="panel-badge" style={{ marginLeft: 'auto' }}>
        🕐 25
      </span>
    </div>
  )
}
