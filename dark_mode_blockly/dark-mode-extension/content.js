const STYLE_ID = 'dark-mode-style';
const TOGGLE_ID = 'dark-mode-toggle';
const IS_TOP = window.top === window;

const DARK_CSS = `
  html {
    filter: invert(1) hue-rotate(180deg) !important;
    background: #fff;
  }
  img, video, picture, canvas, iframe {
    filter: invert(1) hue-rotate(180deg) !important;
  }
`;

// Системная тёмная тема браузера (та же, что видит страница через prefers-color-scheme)
const systemQuery = window.matchMedia('(prefers-color-scheme: dark)');

// themeMode: 'system' — следовать системной теме, 'manual' — кнопка на странице
let settings = { themeMode: 'manual', darkMode: false };

function isDarkNow() {
  return settings.themeMode === 'system' ? systemQuery.matches : settings.darkMode;
}

function applyTheme() {
  const enabled = isDarkNow();
  let style = document.getElementById(STYLE_ID);
  if (enabled) {
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = DARK_CSS;
      (document.head || document.documentElement).appendChild(style);
    }
  } else if (style) {
    style.remove();
  }

  const btn = document.getElementById(TOGGLE_ID);
  if (btn) {
    btn.textContent = enabled ? '☀️' : '🌙';
    // В режиме «системная тема» кнопка не нужна
    btn.style.display = settings.themeMode === 'manual' ? '' : 'none';
  }
}

function createToggle() {
  const btn = document.createElement('button');
  btn.id = TOGGLE_ID;
  btn.style.cssText = `
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 2147483647;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    background: #333;
    color: #fff;
    font-size: 18px;
    box-shadow: 0 2px 6px rgba(0,0,0,.3);
  `;
  btn.addEventListener('click', () => {
    chrome.storage.local.set({ darkMode: !settings.darkMode });
  });
  document.documentElement.appendChild(btn);
  applyTheme();
}

// Реагируем на изменение настроек во всех фреймах
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.themeMode) settings.themeMode = changes.themeMode.newValue;
  if (changes.darkMode) settings.darkMode = changes.darkMode.newValue;
  applyTheme();
});

// Реагируем на смену системной темы браузера
systemQuery.addEventListener('change', () => {
  if (settings.themeMode === 'system') applyTheme();
});

chrome.storage.local.get({ themeMode: 'manual', darkMode: false }, (data) => {
  settings = data;
  applyTheme();
  if (IS_TOP) {
    if (document.body) {
      createToggle();
    } else {
      document.addEventListener('DOMContentLoaded', createToggle);
    }
  }
});
