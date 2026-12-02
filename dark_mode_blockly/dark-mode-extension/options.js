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
