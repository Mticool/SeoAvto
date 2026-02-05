import { create } from 'zustand'

const initialNodes = [
  {
    id: 'node-1',
    type: 'video',
    position: { x: 500, y: 100 },
    size: { width: 460, height: 460 },
    label: 'Video Generator',
    actualSize: '1920 × 1080',
    properties: {
      model: 'Kling 2.6',
      ratio: '16:9',
      duration: '5s',
      quality: '720P',
      resolution: '1K',
      prompt: '',
    },
  },
  {
    id: 'node-2',
    type: 'image',
    position: { x: 80, y: 140 },
    size: { width: 340, height: 380 },
    label: 'Image Generator',
    actualSize: '1024 × 1024',
    properties: {
      model: 'Nano Banana Pro',
      ratio: '1:1',
      resolution: '1K',
      prompt: '',
    },
  },
]

function cloneNodes(nodes) {
  return JSON.parse(JSON.stringify(nodes))
}

export const useStore = create((set, get) => ({
  zoom: 26,
  setZoom: (val) => set({ zoom: Math.max(10, Math.min(500, val)) }),
  zoomIn: () => set((s) => ({ zoom: Math.min(500, s.zoom + 4) })),
  zoomOut: () => set((s) => ({ zoom: Math.max(10, s.zoom - 4) })),

  activeTool: 'select',
  setTool: (tool) => set({ activeTool: tool }),

  nodes: initialNodes,
  selectedId: null,

  selectNode: (id) => set({ selectedId: id }),
  deselectAll: () => set({ selectedId: null }),

  getSelectedNode: () => {
    const { nodes, selectedId } = get()
    return nodes.find((n) => n.id === selectedId) || null
  },

  createNode: (type) => {
    const { nodes } = get()
    const id = 'node-' + Date.now()
    const isVideo = type === 'video'
    const newNode = {
      id,
      type,
      position: { x: 150 + Math.random() * 100, y: 150 + Math.random() * 100 },
      size: isVideo ? { width: 460, height: 460 } : { width: 340, height: 380 },
      label: isVideo ? 'Video Generator' : 'Image Generator',
      actualSize: isVideo ? '1920 × 1080' : '1024 × 1024',
      properties: {
        model: isVideo ? 'Kling 2.6' : 'Nano Banana Pro',
        ratio: isVideo ? '16:9' : '1:1',
        duration: isVideo ? '5s' : undefined,
        quality: isVideo ? '720P' : undefined,
        resolution: '1K',
        prompt: '',
      },
    }
    const updated = [...nodes, newNode]
    get()._pushHistory(updated)
    set({ nodes: updated, selectedId: id })
  },

  deleteNode: (id) => {
    const { nodes, selectedId } = get()
    const updated = nodes.filter((n) => n.id !== id)
    get()._pushHistory(updated)
    set({ nodes: updated, selectedId: selectedId === id ? null : selectedId })
  },

  moveNode: (id, position) => {
    const { nodes } = get()
    set({ nodes: nodes.map((n) => (n.id === id ? { ...n, position } : n)) })
  },

  moveNodeDone: () => { get()._pushHistory(get().nodes) },

  resizeNode: (id, size) => {
    const { nodes } = get()
    set({ nodes: nodes.map((n) => (n.id === id ? { ...n, size } : n)) })
  },

  resizeNodeDone: () => { get()._pushHistory(get().nodes) },

  updateNodeProperty: (id, key, value) => {
    const { nodes } = get()
    const updated = nodes.map((n) =>
      n.id === id ? { ...n, properties: { ...n.properties, [key]: value } } : n
    )
    get()._pushHistory(updated)
    set({ nodes: updated })
  },

  duplicateNode: (id) => {
    const { nodes } = get()
    const node = nodes.find((n) => n.id === id)
    if (!node) return
    const newNode = {
      ...JSON.parse(JSON.stringify(node)),
      id: 'node-' + Date.now(),
      position: { x: node.position.x + 30, y: node.position.y + 30 },
    }
    const updated = [...nodes, newNode]
    get()._pushHistory(updated)
    set({ nodes: updated, selectedId: newNode.id })
  },

  history: [cloneNodes(initialNodes)],
  historyIndex: 0,

  _pushHistory: (nodes) => {
    const { history, historyIndex } = get()
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(cloneNodes(nodes))
    if (newHistory.length > 50) newHistory.shift()
    set({ history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex } = get()
    if (historyIndex <= 0) return
    const newIndex = historyIndex - 1
    set({ nodes: cloneNodes(history[newIndex]), historyIndex: newIndex })
  },

  redo: () => {
    const { history, historyIndex } = get()
    if (historyIndex >= history.length - 1) return
    const newIndex = historyIndex + 1
    set({ nodes: cloneNodes(history[newIndex]), historyIndex: newIndex })
  },

  showRightPanel: false,
  toggleRightPanel: () => set((s) => ({ showRightPanel: !s.showRightPanel })),

  mode: 'agent',
  setMode: (mode) => set({ mode }),

  chatMessages: [
    { id: 1, role: 'bot', text: "Hi! I'm your design agent. How can I help you today?" },
  ],

  sendChat: (text) => {
    const { chatMessages } = get()
    const userMsg = { id: Date.now(), role: 'user', text }
    const botMsg = { id: Date.now() + 1, role: 'bot', text: generateBotResponse(text) }
    set({ chatMessages: [...chatMessages, userMsg, botMsg] })
  },

  toast: null,
  showToast: (message) => {
    set({ toast: message })
    setTimeout(() => set({ toast: null }), 2000)
  },
}))

function generateBotResponse(input) {
  const lower = input.toLowerCase()
  if (lower.includes('logo')) return 'I can help create a logo! Let me set up a Logo & Branding workspace.'
  if (lower.includes('video')) return 'Video Generator is ready. Choose your model and describe what you want.'
  if (lower.includes('image')) return 'Image Generator is ready. Type your prompt!'
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('привет'))
    return 'Hello! Ready to help with your design. What would you like to create?'
  return "I'll work on that. Let me analyze your request."
}
