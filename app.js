/* =============================================
   ARCHBOARD — app.js
   Feed masonry, moodboard editor, local storage
   ============================================= */

// ── DATA ──────────────────────────────────────
const PINS = [
  { id: 1,  title: 'Sala — concreto + madeira',   tags: ['minimalismo', 'todos'], height: 180, gradient: 'linear-gradient(150deg,#C9C7BD 0%,#5F5D58 100%)' },
  { id: 2,  title: 'Suite biofílica',              tags: ['biofilico', 'todos'],   height: 140, gradient: 'linear-gradient(135deg,#8EC2A3 0%,#1A5235 100%)' },
  { id: 3,  title: 'Cozinha japandi',              tags: ['japandi', 'todos'],     height: 160, gradient: 'linear-gradient(140deg,#D9D6C8 0%,#6B6860 100%)' },
  { id: 4,  title: 'Terraço — revestimento ocre',  tags: ['todos'],                height: 120, gradient: 'linear-gradient(135deg,#D4A07A 0%,#7A3E1C 100%)' },
  { id: 5,  title: 'Banheiro brutalismo suave',    tags: ['brutalismo', 'todos'],  height: 200, gradient: 'linear-gradient(160deg,#A8A9A0 0%,#2E2E2B 100%)' },
  { id: 6,  title: 'Living escandinavo',           tags: ['escandinavo', 'todos'], height: 150, gradient: 'linear-gradient(135deg,#E8E4DC 0%,#8F8D85 100%)' },
  { id: 7,  title: 'Detalhe Art Déco — dourado',   tags: ['art-deco', 'todos'],    height: 130, gradient: 'linear-gradient(135deg,#CDB97B 0%,#5C4A1A 100%)' },
  { id: 8,  title: 'Varanda com jardim vertical',  tags: ['biofilico', 'todos'],   height: 170, gradient: 'linear-gradient(135deg,#A4CC8A 0%,#2D5419 100%)' },
  { id: 9,  title: 'Quarto japandi — palha + linho',tags: ['japandi', 'todos'],    height: 155, gradient: 'linear-gradient(140deg,#D8CDB5 0%,#7A6A50 100%)' },
  { id: 10, title: 'Hall — pedra basalto',         tags: ['brutalismo', 'todos'],  height: 140, gradient: 'linear-gradient(160deg,#787874 0%,#1E1E1C 100%)' },
  { id: 11, title: 'Sala de jantar escandinava',   tags: ['escandinavo', 'todos'], height: 165, gradient: 'linear-gradient(135deg,#EDE8DF 0%,#A09E98 100%)' },
  { id: 12, title: 'Lustre Art Déco — latão',      tags: ['art-deco', 'todos'],    height: 130, gradient: 'linear-gradient(140deg,#C8A84B 0%,#3D2E06 100%)' },
];

// Paletas para o moodboard
const BOARD_PALETTES = {
  1:  ['#C9C7BD','#5F5D58','#3E3C38','#8C8B84','#D4CFC5'],
  2:  ['#8EC2A3','#1A5235','#A8D4BC','#2F6140','#C0DDD0'],
  3:  ['#D9D6C8','#6B6860','#B0AFA9','#3E3C38','#E8E4DC'],
  4:  ['#D4A07A','#7A3E1C','#ECC9A4','#A06040','#F5E4D1'],
  5:  ['#A8A9A0','#2E2E2B','#C8C9C2','#1E1E1C','#E0E0DA'],
  6:  ['#E8E4DC','#8F8D85','#F2EEE6','#3E3C38','#B5B3AB'],
  7:  ['#CDB97B','#5C4A1A','#E8D8A8','#8C6E2C','#F0E8CC'],
  8:  ['#A4CC8A','#2D5419','#C4DEB2','#4A7830','#E0EDD8'],
  9:  ['#D8CDB5','#7A6A50','#EAE0CC','#A09070','#F0EAE0'],
  10: ['#787874','#1E1E1C','#A8A8A4','#3E3C38','#C8C8C4'],
  11: ['#EDE8DF','#A09E98','#F2EEE6','#6B6860','#C8C4BC'],
  12: ['#C8A84B','#3D2E06','#E0C870','#8C6820','#F0E0A0'],
};

