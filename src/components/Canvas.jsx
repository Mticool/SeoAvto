import React, { useRef } from 'react'
import { useStore } from '../store'
import CanvasElement from './CanvasElement'

export default function Canvas() {
  const nodes = useStore((s) => s.nodes)
  const zoom = useStore((s) => s.zoom)
  const deselectAll = useStore((s) => s.deselectAll)
  const setZoom = useStore((s) => s.setZoom)
  const areaRef = useRef(null)

  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -4 : 4
      setZoom(useStore.getState().zoom + delta)
    }
  }

  const handleClick = (e) => {
    if (e.target === areaRef.current || e.target.classList.contains('canvas-inner')) {
      deselectAll()
    }
  }

  const scale = zoom / 100

  return (
    <div
      className="canvas-area"
      ref={areaRef}
      onClick={handleClick}
      onWheel={handleWheel}
    >
      <div
        className="canvas-inner"
        style={{ transform: `scale(${scale})` }}
      >
        {nodes.map((node) => (
          <CanvasElement key={node.id} node={node} />
        ))}
      </div>
    </div>
  )
}
