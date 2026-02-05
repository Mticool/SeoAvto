import React, { useState, useRef, useEffect } from 'react'
import { useStore } from '../store'

/* SVG icons matching Lovart's toolbar */
const SelectIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3l14 9-6 1-3 6z"/><path d="M14 15l4 4"/>
  </svg>
)
const AddIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>
  </svg>
)
const ShapeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="1"/>
  </svg>
)
const TextIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>
  </svg>
)
const PenIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19l7-7 3 3-7 7-3 0z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>
  </svg>
)
const LayersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="12" height="12" rx="1"/><path d="M9 15v4a1 1 0 001 1h10a1 1 0 001-1V10a1 1 0 00-1-1h-4"/>
  </svg>
)
const FramesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
)

const tools = [
  {
    id: 'select', icon: <SelectIcon />, label: 'Select (V)',
    menu: [
      { label: 'Select', shortcut: 'V' },
      { label: 'Hand Tool', shortcut: 'H' },
      { label: 'Mark', shortcut: 'M' },
    ],
  },
  {
    id: 'add', icon: <AddIcon />, label: 'Add to Canvas',
    menu: [
      { label: 'Upload Image', action: 'addImage' },
      { label: 'Upload Video', action: 'addVideo' },
      { label: 'Frame', action: 'addFrame' },
    ],
  },
  {
    id: 'shapes', icon: <ShapeIcon />, label: 'Shapes (R)',
    menu: [
      { label: 'Rectangle' }, { label: 'Circle' }, { label: 'Triangle' }, { label: 'Star' },
      { type: 'divider' },
      { type: 'header', label: 'Shapes with Text' },
      { label: 'Text Box' }, { label: 'Callout' },
    ],
  },
  { id: 'text', icon: <TextIcon />, label: 'Text (T)' },
  {
    id: 'pencil', icon: <PenIcon />, label: 'Pen (P)',
    menu: [
      { label: 'Pencil', shortcut: '⌘P' },
      { label: 'Pen', shortcut: 'P' },
      { type: 'divider' },
      { type: 'slider', label: 'Size', min: 1, max: 100, defaultValue: 20 },
    ],
  },
  { type: 'separator' },
  { id: 'layers', icon: <LayersIcon />, label: 'Layers' },
  { id: 'frames', icon: <FramesIcon />, label: 'Frames' },
]

export default function Toolbar() {
  const activeTool = useStore((s) => s.activeTool)
  const setTool = useStore((s) => s.setTool)
  const createNode = useStore((s) => s.createNode)
  const showToast = useStore((s) => s.showToast)
  const [openMenu, setOpenMenu] = useState(null)
  const [brushSize, setBrushSize] = useState(20)
  const toolbarRef = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleToolClick = (tool) => {
    if (tool.type === 'separator') return
    setTool(tool.id)
    if (tool.menu) {
      setOpenMenu(openMenu === tool.id ? null : tool.id)
    } else {
      setOpenMenu(null)
    }
  }

  const handleMenuAction = (item) => {
    if (item.action === 'addImage') { createNode('image'); showToast('Image Generator added') }
    else if (item.action === 'addVideo') { createNode('video'); showToast('Video Generator added') }
    else { showToast(item.label) }
    setOpenMenu(null)
  }

  return (
    <div className="toolbar" ref={toolbarRef}>
      {tools.map((tool, i) => {
        if (tool.type === 'separator') return <div key={`sep-${i}`} className="toolbar-sep" />
        return (
          <div className="tool-item" key={tool.id}>
            <button
              className={`tool-btn ${activeTool === tool.id ? 'active' : ''}`}
              title={tool.label}
              onClick={() => handleToolClick(tool)}
            >
              {tool.icon}
            </button>
            {tool.menu && openMenu === tool.id && (
              <div className="tool-submenu">
                {tool.menu.map((item, j) => {
                  if (item.type === 'divider') return <div key={`d-${j}`} className="submenu-divider" />
                  if (item.type === 'header') return <div key={`h-${j}`} className="submenu-header">{item.label}</div>
                  if (item.type === 'slider') {
                    return (
                      <div key={`s-${j}`} className="submenu-slider">
                        <label><span>{item.label}</span><span>{brushSize}px</span></label>
                        <input type="range" min={item.min} max={item.max} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} />
                      </div>
                    )
                  }
                  return (
                    <div key={`m-${j}`} className="submenu-item" onClick={() => handleMenuAction(item)}>
                      <span>{item.label}</span>
                      {item.shortcut && <span className="shortcut">{item.shortcut}</span>}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
