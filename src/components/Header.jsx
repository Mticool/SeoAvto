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
          <div className="logo-icon">L</div>
          <span className="logo-text">Lovart</span>
          <span className="logo-arrow">▾</span>
          {menuOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => menuAction('Home')}>
                <span>Home</span><span className="shortcut">Ctrl+H</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('Project')}>
                <span>Project</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('new')}>
                <span>New Project</span><span className="shortcut">Ctrl+N</span>
              </div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('Import')}>
                <span>Import Images</span><span className="shortcut">Ctrl+I</span>
              </div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('undo')}>
                <span>Undo</span><span className="shortcut">Ctrl+Z</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('redo')}>
                <span>Redo</span><span className="shortcut">Ctrl+Shift+Z</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('Duplicate')}>
                <span>Duplicate Selection</span><span className="shortcut">Ctrl+D</span>
              </div>
              <div className="dropdown-divider" />
              <div className="dropdown-item" onClick={() => menuAction('fit')}>
                <span>Zoom to Fit</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('zoomin')}>
                <span>Zoom In</span><span className="shortcut">Ctrl++</span>
              </div>
              <div className="dropdown-item" onClick={() => menuAction('zoomout')}>
                <span>Zoom Out</span><span className="shortcut">Ctrl+-</span>
              </div>
              <div className="dropdown-divider" />
              <div className="dropdown-item danger" onClick={() => menuAction('delete')}>
                <span>Delete Project</span>
              </div>
            </div>
          )}
        </div>
        <span className="project-title" contentEditable suppressContentEditableWarning>
          Untitled
        </span>
        <div className="network-badge">
          <span className="network-dot" />
          Network slow
        </div>
      </div>

      <div className="header-center">
        <div className="zoom-controls">
          <button className="zoom-btn" onClick={zoomOut} title="Zoom Out">−</button>
          <span className="zoom-value">{zoom}%</span>
          <button className="zoom-btn" onClick={zoomIn} title="Zoom In">+</button>
        </div>
      </div>

      <div className="header-right">
        <button className="icon-btn" title="History" onClick={() => showToast('History')}>🕐</button>
        <button className="icon-btn" title="Generated Files" onClick={() => showToast('Generated Files')}>📄</button>
        <button className="icon-btn share-btn" title="Share" onClick={() => showToast('Share')}>
          ↗ Share
        </button>
        <button className="icon-btn" title="Settings" onClick={() => showToast('Settings')}>⚙</button>
        <div className="avatar">A</div>
      </div>
    </header>
  )
}
