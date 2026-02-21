/**
 * BLOOM — Flower Card Website
 * script.js
 *
 * How it works:
 * 1. The builder page lets users pick up to 3 flowers, choose a card
 *    color, and write a letter.
 * 2. On submit, all choices are JSON-encoded then Base64-encoded and
 *    appended to the URL as a `?data=` query parameter.
 * 3. When the page loads, it checks for that parameter. If found, it
 *    shows the VIEW page and renders the card from the decoded data.
 * 4. No backend or server is needed — everything lives in the URL.
 */

// ── Data Definitions ───────────────────────────────────────────────────────

/** All available flower options */
const FLOWERS = [
  { id: 'rose',       emoji: '🌹', name: 'rose'       },
  { id: 'cherry',     emoji: '🌸', name: 'cherry blossom' },
  { id: 'sunflower',  emoji: '🌻', name: 'sunflower'  },
  { id: 'tulip',      emoji: '🌷', name: 'tulip'      },
  { id: 'daisy',      emoji: '🌼', name: 'daisy'      },
  { id: 'hibiscus',   emoji: '🌺', name: 'hibiscus'   },
  { id: 'lotus',      emoji: '🪷', name: 'lotus'      },
  { id: 'blossom',    emoji: '💐', name: 'bouquet'    },
];

/** Pastel card color options (label for accessibility, bg hex) */
const COLORS = [
  { id: 'petal',     label: 'Petal Pink',    bg: '#fce8f0' },
  { id: 'sky',       label: 'Sky Mist',      bg: '#dff0fc' },
  { id: 'meadow',    label: 'Meadow Mint',   bg: '#dff5ed' },
  { id: 'lavender',  label: 'Soft Lavender', bg: '#ede8fc' },
  { id: 'butter',    label: 'Butter Yellow', bg: '#fdf5da' },
  { id: 'peach',     label: 'Peachy Keen',   bg: '#fde9da' },
];

// ── App State ──────────────────────────────────────────────────────────────

const state = {
  selected: [],    // array of flower IDs (max 3)
  color: COLORS[0].id,  // currently chosen color ID
  letter: '',
};

// ── Initialisation ─────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Check if this is a VIEW request (?data= present in URL)
  const urlParams = new URLSearchParams(window.location.search);
  const encodedData = urlParams.get('data');

  if (encodedData) {
    showViewPage(encodedData);
  } else {
    initBuilder();
  }
});

// ── Builder Page ───────────────────────────────────────────────────────────

/**
 * Sets up the builder UI: renders flower grid, color swatches,
 * and attaches event listeners.
 */
function initBuilder() {
  renderFlowerGrid();
  renderColorSwatches();
  updateCardPreview();

  // Live character count for letter
  const textarea = document.getElementById('letter-input');
  textarea.addEventListener('input', () => {
    const len = textarea.value.length;
    document.getElementById('char-current').textContent = len;
    state.letter = textarea.value;

    // Hide the warning once they've typed enough
    if (len >= 10) {
      document.getElementById('letter-warning').classList.add('hidden');
    }
  });
}

/** Renders clickable flower cards into #flower-grid */
function renderFlowerGrid() {
  const grid = document.getElementById('flower-grid');
  grid.innerHTML = '';

  FLOWERS.forEach(flower => {
    const card = document.createElement('div');
    card.className = 'flower-card';
    card.dataset.id = flower.id;
    card.innerHTML = `
      <span class="flower-emoji">${flower.emoji}</span>
      <span class="flower-name">${flower.name}</span>
    `;
    card.addEventListener('click', () => toggleFlower(flower.id));
    grid.appendChild(card);
  });
}

/**
 * Toggles selection of a flower.
 * Shows a warning if the user tries to pick more than 3.
 */
function toggleFlower(id) {
  const warning = document.getElementById('flower-warning');
  const idx = state.selected.indexOf(id);

  if (idx === -1) {
    // Trying to select
    if (state.selected.length >= 3) {
      warning.classList.remove('hidden');
      // Auto-hide warning after 2.5s
      clearTimeout(toggleFlower._warningTimer);
      toggleFlower._warningTimer = setTimeout(() => {
        warning.classList.add('hidden');
      }, 2500);
      return;
    }
    state.selected.push(id);
  } else {
    // Deselect
    state.selected.splice(idx, 1);
    warning.classList.add('hidden');
  }

  updateFlowerUI();
}

/** Refreshes visual selected-state on flower cards and the preview bar */
function updateFlowerUI() {
  // Update card selected class
  document.querySelectorAll('.flower-card').forEach(card => {
    card.classList.toggle('selected', state.selected.includes(card.dataset.id));
  });

  // Update preview chips
  const preview = document.getElementById('selected-flowers-preview');
  preview.innerHTML = '';

  if (state.selected.length === 0) {
    preview.innerHTML = '<span style="color:var(--ink-light);font-size:0.82rem;font-style:italic;">none yet…</span>';
  } else {
    state.selected.forEach(id => {
      const flower = FLOWERS.find(f => f.id === id);
      if (!flower) return;
      const chip = document.createElement('span');
      chip.className = 'selected-flower-chip';
      chip.innerHTML = `${flower.emoji} ${flower.name}`;
      preview.appendChild(chip);
    });
  }
}

