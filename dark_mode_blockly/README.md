# Тёмная тема для редактора Blockly на saby.ru — инструкция по установке

Расширение для Google Chrome включает тёмную тему на страницах `https://*.saby.ru/*`, в том числе в редакторе Blockly.

Тему можно настроить двумя способами:
- **следовать системной теме браузера** — тема включается и выключается вместе с тёмной темой Chrome или системы;
- **переключать кнопкой на странице** — в правом нижнем углу появляется кнопка 🌙/☀️.

Установка занимает около 5 минут. Ничего скачивать из интернета не нужно: все файлы создаются вручную из текста ниже.

---

## Шаг 1. Создайте папку и четыре файла

Создайте папку, например на рабочем столе, и назовите её `dark-mode-extension`.

В этой папке создайте четыре файла:

```
dark-mode-extension/
├── manifest.json
├── content.js
├── options.html
└── options.js
```

Важно: имена файлов должны быть точно такими. Если Windows скрывает расширения файлов, файл может получиться как `manifest.json.txt`. Чтобы этого не произошло, в Проводнике откройте вкладку «Вид» и включите «Расширения имён файлов».

---

## Шаг 2. Вставьте код в `manifest.json`

```json
{
  "manifest_version": 3,
  "name": "Saby Blockly Dark Mode",
  "version": "1.2",
  "description": "Тёмная тема для редактора Blockly на saby.ru.",
  "permissions": ["storage"],
  "action": {
    "default_title": "Тёмная тема"
  },
  "options_ui": {
    "page": "options.html",
    "open_in_tab": true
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
```

---

## Шаг 4. Создайте страницу настроек: `options.html`

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Настройки тёмной темы</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      max-width: 480px;
      margin: 40px auto;
      padding: 0 16px;
    }
    label {
      display: block;
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 8px;
      margin: 8px 0;
      cursor: pointer;
    }
    label:has(input:checked) {
      border-color: #333;
      background: rgba(0, 0, 0, 0.05);
    }
    #status {
      color: #2a7a3a;
      margin-top: 12px;
      min-height: 1.2em;
    }
  </style>
</head>
<body>
  <h2>Режим тёмной темы</h2>
  <label>
    <input type="radio" name="mode" value="system">
    Следовать системной тёмной теме браузера
  </label>
  <label>
    <input type="radio" name="mode" value="manual">
    Переключать кнопкой на странице
  </label>
  <div id="status"></div>
  <script src="options.js"></script>
</body>
</html>
```

---

## Шаг 5. Создайте скрипт настроек: `options.js`

```javascript
const status = document.getElementById('status');

chrome.storage.local.get({ themeMode: 'manual' }, (data) => {
  const radio = document.querySelector(`input[name="mode"][value="${data.themeMode}"]`);
  if (radio) radio.checked = true;
});

document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    chrome.storage.local.set({ themeMode: e.target.value }, () => {
      status.textContent = 'Сохранено';
      setTimeout(() => { status.textContent = ''; }, 1500);
    });
  });
});
```

---

## Шаг 6. Установите расширение в Chrome

1. Откройте Chrome и перейдите по адресу `chrome://extensions`.
2. Включите **«Режим разработчика»** (переключатель в правом верхнем углу).
3. Нажмите **«Загрузить распакованное расширение»** (Load unpacked).
4. Выберите папку `dark-mode-extension` и нажмите «Выбрать папку».
5. В списке появится **«Saby Blockly Dark Mode»**. Убедитесь, что переключатель у него включён.

Совет: закрепите иконку расширения на панели. Для этого нажмите на значок пазла в правом верхнем углу Chrome и выберите кнопку «Закрепить».

---

## Шаг 7. Выберите режим работы

1. В `chrome://extensions` найдите «Saby Blockly Dark Mode» и нажмите **«Сведения»**.
2. Прокрутите вниз и нажмите **«Параметры расширения»**. Откроется страница настроек.
3. Выберите один из режимов:
   - **Следовать системной тёмной теме браузера.** Тема включается и выключается вместе с тёмной темой Chrome или системы. Кнопка на странице в этом режиме скрыта. Если поменять тему во время работы, страница переключится сразу.
   - **Переключать кнопкой на странице.** Кнопка 🌙/☀️ появится в правом нижнем углу страницы. Этот режим выбран по умолчанию.

Настройка сохраняется автоматически и действует на всех открытых вкладках saby.ru.

---

## Шаг 8. Проверьте работу

1. Откройте страницу редактора Blockly на `test-online.saby.ru`.
2. Если выбран режим «по кнопке», нажмите 🌙 в правом нижнем углу. Вся страница, включая рабочую область и блоки, должна стать тёмной. Нажмите ☀️, чтобы вернуть светлую тему.
3. Если выбран режим «системная тема», поменяйте тему Chrome или системы. Страница должна переключиться сама.
4. Перезагрузите страницу. Выбранный режим должен сохраниться.

---

## Обновление расширения

Если вы поменяли код в любом файле:

1. Откройте `chrome://extensions`.
2. Нажмите кнопку обновления (⟳) на карточке расширения.
3. Перезагрузите страницу сайта.

---

## Решение проблем

**Кнопка 🌙 не появляется.** Проверьте, что выбран режим «по кнопке» в настройках расширения. Также проверьте, что адрес страницы начинается с `https://` и содержит `saby.ru`. Обновите страницу после установки.

**Страница настроек не открывается.** Убедитесь, что все четыре файла лежат в папке и называются точно `options.html` и `options.js`, а не `options.html.txt`.

**Тема применилась только к рамке страницы.** Проверьте, что в `content.js` в строке `DARK_CSS` нет слова `svg` в списке элементов. Если оно осталось, удалите его, сохраните файл, обновите расширение и перезагрузите страницу.

**Режим «системная тема» не реагирует на смену темы.** Chrome передаёт системную тему странице только после перезагрузки вкладки. Обновите страницу и проверьте, что в настройках Chrome (Внешний вид) выбрана нужная тема.

**Ошибка «Манифест недействителен» при загрузке.** Обычно это опечатка в `manifest.json`. Проверьте все кавычки и запятые. Удобно вставить текст в онлайн-валидатор JSON, например jsonlint.com.

**Chrome пишет, что расширение отключено или ругается на режим разработчика.** Это нормально для расширений, загруженных вручную. Закройте предупреждение и не удаляйте расширение, оно продолжит работать.

**Не работает на другом компьютере.** Установку нужно повторить на каждом компьютере и в каждом браузере. Расширения не переносятся между устройствами, а настройки хранятся отдельно в каждом браузере.

---

## Как удалить расширение

В `chrome://extensions` найдите «Saby Blockly Dark Mode» и нажмите «Удалить». Папку `dark-mode-extension` можно удалить вручную.
