import React, { useRef, useCallback, useState } from 'react'
import { useStore } from '../store'

const FORMAT_OPTIONS = [
  { label: '21:9', size: '1568×672' },
  { label: '16:9', size: '1456×816' },
  { label: '4:3', size: '1232×928' },
  { label: '3:2', size: '1344×896' },
  { label: '1:1', size: '1024×1024' },
  { label: '9:16', size: '816×1456' },
  { label: '3:4', size: '928×1232' },
  { label: '2:3', size: '896×1344' },
  { label: '5:4', size: '1280×1024' },
  { label: '4:5', size: '1024×1280' },
]

const RESOLUTION_OPTIONS = ['1K', '2K', '4K']

const VIDEO_MODELS = [
  'Sora 2', 'Sora 2 Pro', 'Veo 3.1', 'Veo 3.1 Fast',
  'Kling 01', 'Kling 2.6', 'Seedance Pro 1.5', 'Kling 2.5 Turbo',
]

const IMAGE_MODELS = [
  'Nano Banana Pro', 'DALL-E 3', 'Midjourney v6', 'Stable Diffusion XL',
]

const DURATION_OPTIONS = ['4s', '5s', '8s', '10s', '12s']

export default function CanvasElement({ node }) {
  const selectedId = useStore((s) => s.selectedId)
  const selectNode = useStore((s) => s.selectNode)
  const moveNode = useStore((s) => s.moveNode)
  const moveNodeDone = useStore((s) => s.moveNodeDone)
  const resizeNode = useStore((s) => s.resizeNode)
  const resizeNodeDone = useStore((s) => s.resizeNodeDone)
  const updateNodeProperty = useStore((s) => s.updateNodeProperty)

  const isSelected = selectedId === node.id
  const elRef = useRef(null)
  const [activeTab, setActiveTab] = useState('frames')
  const [openDropdown, setOpenDropdown] = useState(null)

  const isVideo = node.type === 'video'
  const props = node.properties

  // --- Drag ---
  const handleMouseDown = useCallback((e) => {
    if (
      e.target.classList.contains('resize-handle') ||
      e.target.closest('.element-controls') ||
      e.target.closest('.element-prompt') ||
      e.target.tagName === 'INPUT' ||
      e.target.tagName === 'TEXTAREA' ||
      e.target.tagName === 'BUTTON' ||
      e.target.tagName === 'SELECT'
    ) return
    e.stopPropagation()
    selectNode(node.id)

    const startX = e.clientX
    const startY = e.clientY
    const startPos = { ...node.position }
    const zoom = useStore.getState().zoom / 100

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / zoom
      const dy = (ev.clientY - startY) / zoom
      moveNode(node.id, {
        x: Math.round(startPos.x + dx),
        y: Math.round(startPos.y + dy),
      })
    }

    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      moveNodeDone()
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [node.id, node.position, selectNode, moveNode, moveNodeDone])

  // --- Resize ---
  const handleResize = useCallback((e, corner) => {
    e.stopPropagation()
    e.preventDefault()

    const startX = e.clientX
    const startY = e.clientY
    const startSize = { ...node.size }
    const startPos = { ...node.position }
    const zoom = useStore.getState().zoom / 100

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / zoom
      const dy = (ev.clientY - startY) / zoom
      let newW = startSize.width
      let newH = startSize.height
      let newX = startPos.x
      let newY = startPos.y

      if (corner === 'br') {
        newW = Math.max(200, startSize.width + dx)
        newH = Math.max(200, startSize.height + dy)
      } else if (corner === 'bl') {
        newW = Math.max(200, startSize.width - dx)
        newH = Math.max(200, startSize.height + dy)
        newX = startPos.x + (startSize.width - newW)
      } else if (corner === 'tr') {
        newW = Math.max(200, startSize.width + dx)
        newH = Math.max(200, startSize.height - dy)
        newY = startPos.y + (startSize.height - newH)
      } else if (corner === 'tl') {
        newW = Math.max(200, startSize.width - dx)
        newH = Math.max(200, startSize.height - dy)
        newX = startPos.x + (startSize.width - newW)
        newY = startPos.y + (startSize.height - newH)
      }

      moveNode(node.id, { x: Math.round(newX), y: Math.round(newY) })
      resizeNode(node.id, { width: Math.round(newW), height: Math.round(newH) })
    }

    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      resizeNodeDone()
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [node.id, node.size, node.position, moveNode, resizeNode, resizeNodeDone])

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name)
  }

  const selectFormat = (ratio) => {
    updateNodeProperty(node.id, 'ratio', ratio)
    setOpenDropdown(null)
  }

  const selectResolution = (res) => {
    updateNodeProperty(node.id, 'resolution', res)
    setOpenDropdown(null)
  }

  const selectModel = (model) => {
    updateNodeProperty(node.id, 'model', model)
    setOpenDropdown(null)
  }

  const selectDuration = (dur) => {
    updateNodeProperty(node.id, 'duration', dur)
    setOpenDropdown(null)
  }

  const credits = isVideo ? 25 : 10

  return (
    <div
      ref={elRef}
      className={`canvas-element ${isSelected ? 'selected' : ''}`}
      style={{
        left: node.position.x,
        top: node.position.y,
        width: node.size.width,
      }}
      onMouseDown={handleMouseDown}
      onClick={(e) => { e.stopPropagation(); selectNode(node.id) }}
    >
      {/* Header */}
      <div className="element-header">
        <span className="element-label">{node.label}</span>
        <span className="element-size">{node.actualSize}</span>
      </div>

      {/* Content area */}
      <div className="element-content" style={{ height: node.size.height - 140 }}>
        {isVideo ? (
          <div className="play-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M8 5v14l11-7L8 5z" fill="#999"/>
            </svg>
          </div>
        ) : (
          <div className="image-placeholder">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
          </div>
        )}
      </div>

      {/* Prompt input */}
      <div className="element-prompt">
        <input
          type="text"
          placeholder="What are we creating today..."
          value={props.prompt}
          onChange={(e) => updateNodeProperty(node.id, 'prompt', e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
        />
      </div>

      {/* Controls bar */}
      <div className="element-controls">
        {isVideo && (
          <>
            <button className="ctrl-frame-btn" title="Start Frame">+</button>
            <button className="ctrl-frame-btn" title="End Frame">+</button>
            <div className="ctrl-sep" />
            <button
              className={`ctrl-tab ${activeTab === 'frames' ? 'active' : ''}`}
              onClick={() => setActiveTab('frames')}
            >Frames</button>
            <button
              className={`ctrl-tab ${activeTab === 'motion' ? 'active' : ''}`}
              onClick={() => setActiveTab('motion')}
            >Motion Control</button>
            <div className="ctrl-sep" />
          </>
        )}

        {/* Model dropdown */}
        <div className="ctrl-dropdown-wrap">
          <button className="ctrl-dropdown-btn" onClick={() => toggleDropdown('model')}>
            {props.model}
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 4l2 2 2-2" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
          </button>
          {openDropdown === 'model' && (
            <div className="ctrl-dropdown-panel">
              {(isVideo ? VIDEO_MODELS : IMAGE_MODELS).map((m) => (
                <div
                  key={m}
                  className={`ctrl-dropdown-item ${props.model === m ? 'active' : ''}`}
                  onClick={() => selectModel(m)}
                >
                  <span>{m}</span>
                  {props.model === m && <span className="checkmark">✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {isVideo && (
          <>
            {/* Settings icon */}
            <button className="ctrl-icon-btn" title="Settings">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
            </button>
          </>
        )}

        {/* Resolution dropdown */}
        <div className="ctrl-dropdown-wrap">
          <button className="ctrl-dropdown-btn compact" onClick={() => toggleDropdown('resolution')}>
            {props.resolution}
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 4l2 2 2-2" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
          </button>
          {openDropdown === 'resolution' && (
            <div className="ctrl-dropdown-panel narrow">
              {RESOLUTION_OPTIONS.map((r) => (
                <div
                  key={r}
                  className={`ctrl-dropdown-item ${props.resolution === r ? 'active' : ''}`}
                  onClick={() => selectResolution(r)}
                >
                  <span>{r}</span>
                  {props.resolution === r && <span className="checkmark">✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Format dropdown (ratio + duration for video) */}
        <div className="ctrl-dropdown-wrap">
          <button className="ctrl-dropdown-btn compact" onClick={() => toggleDropdown('format')}>
            {props.ratio}{isVideo && props.duration ? ` · ${props.duration}` : ''}
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 4l2 2 2-2" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
          </button>
          {openDropdown === 'format' && (
            <div className="ctrl-dropdown-panel format-panel">
              <div className="ctrl-dropdown-section-label">Aspect Ratio</div>
              {FORMAT_OPTIONS.map((f) => (
                <div
                  key={f.label}
                  className={`ctrl-dropdown-item ${props.ratio === f.label ? 'active' : ''}`}
                  onClick={() => selectFormat(f.label)}
                >
                  <span>{f.label}</span>
                  <span className="format-size">{f.size}</span>
                  {props.ratio === f.label && <span className="checkmark">✓</span>}
                </div>
              ))}
              {isVideo && (
                <>
                  <div className="ctrl-dropdown-divider" />
                  <div className="ctrl-dropdown-section-label">Duration</div>
                  {DURATION_OPTIONS.map((d) => (
                    <div
                      key={d}
                      className={`ctrl-dropdown-item ${props.duration === d ? 'active' : ''}`}
                      onClick={() => selectDuration(d)}
                    >
                      <span>{d}</span>
                      {props.duration === d && <span className="checkmark">✓</span>}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Credits */}
        <div className="ctrl-credits">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
          <span>{credits}</span>
        </div>
      </div>

      {/* Resize handles */}
      {isSelected && (
        <>
          <div className="resize-handle tl" onMouseDown={(e) => handleResize(e, 'tl')} />
          <div className="resize-handle tr" onMouseDown={(e) => handleResize(e, 'tr')} />
          <div className="resize-handle bl" onMouseDown={(e) => handleResize(e, 'bl')} />
          <div className="resize-handle br" onMouseDown={(e) => handleResize(e, 'br')} />
        </>
      )}
    </div>
  )
}
