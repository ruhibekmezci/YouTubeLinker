// popup.js - Araç çubuğu penceresi

const byId = (id) => document.getElementById(id);
const actionButtons = ['copyButton', 'shotButton', 'qrButton', 'noteButton'].map(byId);

let currentStatus = { key: 'popupLoading', type: '' };

function setStatus(key, type = '') {
  currentStatus = { key, type };
  byId('status').textContent = I18N.t(key);
  byId('status').className = type;
}

function render() {
  I18N.apply();
  byId('title').textContent = chrome.runtime.getManifest().name;
  setStatus(currentStatus.key, currentStatus.type);
}

// Sayfadaki content script'e mesaj gönderir; hata durumunda çeviri anahtarı fırlatır.
async function ask(tabId, action) {
  let response;
  try {
    response = await chrome.tabs.sendMessage(tabId, { action });
  } catch {
    throw new Error('popupNoConnection');
  }
  if (!response) throw new Error('popupNoConnection');
  if (response.error) throw new Error(response.error);
  return response;
}

async function copy(task) {
  try {
    await task();
  } catch (error) {
    console.error(error);
    throw new Error('errClipboard');
  }
}

// Süre, pencere açıldığında değil düğmeye basıldığında okunur.
const actions = {
  copyButton: async (tabId) => {
    const data = await ask(tabId, 'getVideoDetails');
    await copy(() => copyVideoLink(data));
    setStatus('linkCopied', 'success');
  },
  qrButton: async (tabId) => {
    const data = await ask(tabId, 'getVideoDetails');
    await copy(() => copyVideoQR(data));
    setStatus('qrCopied', 'success');
  },
  shotButton: async (tabId) => {
    const { dataUrl } = await ask(tabId, 'captureScreenshot');
    await copy(async () => {
      const blob = await (await fetch(dataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    });
    setStatus('screenshotCopied', 'success');
  },
  noteButton: async (tabId) => {
    await ask(tabId, 'addNote');
    window.close(); // Odak, sayfada açılan not kutusuna geçsin
  }
};

async function init() {
  await I18N.ready;
  render();
  I18N.onChange(render);
  byId('libraryButton').onclick = () => { chrome.runtime.openOptionsPage(); window.close(); };

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !getVideoIDFromUrl(tab.url)) { setStatus('popupNotVideo', 'error'); return; }

  actionButtons.forEach((button) => {
    button.onclick = () => actions[button.id](tab.id).catch((error) => setStatus(error.message, 'error'));
  });

  try {
    await ask(tab.id, 'getVideoDetails');
    setStatus('popupReady', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
    if (error.message === 'popupNoConnection') return;
  }
  actionButtons.forEach((button) => { button.disabled = false; });
}

init();
