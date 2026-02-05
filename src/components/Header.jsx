import React, { useState, useRef, useEffect } from 'react'
import { useStore } from '../store'

export default function Header() {
  const zoom = useStore((s) => s.zoom)
  const zoomIn = useStore((s) => s.zoomIn)
  const zoomOut = useStore((s) => s.zoomOut)
  const setZoom = useStore((s) => s.setZoom)
  const undo = useStore((s) => s.undo)
  const redo = useStore((s) => s.redo)
  const showToast = useStore((s) => s.showToast)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const menuAction = (action) => {
    setMenuOpen(false)
    switch (action) {
      case 'undo': undo(); showToast('Undo'); break
      case 'redo': redo(); showToast('Redo'); break
      case 'fit': setZoom(26); break
      case 'zoomin': zoomIn(); break
      case 'zoomout': zoomOut(); break
      case 'new': showToast('New project created'); break
      case 'delete':
        if (confirm('Delete this project?')) showToast('Project deleted')
        break
      default: showToast(action); break
    }
  }

  return (
    <header className="editor-header">
      <div className="header-left">
        <div className="logo-area" ref={menuRef} onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#111"/>
            <text x="7" y="20" fill="white" fontSize="16" fontWeight="700" fontFamily="sans-serif">L</text>
          </svg>
          <span className="logo-arrow">
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 4l2 2 2-2" stroke="#999" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
          </span>
          {menuOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => menuAction('Home')}><span>Home</span><span className="shortcut">Ctrl+H</span></div>
              <div className="dropdown-item" onClick={() => menuAction('Project')}><span>Project</span></div>
              <div className="dropdown-item" onClick={() => menuAction('new')}><span>New Project</span><span className="shortcut">Ctrl+N</span></div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('Import')}><span>Import Images</span><span className="shortcut">Ctrl+I</span></div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('undo')}><span>Undo</span><span className="shortcut">Ctrl+Z</span></div>
              <div className="dropdown-item" onClick={() => menuAction('redo')}><span>Redo</span><span className="shortcut">Ctrl+⇧+Z</span></div>
              <div className="dropdown-item" onClick={() => menuAction('Duplicate')}><span>Duplicate</span><span className="shortcut">Ctrl+D</span></div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('fit')}><span>Zoom to Fit</span></div>
              <div className="dropdown-item" onClick={() => menuAction('zoomin')}><span>Zoom In</span><span className="shortcut">Ctrl++</span></div>
              <div className="dropdown-item" onClick={() => menuAction('zoomout')}><span>Zoom Out</span><span className="shortcut">Ctrl+-</span></div>
              <div className="dropdown-divider" />
              <div className="dropdown-item danger" onClick={() => menuAction('delete')}><span>Delete Project</span></div>
            </div>
          )}
        </div>
        <span className="project-title" contentEditable suppressContentEditableWarning>Untitled</span>
      </div>

      <div className="header-right">
        <div className="zoom-controls">
          <button className="zoom-btn" onClick={zoomOut}>−</button>
          <span className="zoom-value">{zoom}%</span>
          <button className="zoom-btn" onClick={zoomIn}>+</button>
        </div>
        <button className="icon-btn star-btn" title="Favorites">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </button>
      </div>
    </header>
  )
}
