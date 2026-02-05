import React, { useEffect } from 'react'
import './App.css'
import { useStore } from './store'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import BottomPanel from './components/BottomPanel'
import RightPanel from './components/RightPanel'

export default function App() {
  const selectedId = useStore((s) => s.selectedId)
  const showRightPanel = useStore((s) => s.showRightPanel)
  const toast = useStore((s) => s.toast)
  const setTool = useStore((s) => s.setTool)
  const undo = useStore((s) => s.undo)
  const redo = useStore((s) => s.redo)
  const zoomIn = useStore((s) => s.zoomIn)
  const zoomOut = useStore((s) => s.zoomOut)
  const deleteNode = useStore((s) => s.deleteNode)
  const duplicateNode = useStore((s) => s.duplicateNode)
  const showToast = useStore((s) => s.showToast)

  useEffect(() => {
    const handleKey = (e) => {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            e.preventDefault()
            if (e.shiftKey) { redo(); showToast('Redo') }
            else { undo(); showToast('Undo') }
            break
          case 'd':
            e.preventDefault()
            if (selectedId) { duplicateNode(selectedId); showToast('Duplicated') }
            break
          case '=': case '+':
            e.preventDefault(); zoomIn()
            break
          case '-':
            e.preventDefault(); zoomOut()
            break
        }
        return
      }

      switch (e.key.toLowerCase()) {
        case 'v': setTool('select'); break
        case 'r': setTool('shapes'); break
        case 't': setTool('text'); break
        case 'p': setTool('pencil'); break
        case 'delete': case 'backspace':
          if (selectedId) { deleteNode(selectedId); showToast('Deleted') }
          break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectedId, setTool, undo, redo, zoomIn, zoomOut, deleteNode, duplicateNode, showToast])

  return (
    <div className="lovart-app">
      <Header />
      <div className="editor-container">
        <Toolbar />
        <Canvas />
        {showRightPanel && <RightPanel />}
      </div>
      {selectedId && <BottomPanel />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
