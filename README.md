# Тёмная тема для редактора Blockly на saby.ru — инструкция по установке

Расширение для Google Chrome включает тёмную тему на страницах `https://*.saby.ru/*`, в том числе в редакторе Blockly. Переключатель появляется в правом нижнем углу страницы.

Установка занимает около 5 минут. Ничего скачивать из интернета не нужно: все файлы создаются вручную из текста ниже.

---

## Шаг 1. Создайте папку и два файла

Создайте папку, например на рабочем столе, и назовите её `dark-mode-extension`.

В этой папке создайте два файла:

```
dark-mode-extension/
├── manifest.json
└── content.js
```

Важно: имена файлов должны быть точно такими, `manifest.json` и `content.js`. Если Windows скрывает расширения файлов, файл может получиться как `manifest.json.txt`. Чтобы этого не произошло, в Проводнике откройте вкладку «Вид» и включите «Расширения имён файлов».

---

## Шаг 2. Вставьте код в `manifest.json`

Откройте `manifest.json` в любом текстовом редакторе (Блокнот, VS Code) и вставьте:

```json
{
  "manifest_version": 3,
  "name": "Saby Blockly Dark Mode",
  "version": "1.1",
  "description": "Тёмная тема для редактора Blockly на saby.ru.",
  "permissions": ["storage"],
  "action": {
    "default_title": "Тёмная тема"
  },
  "content_scripts": [
    {
      "matches": ["https://*.saby.ru/*"],
      "js": ["content.js"],
      "run_at": "document_start",
      "all_frames": true
    }
  ]
}
```

---

## Шаг 3. Вставьте код в `content.js`

Откройте `content.js` и вставьте:

```javascript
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

// Все фреймы реагируют на изменение состояния
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.darkMode) {
    applyTheme(changes.darkMode.newValue);
  }
});

chrome.storage.local.get({ darkMode: false }, (data) => {
  applyTheme(data.darkMode);
  // Кнопку создаём только в главном окне
  if (IS_TOP) {
    if (document.body) {
      createToggle(data.darkMode);
    } else {
      document.addEventListener('DOMContentLoaded', () => createToggle(data.darkMode));
    }
  }
});
```

Сохраните оба файла.

---

## Шаг 4. Установите расширение в Chrome

1. Откройте Chrome и перейдите по адресу `chrome://extensions`.
2. Включите **«Режим разработчика»** (переключатель в правом верхнем углу).
3. Нажмите **«Загрузить распакованное расширение»** (Load unpacked).
4. Выберите папку `dark-mode-extension` и нажмите «Выбрать папку».
5. В списке появится **«Saby Blockly Dark Mode»**. Убедитесь, что переключатель у него включён.

Совет: закрепите иконку расширения на панели. Для этого нажмите на значок пазла в правом верхнем углу Chrome и выберите кнопку «Закрепить».

---

## Шаг 5. Проверьте работу

1. Откройте страницу редактора Blockly на `test-online.saby.ru`.
2. Нажмите кнопку 🌙 в правом нижнем углу. Вся страница, включая рабочую область и блоки, должна стать тёмной.
3. Нажмите ☀️, чтобы вернуть светлую тему.
4. Перезагрузите страницу. Тема должна сохраниться.

---

## Обновление расширения

Если вы поменяли код в `content.js` или `manifest.json`:

1. Откройте `chrome://extensions`.
2. Нажмите кнопку обновления (⟳) на карточке расширения.
3. Перезагрузите страницу сайта.

---

## Решение проблем

**Кнопка 🌙 не появляется.** Проверьте, что адрес страницы начинается с `https://` и содержит `saby.ru`. Расширение не работает на других сайтах. Также обновите страницу после установки.

**Тема применилась только к рамке страницы.** Проверьте, что в `content.js` в строке `DARK_CSS` нет слова `svg` в списке элементов. Если оно осталось, удалите его, сохраните файл, обновите расширение и перезагрузите страницу.

**Ошибка «Манифест недействителен» при загрузке.** Обычно это опечатка в `manifest.json`. Проверьте, что все кавычки и запятые на месте. Удобно вставить текст в онлайн-валидатор JSON, например jsonlint.com.

**Chrome пишет, что расширение отключено или ругается на режим разработчика.** Это нормально для расширений, загруженных вручную. Закройте предупреждение и не удаляйте расширение, оно продолжит работать.

**Не работает на другом компьютере.** Установку нужно повторить на каждом компьютере и в каждом браузере. Расширения не переносятся между устройствами, а тема хранится отдельно в каждом браузере.

---

## Как удалить расширение

В `chrome://extensions` найдите «Saby Blockly Dark Mode» и нажмите «Удалить». Папку `dark-mode-extension` можно удалить вручную.
