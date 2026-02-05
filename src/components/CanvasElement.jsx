import React, { useRef, useCallback } from 'react'
import { useStore } from '../store'

export default function CanvasElement({ node }) {
  const selectedId = useStore((s) => s.selectedId)
  const selectNode = useStore((s) => s.selectNode)
  const moveNode = useStore((s) => s.moveNode)
  const moveNodeDone = useStore((s) => s.moveNodeDone)
  const resizeNode = useStore((s) => s.resizeNode)
  const resizeNodeDone = useStore((s) => s.resizeNodeDone)

  const isSelected = selectedId === node.id
  const elRef = useRef(null)
  const dragRef = useRef(null)
  const resizeRef = useRef(null)

  // --- Drag ---
  const handleMouseDown = useCallback((e) => {
    if (e.target.classList.contains('resize-handle')) return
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
        newW = Math.max(60, startSize.width + dx)
        newH = Math.max(60, startSize.height + dy)
      } else if (corner === 'bl') {
        newW = Math.max(60, startSize.width - dx)
        newH = Math.max(60, startSize.height + dy)
        newX = startPos.x + (startSize.width - newW)
      } else if (corner === 'tr') {
        newW = Math.max(60, startSize.width + dx)
        newH = Math.max(60, startSize.height - dy)
        newY = startPos.y + (startSize.height - newH)
      } else if (corner === 'tl') {
        newW = Math.max(60, startSize.width - dx)
        newH = Math.max(60, startSize.height - dy)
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

  return (
    <div
      ref={elRef}
      className={`canvas-element ${isSelected ? 'selected' : ''}`}
      style={{
        left: node.position.x,
        top: node.position.y,
        width: node.size.width,
        height: node.size.height,
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="element-header">
        <span className="element-label">{node.label}</span>
        <span className="element-size">{node.actualSize}</span>
      </div>
      <div className="element-content">
        {node.type === 'video' ? (
          <div className="play-icon">▶</div>
        ) : (
          <div className="image-icon">🖼</div>
        )}
      </div>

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
