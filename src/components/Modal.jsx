import React from 'react'

export default function Modal({ title, children, onClose }) {
  return (
    <>
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        {title && <h3 className="modal-title">{title}</h3>}
        {children}
      </div>
    </>
  )
}
