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

function applyTheme(enabled) {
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
  if (btn) btn.textContent = enabled ? '☀️' : '🌙';
}

function createToggle(enabled) {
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
    chrome.storage.local.get({ darkMode: false }, (data) => {
      chrome.storage.local.set({ darkMode: !data.darkMode });
    });
  });
  document.documentElement.appendChild(btn);
  btn.textContent = enabled ? '☀️' : '🌙';
}

// Все фреймы реагируют на изменение состояния, поэтому тема
// переключается сразу и в iframe, и в основной странице
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.darkMode) {
    applyTheme(changes.darkMode.newValue);
  }
});

chrome.storage.local.get({ darkMode: false }, (data) => {
  applyTheme(data.darkMode);
  // Кнопку создаём только в главном окне, чтобы не было дублей в iframe
  if (IS_TOP) {
    if (document.body) {
      createToggle(data.darkMode);
    } else {
      document.addEventListener('DOMContentLoaded', () => createToggle(data.darkMode));
    }
  }
});