(() => {
  const STORAGE_KEY = 'pe_sports_hub_apps_v1';

  const SPORTS_EMOJIS = [
    '🏀', '⚽', '🏐', '🏸', '🏓', '🎾', '🏈', '⚾', '🥎',
    '🏃', '🏊', '🚴', '🏋️', '🤸', '🧘', '⏱️', '🏆', '🥇',
    '📋', '📊', '📣', '🩺', '🎯', '👟', '🎽', '🏟️', '💪'
  ];

  const COLOR_PRESETS = [
    { name: 'Electric Blue', value: '#2563eb' },
    { name: 'Court Orange', value: '#ea580c' },
    { name: 'Turf Green', value: '#16a34a' },
    { name: 'Track Red', value: '#dc2626' },
    { name: 'Championship Gold', value: '#d97706' },
    { name: 'Sprint Purple', value: '#7c3aed' },
    { name: 'Pool Teal', value: '#0d9488' },
    { name: 'Coach Slate', value: '#334155' },
    { name: 'Energy Pink', value: '#db2777' }
  ];

  const SAMPLE_APPS = [
    {
      id: 'sample-1',
      name: 'Fitness Assessment',
      description: 'Record beep test, sit-and-reach, and student fitness milestones.',
      url: 'https://docs.google.com/spreadsheets',
      category: 'Fitness & Testing',
      iconType: 'emoji',
      iconValue: '⏱️',
      color: '#2563eb',
      openNewTab: true
    },
    {
      id: 'sample-2',
      name: 'Basketball Playbook',
      description: 'Team drills, offensive sets, and game-day rotation charts.',
      url: 'https://www.google.com',
      category: 'Sports Teams',
      iconType: 'emoji',
      iconValue: '🏀',
      color: '#ea580c',
      openNewTab: true
    },
    {
      id: 'sample-3',
      name: 'PE Lesson Planner',
      description: 'Weekly curriculum plans, warm-ups, and rubric checklists.',
      url: 'https://docs.google.com/document',
      category: 'PE Lessons',
      iconType: 'emoji',
      iconValue: '📋',
      color: '#16a34a',
      openNewTab: true
    },
    {
      id: 'sample-4',
      name: 'Tournament Brackets',
      description: 'Live inter-class & sports day match schedules and scores.',
      url: 'https://challonge.com',
      category: 'Tournaments',
      iconType: 'emoji',
      iconValue: '🏆',
      color: '#d97706',
      openNewTab: true
    },
    {
      id: 'sample-5',
      name: 'Team Attendance',
      description: 'Quick training check-in form and jersey inventory tracker.',
      url: 'https://docs.google.com/forms',
      category: 'Team Admin',
      iconType: 'emoji',
      iconValue: '📣',
      color: '#7c3aed',
      openNewTab: true
    },
    {
      id: 'sample-6',
      name: 'Track & Field Stats',
      description: 'Sprint times, jump distances, and personal best leaderboards.',
      url: 'https://www.google.com',
      category: 'Sports Teams',
      iconType: 'emoji',
      iconValue: '🏃',
      color: '#dc2626',
      openNewTab: true
    }
  ];

  // State
  let apps = loadApps();
  let activeCategory = 'All';
  let searchQuery = '';
  let manageMode = false;

  // Modal form state
  let currentIconMode = 'emoji';
  let selectedEmoji = '🏀';
  let selectedColor = '#2563eb';
  let uploadedImageDataUrl = '';

  // DOM Elements
  const appGrid = document.getElementById('appGrid');
  const categoryTabs = document.getElementById('categoryTabs');
  const searchInput = document.getElementById('searchInput');
  const emptyState = document.getElementById('emptyState');
  const emptyStateText = document.getElementById('emptyStateText');
  const manageModeBtn = document.getElementById('manageModeBtn');
  const manageModeLabel = document.getElementById('manageModeLabel');
  const manageBanner = document.getElementById('manageBanner');
  const addAppBtn = document.getElementById('addAppBtn');
  const emptyAddBtn = document.getElementById('emptyAddBtn');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFileInput = document.getElementById('importFileInput');
  const resetDemoBtn = document.getElementById('resetDemoBtn');

  // Modal Elements
  const modalOverlay = document.getElementById('appModalOverlay');
  const modalTitle = document.getElementById('modalTitle');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const appForm = document.getElementById('appForm');
  const appIdInput = document.getElementById('appIdInput');
  const appNameInput = document.getElementById('appNameInput');
  const appCategoryInput = document.getElementById('appCategoryInput');
  const appUrlInput = document.getElementById('appUrlInput');
  const appDescInput = document.getElementById('appDescInput');
  const openNewTabInput = document.getElementById('openNewTabInput');
  const deleteAppBtn = document.getElementById('deleteAppBtn');

  // Picker & Preview Elements
  const emojiPickerPanel = document.getElementById('emojiPickerPanel');
  const imagePickerPanel = document.getElementById('imagePickerPanel');
  const appImageUrlInput = document.getElementById('appImageUrlInput');
  const appImageFileInput = document.getElementById('appImageFileInput');
  const colorSwatches = document.getElementById('colorSwatches');
  const customColorInput = document.getElementById('customColorInput');
  const previewTile = document.getElementById('previewTile');
  const previewIconContent = document.getElementById('previewIconContent');
  const previewName = document.getElementById('previewName');
  const previewCategory = document.getElementById('previewCategory');
  const toastEl = document.getElementById('toast');

  function loadApps() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn('Could not read localStorage:', err);
    }
    return structuredClone(SAMPLE_APPS);
  }

  function saveApps() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch (err) {
      showToast('Storage full — try using a smaller icon image.');
    }
  }

  function normalizeUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) return '';
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function buildGradient(hex) {
    return `linear-gradient(145deg, ${hex}, ${shadeColor(hex, -22)})`;
  }

  function shadeColor(hex, percent) {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return hex;
    const amt = Math.round(2.55 * percent);
    const r = Math.min(255, Math.max(0, (num >> 16) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
    return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2600);
  }

  // Render Categories
  function renderCategories() {
    const categories = ['All'];
    apps.forEach(app => {
      const cat = (app.category || 'General').trim();
      if (cat && !categories.includes(cat)) categories.push(cat);
    });

    if (!categories.includes(activeCategory)) {
      activeCategory = 'All';
    }

    categoryTabs.innerHTML = '';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-pill' + (cat === activeCategory ? ' active' : '');
      btn.textContent = cat;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(cat === activeCategory));
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategories();
        renderGrid();
      });
      categoryTabs.appendChild(btn);
    });
  }

  // Render App Grid
  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = apps.filter(app => {
      const catMatch = activeCategory === 'All' || (app.category || 'General') === activeCategory;
      const textMatch =
        !q ||
        app.name.toLowerCase().includes(q) ||
        (app.description || '').toLowerCase().includes(q) ||
        (app.category || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    appGrid.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      emptyStateText.textContent = q
        ? `No apps match "${searchQuery}". Try another search or add a new app.`
        : 'Add your first PE or sports team product to start building your hub.';
      return;
    }

    emptyState.classList.add('hidden');

    filtered.forEach(app => {
      const card = document.createElement(manageMode ? 'button' : 'a');
      card.className = 'app-card' + (manageMode ? ' manage-active' : '');

      if (manageMode) {
        card.type = 'button';
        card.addEventListener('click', () => openModal(app));
      } else {
        card.href = normalizeUrl(app.url);
        if (app.openNewTab !== false) {
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
        }
      }

      // Icon tile
      const tile = document.createElement('div');
      tile.className = 'app-icon-tile';
      tile.style.background = buildGradient(app.color || '#2563eb');

      if (app.iconType === 'image' && app.iconValue) {
        const img = document.createElement('img');
        img.src = app.iconValue;
        img.alt = `${app.name} icon`;
        img.onerror = () => {
          tile.textContent = '🏅';
        };
        tile.appendChild(img);
      } else {
        tile.textContent = app.iconValue || '🏅';
      }

      const nameEl = document.createElement('h3');
      nameEl.className = 'app-name';
      nameEl.textContent = app.name;

      const descEl = document.createElement('p');
      descEl.className = 'app-desc';
      descEl.textContent = app.description || 'Click icon to launch app';

      const badgeEl = document.createElement('span');
      badgeEl.className = 'app-badge';
      badgeEl.textContent = app.category || 'General';

      card.append(tile, nameEl, descEl, badgeEl);

      if (manageMode) {
        const editBadge = document.createElement('span');
        editBadge.className = 'card-edit-badge';
        editBadge.title = 'Edit or delete app';
        editBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
        card.appendChild(editBadge);
      }

      appGrid.appendChild(card);
    });

    // Quick "+ Add App" card at the end
    const addCard = document.createElement('button');
    addCard.type = 'button';
    addCard.className = 'app-card add-tile-card';
    addCard.innerHTML = `
      <div class="add-tile-plus">+</div>
      <h3 class="app-name">Add Product</h3>
      <p class="app-desc">Create a new icon shortcut</p>
    `;
    addCard.addEventListener('click', () => openModal(null));
    appGrid.appendChild(addCard);
  }

  // Render Picker Controls
  function initPickers() {
    emojiPickerPanel.innerHTML = '';
    SPORTS_EMOJIS.forEach(emoji => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-option';
      btn.textContent = emoji;
      btn.dataset.emoji = emoji;
      btn.addEventListener('click', () => {
        selectedEmoji = emoji;
        updatePickerSelection();
        updatePreview();
      });
      emojiPickerPanel.appendChild(btn);
    });

    colorSwatches.innerHTML = '';
    COLOR_PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch';
      btn.title = preset.name;
      btn.style.background = buildGradient(preset.value);
      btn.dataset.color = preset.value;
      btn.addEventListener('click', () => {
        selectedColor = preset.value;
        customColorInput.value = preset.value;
        updatePickerSelection();
        updatePreview();
      });
      colorSwatches.appendChild(btn);
    });

    document.querySelectorAll('.mini-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        setIconMode(tab.dataset.iconMode);
      });
    });
  }

  function setIconMode(mode) {
    currentIconMode = mode;
    document.querySelectorAll('.mini-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.iconMode === mode);
    });
    emojiPickerPanel.classList.toggle('hidden', mode !== 'emoji');
    imagePickerPanel.classList.toggle('hidden', mode !== 'image');
    updatePreview();
  }

  function updatePickerSelection() {
    emojiPickerPanel.querySelectorAll('.emoji-option').forEach(el => {
      el.classList.toggle('selected', el.dataset.emoji === selectedEmoji);
    });
    colorSwatches.querySelectorAll('.color-swatch').forEach(el => {
      el.classList.toggle('selected', el.dataset.color.toLowerCase() === selectedColor.toLowerCase());
    });
  }

  function updatePreview() {
    previewName.textContent = appNameInput.value.trim() || 'New Product App';
    previewCategory.textContent = appCategoryInput.value.trim() || 'PE Lessons';
    previewTile.style.background = buildGradient(selectedColor);

    if (currentIconMode === 'image') {
      const imgSrc = uploadedImageDataUrl || appImageUrlInput.value.trim();
      if (imgSrc) {
        previewIconContent.innerHTML = '';
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = 'Icon preview';
        previewIconContent.appendChild(img);
        return;
      }
    }
    previewIconContent.textContent = selectedEmoji;
  }

  // Modal Open / Close
  function openModal(app) {
    const isEdit = Boolean(app);
    modalTitle.textContent = isEdit ? 'Edit Product App' : 'Add New Product App';
    deleteAppBtn.classList.toggle('hidden', !isEdit);

    appIdInput.value = isEdit ? app.id : '';
    appNameInput.value = isEdit ? app.name : '';
    appCategoryInput.value = isEdit ? (app.category || '') : (activeCategory !== 'All' ? activeCategory : 'PE Lessons');
    appUrlInput.value = isEdit ? app.url : '';
    appDescInput.value = isEdit ? (app.description || '') : '';
    openNewTabInput.checked = isEdit ? app.openNewTab !== false : true;

    selectedColor = (isEdit && app.color) ? app.color : '#2563eb';
    customColorInput.value = selectedColor;

    if (isEdit && app.iconType === 'image' && app.iconValue) {
      uploadedImageDataUrl = app.iconValue.startsWith('data:') ? app.iconValue : '';
      appImageUrlInput.value = app.iconValue.startsWith('data:') ? '' : app.iconValue;
      selectedEmoji = '🏀';
      setIconMode('image');
    } else {
      uploadedImageDataUrl = '';
      appImageUrlInput.value = '';
      selectedEmoji = (isEdit && app.iconValue) ? app.iconValue : '🏀';
      setIconMode('emoji');
    }

    updatePickerSelection();
    updatePreview();
    modalOverlay.classList.remove('hidden');
    appNameInput.focus();
  }

  function closeModal() {
    modalOverlay.classList.add('hidden');
    appImageFileInput.value = '';
  }

  // Event Listeners
  manageModeBtn.addEventListener('click', () => {
    manageMode = !manageMode;
    manageModeBtn.classList.toggle('active', manageMode);
    manageModeLabel.textContent = manageMode ? 'Done' : 'Manage';
    manageBanner.classList.toggle('hidden', !manageMode);
    renderGrid();
  });

  addAppBtn.addEventListener('click', () => openModal(null));
  emptyAddBtn.addEventListener('click', () => openModal(null));
  closeModalBtn.addEventListener('click', closeModal);
  cancelModalBtn.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalOverlay.classList.contains('hidden')) {
      closeModal();
    }
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  appNameInput.addEventListener('input', updatePreview);
  appCategoryInput.addEventListener('input', updatePreview);
  appImageUrlInput.addEventListener('input', () => {
    uploadedImageDataUrl = '';
    updatePreview();
  });

  customColorInput.addEventListener('input', (e) => {
    selectedColor = e.target.value;
    updatePickerSelection();
    updatePreview();
  });

  appImageFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Resize to a crisp 180x180 icon to keep localStorage lightweight
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        uploadedImageDataUrl = canvas.toDataURL('image/png', 0.85);
        appImageUrlInput.value = '';
        updatePreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  appForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = appIdInput.value;
    const name = appNameInput.value.trim();
    const url = normalizeUrl(appUrlInput.value);
    if (!name || !url) return;

    const category = appCategoryInput.value.trim() || 'General';
    const description = appDescInput.value.trim();
    const imageVal = uploadedImageDataUrl || appImageUrlInput.value.trim();
    const useImage = currentIconMode === 'image' && Boolean(imageVal);

    const payload = {
      id: id || `app-${Date.now()}`,
      name,
      url,
      category,
      description,
      iconType: useImage ? 'image' : 'emoji',
      iconValue: useImage ? imageVal : selectedEmoji,
      color: selectedColor,
      openNewTab: openNewTabInput.checked
    };

    if (id) {
      const idx = apps.findIndex(a => a.id === id);
      if (idx !== -1) apps[idx] = payload;
      showToast(`Updated "${name}"`);
    } else {
      apps.push(payload);
      showToast(`Added "${name}" to your hub`);
    }

    saveApps();
    renderCategories();
    renderGrid();
    closeModal();
  });

  deleteAppBtn.addEventListener('click', () => {
    const id = appIdInput.value;
    const target = apps.find(a => a.id === id);
    if (!target) return;
    apps = apps.filter(a => a.id !== id);
    saveApps();
    renderCategories();
    renderGrid();
    closeModal();
    showToast(`Removed "${target.name}"`);
  });

  // Export / Import / Reset
  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(apps, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pe-sports-hub-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Hub backup exported');
  });

  importBtn.addEventListener('click', () => importFileInput.click());

  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error('Invalid format');
        apps = parsed;
        saveApps();
        renderCategories();
        renderGrid();
        showToast(`Imported ${apps.length} apps`);
      } catch {
        showToast('Invalid JSON backup file');
      }
      importFileInput.value = '';
    };
    reader.readAsText(file);
  });

  resetDemoBtn.addEventListener('click', () => {
    apps = structuredClone(SAMPLE_APPS);
    saveApps();
    renderCategories();
    renderGrid();
    showToast('Sample PE & sports apps restored');
  });

  // Initial Render
  initPickers();
  renderCategories();
  renderGrid();
})();
