(() => {
  const STORAGE_KEY = 'pe_sports_hub_apps_zh_v1';
  const PASSCODE_KEY = 'pe_sports_hub_teacher_passcode_v1';
  const SESSION_UNLOCK_KEY = 'pe_sports_hub_unlocked_session';
  const LOCAL_UNLOCK_KEY = 'pe_sports_hub_unlocked_device';
  const DEFAULT_PASSCODE = '2026';

  const SPORTS_EMOJIS = [
    '🏀', '⚽', '🏐', '🏸', '🏓', '🎾', '🏈', '⚾', '🥎',
    '🏃', '🏊', '🚴', '🏋️', '🤸', '🧘', '⏱️', '🏆', '🥇',
    '📋', '📊', '📣', '🩺', '🎯', '👟', '🎽', '🏟️', '💪'
  ];

  const COLOR_PRESETS = [
    { name: '亮藍', value: '#2563eb' },
    { name: '球場橙', value: '#ea580c' },
    { name: '草地綠', value: '#16a34a' },
    { name: '跑道紅', value: '#dc2626' },
    { name: '冠軍金', value: '#d97706' },
    { name: '衝刺紫', value: '#7c3aed' },
    { name: '泳池青', value: '#0d9488' },
    { name: '教練灰', value: '#334155' },
    { name: '活力粉', value: '#db2777' }
  ];

  const SAMPLE_APPS = [
    {
      id: 'sample-1',
      name: '體適能測試記錄',
      description: '記錄耐力跑、坐位體前屈及學生體適能評估數據。',
      url: 'https://docs.google.com/spreadsheets',
      category: '體適能測試',
      iconType: 'emoji',
      iconValue: '⏱️',
      color: '#2563eb',
      openNewTab: true
    },
    {
      id: 'sample-2',
      name: '籃球校隊戰術板',
      description: '校隊訓練教案、進攻戰術及比賽輪換安排。',
      url: 'https://www.google.com',
      category: '校隊訓練',
      iconType: 'emoji',
      iconValue: '🏀',
      color: '#ea580c',
      openNewTab: true
    },
    {
      id: 'sample-3',
      name: '體育科教學進度',
      description: '每週課程計劃、熱身活動及技能評分準則。',
      url: 'https://docs.google.com/document',
      category: '體育科教學',
      iconType: 'emoji',
      iconValue: '📋',
      color: '#16a34a',
      openNewTab: true
    },
    {
      id: 'sample-4',
      name: '陸運會及賽事編排',
      description: '班際及校際比賽賽程表、對賽表及即時成績。',
      url: 'https://challonge.com',
      category: '賽事管理',
      iconType: 'emoji',
      iconValue: '🏆',
      color: '#d97706',
      openNewTab: true
    },
    {
      id: 'sample-5',
      name: '校隊點名及隊務',
      description: '快速訓練點名表、球衣借還及器材清單。',
      url: 'https://docs.google.com/forms',
      category: '隊務行政',
      iconType: 'emoji',
      iconValue: '📣',
      color: '#7c3aed',
      openNewTab: true
    },
    {
      id: 'sample-6',
      name: '田徑成績統計',
      description: '短跑時間、跳遠距離及校隊個人最佳紀錄。',
      url: 'https://www.google.com',
      category: '校隊訓練',
      iconType: 'emoji',
      iconValue: '🏃',
      color: '#dc2626',
      openNewTab: true
    }
  ];

  // State
  let apps = loadApps();
  let activeCategory = '全部';
  let searchQuery = '';
  let manageMode = false;

  // Modal form state
  let currentIconMode = 'emoji';
  let selectedEmoji = '🏀';
  let selectedColor = '#2563eb';
  let uploadedImageDataUrl = '';

  // Lock Elements
  const teacherLockOverlay = document.getElementById('teacherLockOverlay');
  const unlockForm = document.getElementById('unlockForm');
  const passcodeInput = document.getElementById('passcodeInput');
  const rememberDeviceInput = document.getElementById('rememberDeviceInput');
  const lockError = document.getElementById('lockError');
  const lockHubBtn = document.getElementById('lockHubBtn');

  // Change Passcode Modal Elements
  const changePasscodeBtn = document.getElementById('changePasscodeBtn');
  const passcodeModalOverlay = document.getElementById('passcodeModalOverlay');
  const closePasscodeModalBtn = document.getElementById('closePasscodeModalBtn');
  const cancelPasscodeModalBtn = document.getElementById('cancelPasscodeModalBtn');
  const passcodeForm = document.getElementById('passcodeForm');
  const newPasscodeInput = document.getElementById('newPasscodeInput');
  const confirmPasscodeInput = document.getElementById('confirmPasscodeInput');
  const passcodeFormError = document.getElementById('passcodeFormError');

  // Main DOM Elements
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

  // App Modal Elements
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

  // Teacher Passcode Logic
  function getStoredPasscode() {
    return localStorage.getItem(PASSCODE_KEY) || DEFAULT_PASSCODE;
  }

  function isUnlocked() {
    return (
      sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1' ||
      localStorage.getItem(LOCAL_UNLOCK_KEY) === '1'
    );
  }

  function updateLockUI() {
    if (isUnlocked()) {
      teacherLockOverlay.classList.add('hidden');
    } else {
      teacherLockOverlay.classList.remove('hidden');
      passcodeInput.value = '';
      lockError.classList.add('hidden');
      setTimeout(() => passcodeInput.focus(), 50);
    }
  }

  unlockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = passcodeInput.value.trim();
    if (entered === getStoredPasscode()) {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      if (rememberDeviceInput.checked) {
        localStorage.setItem(LOCAL_UNLOCK_KEY, '1');
      }
      lockError.classList.add('hidden');
      updateLockUI();
      showToast('歡迎回來，老師！');
    } else {
      lockError.classList.remove('hidden');
      passcodeInput.select();
    }
  });

  lockHubBtn.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    localStorage.removeItem(LOCAL_UNLOCK_KEY);
    if (manageMode) {
      manageMode = false;
      manageModeBtn.classList.remove('active');
      manageModeLabel.textContent = '管理';
      manageBanner.classList.add('hidden');
      renderGrid();
    }
    updateLockUI();
  });

  // Change Passcode Modal
  function openPasscodeModal() {
    newPasscodeInput.value = '';
    confirmPasscodeInput.value = '';
    passcodeFormError.classList.add('hidden');
    passcodeModalOverlay.classList.remove('hidden');
    newPasscodeInput.focus();
  }

  function closePasscodeModal() {
    passcodeModalOverlay.classList.add('hidden');
  }

  changePasscodeBtn.addEventListener('click', openPasscodeModal);
  closePasscodeModalBtn.addEventListener('click', closePasscodeModal);
  cancelPasscodeModalBtn.addEventListener('click', closePasscodeModal);
  passcodeModalOverlay.addEventListener('click', (e) => {
    if (e.target === passcodeModalOverlay) closePasscodeModal();
  });

  passcodeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nextCode = newPasscodeInput.value.trim();
    const confirmCode = confirmPasscodeInput.value.trim();
    if (nextCode.length < 4) {
      passcodeFormError.textContent = '密碼長度至少需要 4 個字元。';
      passcodeFormError.classList.remove('hidden');
      return;
    }
    if (nextCode !== confirmCode) {
      passcodeFormError.textContent = '兩次輸入的密碼不一致。';
      passcodeFormError.classList.remove('hidden');
      return;
    }
    localStorage.setItem(PASSCODE_KEY, nextCode);
    closePasscodeModal();
    showToast('教師密碼已更新');
  });

  // Apps Data Persistence
  function loadApps() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn('無法讀取本機儲存資料:', err);
    }
    return structuredClone(SAMPLE_APPS);
  }

  function saveApps() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch (err) {
      showToast('儲存空間已滿，請改用較小的圖示圖片。');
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
    const categories = ['全部'];
    apps.forEach(app => {
      const cat = (app.category || '一般').trim();
      if (cat && !categories.includes(cat)) categories.push(cat);
    });

    if (!categories.includes(activeCategory)) {
      activeCategory = '全部';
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
      const catMatch = activeCategory === '全部' || (app.category || '一般') === activeCategory;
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
        ? `找不到符合「${searchQuery}」的應用程式，請嘗試其他關鍵字或新增應用。`
        : '新增你的第一個體育科或校隊自製產品，建立專屬啟動中心。';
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
        img.alt = `${app.name} 圖示`;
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
      descEl.textContent = app.description || '點擊圖示立即開啟應用程式';

      const badgeEl = document.createElement('span');
      badgeEl.className = 'app-badge';
      badgeEl.textContent = app.category || '一般';

      card.append(tile, nameEl, descEl, badgeEl);

      if (manageMode) {
        const editBadge = document.createElement('span');
        editBadge.className = 'card-edit-badge';
        editBadge.title = '編輯或刪除應用程式';
        editBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
        card.appendChild(editBadge);
      }

      appGrid.appendChild(card);
    });

    // Quick "+ 新增產品" card at the end
    const addCard = document.createElement('button');
    addCard.type = 'button';
    addCard.className = 'app-card add-tile-card';
    addCard.innerHTML = `
      <div class="add-tile-plus">+</div>
      <h3 class="app-name">新增產品</h3>
      <p class="app-desc">建立新的應用程式圖示捷徑</p>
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
    previewName.textContent = appNameInput.value.trim() || '新產品應用程式';
    previewCategory.textContent = appCategoryInput.value.trim() || '體育科教學';
    previewTile.style.background = buildGradient(selectedColor);

    if (currentIconMode === 'image') {
      const imgSrc = uploadedImageDataUrl || appImageUrlInput.value.trim();
      if (imgSrc) {
        previewIconContent.innerHTML = '';
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = '圖示預覽';
        previewIconContent.appendChild(img);
        return;
      }
    }
    previewIconContent.textContent = selectedEmoji;
  }

  // App Modal Open / Close
  function openModal(app) {
    const isEdit = Boolean(app);
    modalTitle.textContent = isEdit ? '編輯產品應用程式' : '新增產品應用程式';
    deleteAppBtn.classList.toggle('hidden', !isEdit);

    appIdInput.value = isEdit ? app.id : '';
    appNameInput.value = isEdit ? app.name : '';
    appCategoryInput.value = isEdit ? (app.category || '') : (activeCategory !== '全部' ? activeCategory : '體育科教學');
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
    manageModeLabel.textContent = manageMode ? '完成' : '管理';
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
    if (e.key === 'Escape') {
      if (!modalOverlay.classList.contains('hidden')) closeModal();
      if (!passcodeModalOverlay.classList.contains('hidden')) closePasscodeModal();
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

    const category = appCategoryInput.value.trim() || '一般';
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
      showToast(`已更新「${name}」`);
    } else {
      apps.push(payload);
      showToast(`已新增「${name}」`);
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
    showToast(`已移除「${target.name}」`);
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
    showToast('已匯出備份檔案');
  });

  importBtn.addEventListener('click', () => importFileInput.click());

  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error('格式無效');
        apps = parsed;
        saveApps();
        renderCategories();
        renderGrid();
        showToast(`已匯入 ${apps.length} 個應用程式`);
      } catch {
        showToast('備份檔案格式不正確');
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
    showToast('已重設為預設範例應用程式');
  });

  // Initial Render
  initPickers();
  renderCategories();
  renderGrid();
  updateLockUI();
})();
