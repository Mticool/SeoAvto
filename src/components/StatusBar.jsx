import React from 'react'

export default function StatusBar() {
  return (
    <div className="status-bar">
      <div className="status-left">
        <button className="status-icon-btn" title="Layers">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
        </button>
      </div>
      <div className="status-right">
        <div className="status-avatar">M</div>
        <div className="status-credits">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
          <span>0</span>
        </div>
      </div>
    </div>
  )
}
