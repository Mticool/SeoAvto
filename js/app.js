/* ============================================
   Lovart Design Agent Platform - JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ============================================
  // State
  // ============================================
  let zoomLevel = 25;
  let selectedElement = null;
  let activeSubmenu = null;

  // ============================================
  // DOM References
  // ============================================
  const zoomValue = document.getElementById('zoomValue');
  const zoomIn = document.getElementById('zoomIn');
  const zoomOut = document.getElementById('zoomOut');
  const canvasContainer = document.getElementById('canvasContainer');
  const logoMenu = document.getElementById('logoMenu');
  const logoDropdown = document.getElementById('logoDropdown');
  const historyBtn = document.getElementById('historyBtn');
  const filesBtn = document.getElementById('filesBtn');
  const historyPanel = document.getElementById('historyPanel');
  const filesPanel = document.getElementById('filesPanel');
  const layersPanel = document.getElementById('layersPanel');
  const layersClose = document.getElementById('layersClose');
  const promoClose = document.getElementById('promoClose');
  const chatInput = document.getElementById('chatInput');
  const chatSend = document.getElementById('chatSend');
  const chatMessages = document.getElementById('chatMessages');
  const brushSizeSlider = document.getElementById('brushSizeSlider');
  const brushOpacitySlider = document.getElementById('brushOpacitySlider');
  const brushSize = document.getElementById('brushSize');
  const brushOpacity = document.getElementById('brushOpacity');

  // ============================================
  // Zoom Controls
  // ============================================
  function updateZoom() {
    zoomValue.textContent = zoomLevel + '%';
    const scale = zoomLevel / 100;
    canvasContainer.style.transform = `scale(${scale})`;
    canvasContainer.style.transformOrigin = 'top left';
  }

  zoomIn.addEventListener('click', () => {
    if (zoomLevel < 200) {
      zoomLevel = Math.min(200, zoomLevel + 5);
      updateZoom();
    }
  });

  zoomOut.addEventListener('click', () => {
    if (zoomLevel > 10) {
      zoomLevel = Math.max(10, zoomLevel - 5);
      updateZoom();
    }
  });

  // ============================================
  // Logo Dropdown Menu
  // ============================================
  logoMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    closeAllMenus();
    logoDropdown.classList.toggle('active');
  });

  // Logo dropdown actions
  logoDropdown.addEventListener('click', (e) => {
    const item = e.target.closest('.dropdown-item');
    if (!item) return;

    const text = item.querySelector('span:first-child').textContent;

    switch (text) {
      case 'Undo':
        // Placeholder
        showToast('Undo');
        break;
      case 'Redo':
        showToast('Redo');
        break;
      case 'Duplicate Selection':
        if (selectedElement) {
          showToast('Duplicated!');
        }
        break;
      case 'Zoom to Fit':
        zoomLevel = 25;
        updateZoom();
        break;
      case 'Zoom In':
        zoomLevel = Math.min(200, zoomLevel + 5);
        updateZoom();
        break;
      case 'Zoom Out':
        zoomLevel = Math.max(10, zoomLevel - 5);
        updateZoom();
        break;
      case 'New Project':
        showToast('New Project created');
        break;
      case 'Delete Project':
        if (confirm('Are you sure you want to delete this project?')) {
          showToast('Project deleted');
        }
        break;
    }

    logoDropdown.classList.remove('active');
  });

  // ============================================
  // Left Toolbar
  // ============================================
  const toolItems = document.querySelectorAll('.tool-item');

  toolItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const tool = item.dataset.tool;

      // Handle submenu tools
      const submenu = item.querySelector('.tool-submenu');
      if (submenu) {
        closeAllMenus();
        if (activeSubmenu === submenu) {
          activeSubmenu = null;
          return;
        }
        submenu.classList.add('active');
        activeSubmenu = submenu;
      }

      // Set active tool
      toolItems.forEach(t => t.classList.remove('active'));
      item.classList.add('active');

      // Handle layers panel
      if (tool === 'layers' || tool === 'frames') {
        layersPanel.classList.toggle('active');
      } else {
        layersPanel.classList.remove('active');
      }
    });
  });

  // ============================================
  // Brush Sliders
  // ============================================
  if (brushSizeSlider) {
    brushSizeSlider.addEventListener('input', (e) => {
      brushSize.textContent = e.target.value;
    });
  }

  if (brushOpacitySlider) {
    brushOpacitySlider.addEventListener('input', (e) => {
      brushOpacity.textContent = e.target.value;
    });
  }

  // ============================================
  // Canvas Element Selection
  // ============================================
  const canvasElements = document.querySelectorAll('.canvas-element');

  canvasElements.forEach(el => {
    // Add selection handles
    const handles = document.createElement('div');
    handles.className = 'selection-handles';
    handles.innerHTML = `
      <div class="resize-handle top-left"></div>
      <div class="resize-handle top-right"></div>
      <div class="resize-handle bottom-left"></div>
      <div class="resize-handle bottom-right"></div>
    `;
    el.appendChild(handles);

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      canvasElements.forEach(ce => ce.classList.remove('selected'));
      el.classList.add('selected');
      selectedElement = el;

      // Highlight corresponding layer
      document.querySelectorAll('.layer-item').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.element === el.id) {
          li.classList.add('active');
        }
      });
    });
  });

  // Deselect on canvas click
  document.querySelector('.canvas-area').addEventListener('click', (e) => {
    if (e.target.closest('.canvas-element')) return;
    canvasElements.forEach(ce => ce.classList.remove('selected'));
    selectedElement = null;
    document.querySelectorAll('.layer-item').forEach(li => li.classList.remove('active'));
  });

  // ============================================
  // Layers Panel
  // ============================================
  if (layersClose) {
    layersClose.addEventListener('click', () => {
      layersPanel.classList.remove('active');
    });
  }

  document.querySelectorAll('.layer-item').forEach(item => {
    item.addEventListener('click', () => {
      const elementId = item.dataset.element;
      const element = document.getElementById(elementId);

      if (element) {
        canvasElements.forEach(ce => ce.classList.remove('selected'));
        element.classList.add('selected');
        selectedElement = element;

        document.querySelectorAll('.layer-item').forEach(li => li.classList.remove('active'));
        item.classList.add('active');

        // Scroll element into view
        element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }
    });
  });

  // ============================================
  // Custom Select Dropdowns (Model, Ratio, Duration)
  // ============================================
  const ctrlSelects = document.querySelectorAll('.ctrl-select');

  ctrlSelects.forEach(select => {
    select.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = select.querySelector('.select-dropdown');
      const isActive = dropdown.classList.contains('active');

      // Close all dropdowns first
      document.querySelectorAll('.select-dropdown').forEach(d => d.classList.remove('active'));

      if (!isActive) {
        dropdown.classList.add('active');
      }
    });
  });

  // Handle option selection
  document.querySelectorAll('.select-option').forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = option.closest('.select-dropdown');
      const select = option.closest('.ctrl-select');
      const valueSpan = select.querySelector('.select-value');

      // Update active state
      dropdown.querySelectorAll('.select-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');

      // Update displayed value
      valueSpan.textContent = option.dataset.value;

      // Close dropdown
      dropdown.classList.remove('active');
    });
  });

  // ============================================
  // Mode Tabs (Agent, Image Gen, Video Gen)
  // ============================================
  const modeTabs = document.querySelectorAll('.mode-tab');

  modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      modeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      showToast(`Mode: ${tab.dataset.mode}`);
    });
  });

  // ============================================
  // Control Buttons (Frames, Motion Control)
  // ============================================
  document.querySelectorAll('.ctrl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
    });
  });

  // ============================================
  // History & Files Panels
  // ============================================
  historyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    filesPanel.classList.remove('active');
    historyPanel.classList.toggle('active');
  });

  filesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    historyPanel.classList.remove('active');
    filesPanel.classList.toggle('active');
  });

  document.querySelectorAll('.overlay-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const panelId = btn.dataset.close;
      document.getElementById(panelId).classList.remove('active');
    });
  });

  // ============================================
  // Promo Banner Close
  // ============================================
  if (promoClose) {
    promoClose.addEventListener('click', () => {
      promoClose.closest('.promo-banner').style.display = 'none';
    });
  }

  // ============================================
  // Agent Chat
  // ============================================
  function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-message user';
    userMsg.innerHTML = `<div class="message-content"><p>${escapeHtml(text)}</p></div>`;
    chatMessages.appendChild(userMsg);

    chatInput.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Simulate bot response
    setTimeout(() => {
      const botMsg = document.createElement('div');
      botMsg.className = 'chat-message bot';
      botMsg.innerHTML = `
        <div class="bot-avatar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#4F46E5"/><path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="#fff"/><circle cx="15" cy="10" r="1" fill="#fff"/></svg>
        </div>
        <div class="message-content">
          <p>${generateBotResponse(text)}</p>
        </div>
      `;
      chatMessages.appendChild(botMsg);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 800);
  }

  function generateBotResponse(input) {
    const lower = input.toLowerCase();
    if (lower.includes('logo')) {
      return 'I can help you create a logo! Let me set up a Logo & Branding workspace for you.';
    }
    if (lower.includes('video')) {
      return 'Sure! I\'ve prepared the Video Generator. Choose your model and settings, then describe what you want to create.';
    }
    if (lower.includes('image')) {
      return 'The Image Generator is ready. Just type your prompt and I\'ll generate an image for you!';
    }
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('привет')) {
      return 'Hello! I\'m ready to help with your design project. What would you like to create?';
    }
    return 'I\'ll work on that for you. Let me analyze your request and prepare the best approach.';
  }

  chatSend.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // ============================================
  // Skill Cards
  // ============================================
  document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('click', () => {
      const skillName = card.querySelector('span').textContent;
      showToast(`Opening: ${skillName}`);
    });
  });

  // ============================================
  // Settings Button
  // ============================================
  document.getElementById('settingsBtn').addEventListener('click', () => {
    showToast('Settings');
  });

  // ============================================
  // Share Button
  // ============================================
  document.getElementById('shareBtn').addEventListener('click', () => {
    showToast('Share dialog opened');
  });

  // ============================================
  // Keyboard Shortcuts
  // ============================================
  document.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
      return;
    }

    switch (e.key.toLowerCase()) {
      case 'v':
        activateTool('select');
        break;
      case 'r':
        activateTool('shapes');
        break;
      case 't':
        activateTool('text');
        break;
      case 'p':
        activateTool('pencil');
        break;
      case 'delete':
      case 'backspace':
        if (selectedElement) {
          showToast('Element deleted');
        }
        break;
    }

    // Ctrl shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'z':
          e.preventDefault();
          showToast(e.shiftKey ? 'Redo' : 'Undo');
          break;
        case 'd':
          e.preventDefault();
          if (selectedElement) {
            showToast('Duplicated!');
          }
          break;
        case '=':
        case '+':
          e.preventDefault();
          zoomLevel = Math.min(200, zoomLevel + 5);
          updateZoom();
          break;
        case '-':
          e.preventDefault();
          zoomLevel = Math.max(10, zoomLevel - 5);
          updateZoom();
          break;
      }
    }
  });

  function activateTool(toolName) {
    toolItems.forEach(t => {
      t.classList.remove('active');
      if (t.dataset.tool === toolName) {
        t.classList.add('active');
      }
    });
  }

  // ============================================
  // Generate Button
  // ============================================
  document.querySelector('.generate-btn').addEventListener('click', () => {
    const prompt = document.getElementById('videoPrompt').value.trim();
    if (prompt) {
      showToast('Generating video...');
      // Simulate generation animation
      const playBtn = document.querySelector('.video-gen-landscape .play-button');
      if (playBtn) {
        playBtn.style.opacity = '0.5';
        setTimeout(() => {
          playBtn.style.opacity = '1';
          showToast('Video generated!');
        }, 2000);
      }
    } else {
      showToast('Please enter a prompt');
    }
  });

  // ============================================
  // Close menus on outside click
  // ============================================
  function closeAllMenus() {
    logoDropdown.classList.remove('active');
    document.querySelectorAll('.tool-submenu').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.select-dropdown').forEach(d => d.classList.remove('active'));
    activeSubmenu = null;
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.logo') && !e.target.closest('.logo-dropdown')) {
      logoDropdown.classList.remove('active');
    }
    if (!e.target.closest('.tool-item')) {
      document.querySelectorAll('.tool-submenu').forEach(s => s.classList.remove('active'));
      activeSubmenu = null;
    }
    if (!e.target.closest('.ctrl-select')) {
      document.querySelectorAll('.select-dropdown').forEach(d => d.classList.remove('active'));
    }
    if (!e.target.closest('.overlay-panel') && !e.target.closest('.topbar-btn')) {
      historyPanel.classList.remove('active');
      filesPanel.classList.remove('active');
    }
  });

  // ============================================
  // Toast Notifications
  // ============================================
  function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #1a1a2e;
      color: white;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      z-index: 9999;
      animation: toastIn 0.3s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  // Add toast animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastIn {
      from { opacity: 0; transform: translateX(-50%) translateY(10px); }
      to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
  `;
  document.head.appendChild(style);

  // ============================================
  // Utility
  // ============================================
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ============================================
  // Initialize
  // ============================================
  updateZoom();
});
