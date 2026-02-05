import React, { useState, useRef, useEffect } from 'react'
import { useStore } from '../store'

const tools = [
  {
    id: 'select', icon: '↖', label: 'Select (V)',
    menu: [
      { label: 'Select', shortcut: 'V' },
      { label: 'Hand Tool', shortcut: 'H' },
      { label: 'Mark', shortcut: 'M' },
    ],
  },
  {
    id: 'add', icon: '＋', label: 'Add to Canvas',
    menu: [
      { label: 'Upload Image', action: 'addImage' },
      { label: 'Upload Video', action: 'addVideo' },
      { label: 'Frame', action: 'addFrame' },
    ],
  },
  {
    id: 'shapes', icon: '▢', label: 'Shapes (R)',
    menu: [
      { label: 'Rectangle' },
      { label: 'Circle' },
      { label: 'Triangle' },
      { label: 'Star' },
      { type: 'divider' },
      { type: 'header', label: 'Shapes with Text' },
      { label: 'Text Box' },
      { label: 'Callout' },
    ],
  },
  { id: 'text', icon: 'T', label: 'Text (T)' },
  {
    id: 'pencil', icon: '✎', label: 'Pencil/Pen (P)',
    menu: [
      { label: 'Pencil', shortcut: '⌘P' },
      { label: 'Pen', shortcut: 'P' },
      { type: 'divider' },
      { type: 'slider', label: 'Size', id: 'brushSize', min: 1, max: 100, defaultValue: 20 },
    ],
  },
  { type: 'separator' },
  { id: 'layers', icon: '☰', label: 'Layers' },
  { id: 'frames', icon: '⊞', label: 'Frames/Pages' },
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
      if (tool.id === 'layers' || tool.id === 'frames') {
        showToast(tool.label)
      }
    }
  }

  const handleMenuAction = (item) => {
    if (item.action === 'addImage') {
      createNode('image')
      showToast('Image Generator added')
    } else if (item.action === 'addVideo') {
      createNode('video')
      showToast('Video Generator added')
    } else if (item.action === 'addFrame') {
      showToast('Frame added')
    } else {
      showToast(item.label)
    }
    setOpenMenu(null)
  }

  return (
    <div className="toolbar" ref={toolbarRef}>
      {tools.map((tool, i) => {
        if (tool.type === 'separator') {
          return <div key={`sep-${i}`} className="toolbar-sep" />
        }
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
                  if (item.type === 'divider') {
                    return <div key={`d-${j}`} className="submenu-divider" />
                  }
                  if (item.type === 'header') {
                    return <div key={`h-${j}`} className="submenu-header">{item.label}</div>
                  }
                  if (item.type === 'slider') {
                    return (
                      <div key={`s-${j}`} className="submenu-slider">
                        <label>
                          <span>{item.label}</span>
                          <span>{brushSize}px</span>
                        </label>
                        <input
                          type="range"
                          min={item.min}
                          max={item.max}
                          value={brushSize}
                          onChange={(e) => setBrushSize(Number(e.target.value))}
                        />
                      </div>
                    )
                  }
                  return (
                    <div
                      key={`m-${j}`}
                      className="submenu-item"
                      onClick={() => handleMenuAction(item)}
                    >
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