// ── STATE ─────────────────────────────────────
let savedPins = JSON.parse(localStorage.getItem('archboard_saved') || '[]');
let boardItems = JSON.parse(localStorage.getItem('archboard_board') || '[]');
let currentFilter = 'todos';

// ── FEED ──────────────────────────────────────
function renderFeed(filter) {
  const grid = document.getElementById('masonry-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const pins = PINS.filter(p => p.tags.includes(filter));
  let adInserted = false;

  pins.forEach((pin, i) => {
    // Insert ad slot every 8 cards
    if (i === 6 && !adInserted) {
      adInserted = true;
      const adDiv = document.createElement('div');
      adDiv.className = 'pin-ad-slot ad-slot';
      adDiv.id = 'ad-infeed-' + i;
      adDiv.innerHTML = '<span style="font-size:10px;color:#B0AFA9;text-transform:uppercase;letter-spacing:.08em;">Espaço publicitário</span>';
      /* AdSense in-feed placeholder:
      adDiv.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXX"
        data-ad-slot="XXXXXXXXXX" data-ad-format="fluid" data-ad-layout="in-article"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});<\/script>`;
      */
      grid.appendChild(adDiv);
    }

    const isSaved = savedPins.includes(pin.id);
    const card = document.createElement('div');
    card.className = 'pin-card';
    card.dataset.id = pin.id;
    card.innerHTML = `
      <div class="pin-img" style="height:${pin.height}px;background:${pin.gradient};"></div>
      <div class="pin-info">
        <div class="pin-title">${pin.title}</div>
        <div class="pin-tags">
          ${pin.tags.filter(t => t !== 'todos').map(t => `<span class="pin-tag">${t}</span>`).join('')}
        </div>
      </div>
      <button class="pin-save-btn" onclick="toggleSave(event, ${pin.id})">${isSaved ? '✓ Salvo' : '+ Salvar'}</button>
    `;
    grid.appendChild(card);
  });

  if (pins.length === 0) {
    grid.innerHTML = '<p style="color:var(--c-stone-mid);font-size:14px;padding:2rem 0;">Nenhuma referência encontrada para este filtro.</p>';
  }
}

function filterFeed(btn, filter) {
  document.querySelectorAll('.filter-tag').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = filter;
  renderFeed(filter);
}

function toggleSave(e, id) {
  e.stopPropagation();
  const btn = e.currentTarget;
  if (savedPins.includes(id)) {
    savedPins = savedPins.filter(s => s !== id);
    btn.textContent = '+ Salvar';
  } else {
    savedPins.push(id);
    btn.textContent = '✓ Salvo';
  }
  localStorage.setItem('archboard_saved', JSON.stringify(savedPins));
  renderLibrary();
}

// ── MOODBOARD ─────────────────────────────────
function renderLibrary() {
  const lib = document.getElementById('library-grid');
  if (!lib) return;

  const toShow = savedPins.length > 0
    ? PINS.filter(p => savedPins.includes(p.id))
    : PINS.slice(0, 6);

  lib.innerHTML = '';
  toShow.forEach(pin => {
    const item = document.createElement('div');
    item.className = 'lib-item';
    item.style.height = '80px';
    item.style.background = pin.gradient;
    item.innerHTML = `<div class="lib-item-add" onclick="addToBoard(${pin.id})">+</div>`;
    lib.appendChild(item);
  });
}

function addToBoard(pinId) {
  const pin = PINS.find(p => p.id === pinId);
  if (!pin) return;

  const area = document.getElementById('canvas-area');
  const empty = document.getElementById('canvas-empty');
  if (empty) empty.style.display = 'none';

  const sizes = [
    { w: 160, h: 120 },
    { w: 120, h: 100 },
    { w: 180, h: 130 },
    { w: 140, h: 110 },
  ];
  const size = sizes[Math.floor(Math.random() * sizes.length)];

  const item = document.createElement('div');
  item.className = 'canvas-item';
  item.dataset.pinId = pinId;
  item.style.cssText = `width:${size.w}px;height:${size.h}px;background:${pin.gradient};`;
  item.innerHTML = `<button class="canvas-item-remove" onclick="removeFromBoard(this)">✕</button>`;

  makeDraggable(item);
  area.appendChild(item);

  // Track board
  if (!boardItems.includes(pinId)) boardItems.push(pinId);
  localStorage.setItem('archboard_board', JSON.stringify(boardItems));

  updatePalette();
}

function removeFromBoard(btn) {
  const item = btn.closest('.canvas-item');
  const pinId = parseInt(item.dataset.pinId);
  item.remove();
  boardItems = boardItems.filter(id => id !== pinId);
  localStorage.setItem('archboard_board', JSON.stringify(boardItems));

  const area = document.getElementById('canvas-area');
  if (area.querySelectorAll('.canvas-item').length === 0) {
    document.getElementById('canvas-empty').style.display = 'flex';
  }
  updatePalette();
}

function updatePalette() {
  const area = document.getElementById('canvas-area');
  const items = area.querySelectorAll('.canvas-item');
  const dotsEl = document.getElementById('palette-dots');
  if (!dotsEl) return;

  const colors = [];
  items.forEach(item => {
    const pinId = parseInt(item.dataset.pinId);
    const palette = BOARD_PALETTES[pinId] || [];
    palette.slice(0, 2).forEach(c => { if (!colors.includes(c)) colors.push(c); });
  });

  dotsEl.innerHTML = colors.slice(0, 8).map(c => `
    <div class="palette-dot" style="background:${c};" title="${c}"></div>
  `).join('');
}

function clearBoard() {
  const area = document.getElementById('canvas-area');
  area.querySelectorAll('.canvas-item').forEach(i => i.remove());
  boardItems = [];
  localStorage.setItem('archboard_board', JSON.stringify(boardItems));
  document.getElementById('canvas-empty').style.display = 'flex';
  document.getElementById('palette-dots').innerHTML = '';
}

function exportBoard() {
  alert('Exportação disponível no plano Pro. Crie sua conta para acessar!');
}

// ── DRAG (simples sem lib externa) ────────────
function makeDraggable(el) {
  let startX, startY, initLeft, initTop;

  el.addEventListener('mousedown', e => {
    if (e.target.classList.contains('canvas-item-remove')) return;
    const area = document.getElementById('canvas-area');
    const rect = area.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    el.style.position = 'absolute';
    el.style.left = (elRect.left - rect.left) + 'px';
    el.style.top  = (elRect.top  - rect.top)  + 'px';
    el.style.zIndex = 10;

    startX = e.clientX;
    startY = e.clientY;
    initLeft = parseInt(el.style.left);
    initTop  = parseInt(el.style.top);

    function onMove(e) {
      el.style.left = (initLeft + e.clientX - startX) + 'px';
      el.style.top  = (initTop  + e.clientY - startY) + 'px';
    }
    function onUp() {
      el.style.zIndex = '';
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    }
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  });
}

// ── MODAL ─────────────────────────────────────
function closeModal(e) {
  if (e.target === e.currentTarget) {
    e.currentTarget.classList.remove('open');
  }
}

// ── MOBILE MENU ───────────────────────────────
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  menu.classList.toggle('open');
}

// ── RESTORE BOARD FROM STORAGE ────────────────
function restoreBoard() {
  if (boardItems.length === 0) return;
  const area = document.getElementById('canvas-area');
  const empty = document.getElementById('canvas-empty');
  if (empty) empty.style.display = 'none';
  boardItems.forEach(id => {
    const pin = PINS.find(p => p.id === id);
    if (!pin) return;
    const sizes = [{ w: 160, h: 120 }, { w: 120, h: 100 }, { w: 180, h: 130 }];
    const size = sizes[Math.floor(Math.random() * sizes.length)];
    const item = document.createElement('div');
    item.className = 'canvas-item';
    item.dataset.pinId = id;
    item.style.cssText = `width:${size.w}px;height:${size.h}px;background:${pin.gradient};`;
    item.innerHTML = `<button class="canvas-item-remove" onclick="removeFromBoard(this)">✕</button>`;
    makeDraggable(item);
    area.appendChild(item);
  });
  updatePalette();
}

// ── INIT ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderFeed('todos');
  renderLibrary();
  restoreBoard();
});