/** Renders color swatch buttons into #color-swatches */
function renderColorSwatches() {
  const container = document.getElementById('color-swatches');
  container.innerHTML = '';

  COLORS.forEach(color => {
    const swatch = document.createElement('button');
    swatch.className = 'color-swatch' + (color.id === state.color ? ' active' : '');
    swatch.style.background = color.bg;
    swatch.title = color.label;
    swatch.setAttribute('aria-label', color.label);
    swatch.dataset.id = color.id;
    swatch.addEventListener('click', () => selectColor(color.id));
    container.appendChild(swatch);
  });
}

/** Selects a card color and updates the live preview */
function selectColor(id) {
  state.color = id;

  // Update active swatch
  document.querySelectorAll('.color-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.id === id);
  });

  updateCardPreview();
}

/** Applies the selected color to the card preview box */
function updateCardPreview() {
  const colorObj = COLORS.find(c => c.id === state.color);
  if (!colorObj) return;
  const preview = document.getElementById('card-preview');
  preview.style.background = colorObj.bg;
  // Also update the CSS variable used elsewhere
  document.documentElement.style.setProperty('--card-bg', colorObj.bg);
}

// ── Create Card ────────────────────────────────────────────────────────────

/**
 * Validates all inputs, encodes state into a URL, and reveals the share box.
 * Called by the "Create My Flower Card" button (onclick in HTML).
 */
function createCard() {
  let valid = true;

  // Validate: at least 1 flower
  if (state.selected.length === 0) {
    document.getElementById('flower-warning').textContent =
      '🌿 Please pick at least one flower for your card!';
    document.getElementById('flower-warning').classList.remove('hidden');
    valid = false;
  }

  // Validate: letter length
  const letter = document.getElementById('letter-input').value.trim();
  if (letter.length < 10) {
    document.getElementById('letter-warning').classList.remove('hidden');
    valid = false;
  }

  if (!valid) return;

  // Build the data payload
  const payload = {
    flowers: state.selected,
    color: state.color,
    letter: letter,
  };

  // Encode as Base64 (safe for URLs)
  const encoded = encodeDataToURL(payload);

  // Build the shareable URL (works on GitHub Pages or any static host)
  const base = window.location.origin + window.location.pathname;
  const shareURL = `${base}?data=${encoded}`;

  // Show the share box
  const shareBox = document.getElementById('share-box');
  shareBox.classList.remove('hidden');
  document.getElementById('share-link-input').value = shareURL;

  // Smooth scroll to share box
  shareBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/** Copies the generated link to clipboard */
function copyLink() {
  const input = document.getElementById('share-link-input');
  input.select();
  input.setSelectionRange(0, 99999); // mobile
  navigator.clipboard.writeText(input.value).catch(() => {
    // Fallback for older browsers
    document.execCommand('copy');
  });

  const btn = document.getElementById('btn-copy');
  btn.textContent = '✓ copied!';
  btn.classList.add('copied');
  setTimeout(() => {
    btn.textContent = 'copy';
    btn.classList.remove('copied');
  }, 2000);
}

/** Opens the card view directly in the same tab */
function viewCard() {
  const shareURL = document.getElementById('share-link-input').value;
  window.location.href = shareURL;
}

// ── View Page ──────────────────────────────────────────────────────────────

/**
 * Parses the encoded URL data and renders the card view page.
 * @param {string} encodedData - Base64-encoded JSON string from ?data=
 */
function showViewPage(encodedData) {
  // Switch pages
  document.getElementById('builder-page').classList.add('hidden');
  const viewPage = document.getElementById('view-page');
  viewPage.classList.remove('hidden');

  let payload;
  try {
    payload = decodeDataFromURL(encodedData);
  } catch (e) {
    viewPage.innerHTML = `
      <div style="text-align:center;padding:4rem 1rem;">
        <h2 style="font-family:'Playfair Display',serif;margin-bottom:1rem;">
          🥀 Oops! This card link seems broken.
        </h2>
        <p><a href="index.html">Create your own →</a></p>
      </div>
    `;
    return;
  }

  // Apply card color
  const colorObj = COLORS.find(c => c.id === payload.color) || COLORS[0];
  document.getElementById('view-card').style.background = colorObj.bg;
  document.documentElement.style.setProperty('--card-bg', colorObj.bg);

  // Render flowers
  const flowersContainer = document.getElementById('view-flowers');
  flowersContainer.innerHTML = '';
  (payload.flowers || []).forEach(id => {
    const flower = FLOWERS.find(f => f.id === id);
    if (!flower) return;
    const item = document.createElement('div');
    item.className = 'view-flower-item';
    item.innerHTML = `
      <span class="view-flower-emoji">${flower.emoji}</span>
      <span class="view-flower-name">${flower.name}</span>
    `;
    flowersContainer.appendChild(item);
  });

  // Render letter (escape HTML to prevent injection)
  document.getElementById('view-letter').textContent = payload.letter || '';
}

// ── Encode / Decode Helpers ────────────────────────────────────────────────

/**
 * Converts a JS object into a URL-safe Base64 string.
 * Steps: JSON.stringify → UTF-8 bytes → Base64 → URL-encode special chars.
 */
function encodeDataToURL(obj) {
  const json = JSON.stringify(obj);
  // btoa works on ASCII; we use encodeURIComponent + unescape trick for Unicode
  const encoded = btoa(unescape(encodeURIComponent(json)));
  return encoded;
}

/**
 * Reverses encodeDataToURL: Base64 → JSON string → JS object.
 */
function decodeDataFromURL(encoded) {
  const json = decodeURIComponent(escape(atob(encoded)));
  return JSON.parse(json);
}

// ── Trigger initial UI updates ────────────────────────────────────────────
// (these run after DOMContentLoaded via initBuilder())
