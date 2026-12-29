// content.js - YouTube sayfasında çalışan kısım: notlar, işaretçiler, kısayollar

const t = I18N.t;

// Son alınan ekran görüntüsü: { videoID, image }. Aynı videoda eklenen ilk nota iliştirilir.
let latestScreenshot = null;

const tooltipDiv = document.createElement('div');
tooltipDiv.id = 'yt-linker-tooltip';

// --- YARDIMCI FONKSİYONLAR ---
// Tam ekranda yalnızca tam ekran öğesinin içindekiler görünür.
function overlayRoot() {
  return document.fullscreenElement || document.body;
}

function showNotification(message, type = 'success') {
  document.getElementById('yt-linker-toast')?.remove();
  const div = document.createElement('div');
  div.id = 'yt-linker-toast';
  div.textContent = message;
  div.classList.toggle('yt-linker-error', type === 'error');
  overlayRoot().appendChild(div);
  setTimeout(() => div.classList.add('yt-linker-visible'), 10);
  setTimeout(() => { div.classList.remove('yt-linker-visible'); setTimeout(() => div.remove(), 300); }, 3000);
}

// "90", "1:30" veya "1:02:03" biçimini saniyeye çevirir; geçersizse null.
function parseInputTime(input) {
  const text = input.trim();
  if (!/^\d+(:\d{1,2}){0,2}$/.test(text)) return null;
  return text.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

function getVideoID() {
  return getVideoIDFromUrl(location.href);
}

// Sayfada önizleme veya mini oynatıcı videoları da olabilir; asıl oynatıcı önceliklidir.
function getVideoElement() {
  const selector = location.pathname.startsWith('/shorts/') ? '#shorts-player video' : '#movie_player video';
  const main = document.querySelector(selector);
  if (main) return main;
  const videos = [...document.querySelectorAll('video')];
  return videos.find((video) => video.offsetWidth > 0 && !video.paused)
    || videos.find((video) => video.offsetWidth > 0)
    || null;
}

// Reklam sırasında video öğesi reklamı oynatır; süre ve görüntü asıl videoya ait değildir.
function isAdShowing() {
  return Boolean(document.querySelector('#movie_player.ad-showing'));
}

function getVideoTitle() {
  if (!location.pathname.startsWith('/shorts/')) {
    const heading = document.querySelector('ytd-watch-metadata h1 yt-formatted-string, h1.ytd-video-primary-info-renderer yt-formatted-string');
    const title = heading?.textContent.trim();
    if (title) return title;
  }
  return document.title.replace(/^\(\d+\+?\)\s*/, '').replace(/ - YouTube$/, '').trim() || getVideoID();
}

// Geçerli videonun bilgileri veya { error: çeviri anahtarı }
function getVideoData() {
  const videoID = getVideoID();
  const video = getVideoElement();
  if (!videoID || !video) return { error: 'errNoVideo' };
  if (isAdShowing()) return { error: 'errAdPlaying' };
  return { videoID, title: getVideoTitle(), currentTime: video.currentTime };
}

function drawVideo(video, maxWidth = Infinity) {
  if (!video.videoWidth) throw new Error('errScreenshot');
  const scale = Math.min(1, maxWidth / video.videoWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function takeScreenshot(videoID) {
  const video = getVideoElement();
  const canvas = drawVideo(video);
  latestScreenshot = { videoID, image: drawVideo(video, 800).toDataURL('image/jpeg', 0.6) };
  return canvas;
}

// Yazarken YouTube kısayollarının (k, f, m, boşluk...) çalışmasını engeller.
function isolateKeyboard(element) {
  ['keydown', 'keyup', 'keypress'].forEach((type) => element.addEventListener(type, (e) => e.stopPropagation()));
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// --- NOT PENCERESİ ---
// onSave(metin, görüntü), onDelete() ve her kapanışta onClose() çağrılır.
function openNoteModal({ title, text = '', screenshot = null, onSave, onDelete, onClose }) {
  const overlay = createElement('div', 'yt-linker-modal-overlay');
  overlay.id = 'yt-linker-modal';
  const box = createElement('div', 'yt-linker-modal-box');
  box.append(createElement('div', 'yt-linker-modal-title', title));

  const input = createElement('input', 'yt-linker-modal-input');
  input.type = 'text';
  input.placeholder = t('notePlaceholder');
  input.value = text;
  box.append(input);

  if (screenshot) {
    const row = createElement('div', 'yt-linker-modal-shot');
    const img = createElement('img');
    img.src = screenshot;
    const removeButton = createElement('button', '', '✕');
    removeButton.title = t('screenshotRemove');
    removeButton.onclick = () => { screenshot = null; latestScreenshot = null; row.remove(); input.focus(); };
    row.append(img, createElement('span', '', t('screenshotAttached')), removeButton);
    box.append(row);
  }

  const close = () => { overlay.remove(); onClose?.(); };
  const save = () => {
    const value = input.value.trim();
    if (!value) { input.focus(); return; }
    close();
    onSave(value, screenshot);
  };

  const buttons = createElement('div', 'yt-linker-modal-buttons');
  if (onDelete) {
    const deleteButton = createElement('button', 'yt-linker-btn yt-linker-btn-delete', t('delete'));
    deleteButton.onclick = () => { close(); onDelete(); };
    buttons.append(deleteButton);
  }
  const cancelButton = createElement('button', 'yt-linker-btn yt-linker-btn-cancel', t('cancel'));
  cancelButton.onclick = close;
  const saveButton = createElement('button', 'yt-linker-btn yt-linker-btn-save', t('save'));
  saveButton.onclick = save;
  buttons.append(cancelButton, saveButton);
  box.append(buttons);
  overlay.append(box);

  isolateKeyboard(overlay);
  overlay.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && e.target === input) save();
  });

  overlayRoot().appendChild(overlay);
  input.focus();
}

function focusOpenModal() {
  const input = document.querySelector('#yt-linker-modal input');
  input?.focus();
  return Boolean(input);
}

// --- SÜREYE SAĞ TIKLAYARAK IŞINLANMA ---
function enableNativeTimeEditing() {
  const timeElement = document.querySelector('.ytp-time-current');
  if (!timeElement) return;
  timeElement.title = t('jumpHint');
  if (timeElement.classList.contains('yt-linker-editable')) return;
  timeElement.classList.add('yt-linker-editable');

  timeElement.addEventListener('contextmenu', (e) => {
    e.preventDefault(); e.stopPropagation();

    const input = createElement('input', 'yt-linker-native-input');
    input.type = 'text';
    input.value = timeElement.textContent;
    timeElement.style.display = 'none';
    timeElement.before(input);
    input.focus(); input.select();

    let closed = false;
    const cleanup = () => {
      if (closed) return; // remove() ayrıca blur tetikler
      closed = true;
      input.remove();
      timeElement.style.display = '';
    };

    isolateKeyboard(input);
    input.addEventListener('click', (ev) => ev.stopPropagation());
    input.addEventListener('blur', cleanup);
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') cleanup();
      if (ev.key !== 'Enter') return;
      ev.preventDefault();
      const seconds = parseInputTime(input.value);
      const video = getVideoElement();
      cleanup();
      if (seconds === null) showNotification(t('errJumpInvalid'), 'error');
      else if (!video) showNotification(t('errNoVideo'), 'error');
      else if (seconds > video.duration) showNotification(t('errJumpTooLong'), 'error');
      else { video.currentTime = seconds; showNotification(t('jumped', { time: formatTime(seconds) })); }
    });
  });
}

// --- İŞARETÇİLER ---
let renderedKey = null;
let renderCount = 0;

function clearMarkers() {
  document.querySelectorAll('.yt-linker-marker').forEach((el) => el.remove());
  tooltipDiv.style.display = 'none';
}

async function renderMarkers() {
  const renderID = ++renderCount;
  const videoID = getVideoID();
  const video = getVideoElement();
  const progressBar = document.querySelector('#movie_player .ytp-progress-bar') || document.querySelector('.ytp-progress-bar');
  if (!videoID || !video || !progressBar || !Number.isFinite(video.duration) || isAdShowing()) { clearMarkers(); return; }

  const duration = video.duration;
  const { notes } = await getRecord(videoID);
  if (renderID !== renderCount) return; // Bu sırada daha yeni bir çizim başladı
  clearMarkers();
  notes.filter((note) => note.time <= duration)
    .forEach((note) => progressBar.appendChild(createMarker(videoID, note, duration)));
}

function createMarker(videoID, note, duration) {
  const marker = createElement('div', 'yt-linker-marker');
  marker.style.left = `${(note.time / duration) * 100}%`;

  marker.addEventListener('mouseenter', () => {
    tooltipDiv.textContent = `${formatTime(note.time)} - ${note.text}${note.image ? ' 📷' : ''}`;
    overlayRoot().appendChild(tooltipDiv);
    tooltipDiv.style.left = '0px';
    tooltipDiv.style.display = 'block';
    const rect = marker.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - tooltipDiv.offsetWidth - 10;
    const left = rect.left + rect.width / 2 - tooltipDiv.offsetWidth / 2;
    tooltipDiv.style.left = `${Math.max(10, Math.min(left, maxLeft))}px`;
    tooltipDiv.style.top = `${rect.top - tooltipDiv.offsetHeight - 10}px`;
  });
  marker.addEventListener('mouseleave', () => { tooltipDiv.style.display = 'none'; });

  // YouTube'un çubuğu tıklanan yere sarmasını engelle, tam not saniyesine git.
  ['pointerdown', 'mousedown'].forEach((type) => marker.addEventListener(type, (e) => e.stopPropagation()));
  marker.addEventListener('click', (e) => {
    e.stopPropagation();
    const video = getVideoElement();
    if (video) video.currentTime = note.time;
  });
  marker.addEventListener('contextmenu', (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!focusOpenModal()) editNote(videoID, note);
  });
  return marker;
}

// --- NOT İŞLEMLERİ ---
async function storeNotes(videoID, change, successMessage) {
  try {
    await updateRecord(videoID, change);
    showNotification(successMessage);
  } catch (error) {
    console.error('[VideoMarker]', error);
    showNotification(t('errStorage'), 'error');
  }
}

function editNote(videoID, note) {
  openNoteModal({
    title: t('noteEditTitle', { time: formatTime(note.time) }),
    text: note.text,
    onSave: (text) => storeNotes(videoID, (record) => {
      const target = record.notes.find((item) => isSameNote(item, note));
      if (target) target.text = text;
    }, t('noteUpdated')),
    onDelete: () => storeNotes(videoID, (record) => {
      record.notes = record.notes.filter((item) => !isSameNote(item, note));
    }, t('noteDeleted'))
  });
}

function addNote() {
  if (focusOpenModal()) return;
  const data = getVideoData();
  if (data.error) { showNotification(t(data.error), 'error'); return; }
  const { videoID, title, currentTime } = data;
  const video = getVideoElement();
  const wasPlaying = !video.paused && !video.ended;
  video.pause();

  openNoteModal({
    title: t('noteAddTitle', { time: formatTime(currentTime) }),
    screenshot: latestScreenshot?.videoID === videoID ? latestScreenshot.image : null,
    onClose: () => { if (wasPlaying && getVideoID() === videoID) video.play().catch(() => {}); },
    onSave: (text, image) => {
      const note = { id: createNoteID(), time: currentTime, text };
      if (image) { note.image = image; latestScreenshot = null; }
      storeNotes(videoID, (record) => {
        record.title = title;
        record.notes.push(note);
      }, t(image ? 'noteImageSaved' : 'noteSaved'));
    }
  });
}

// --- KOPYALAMA ---
async function runCopy(action, successKey) {
  const data = getVideoData();
  if (data.error) { showNotification(t(data.error), 'error'); return; }
  try {
    await action(data);
    showNotification(t(successKey));
  } catch (error) {
    console.error('[VideoMarker]', error);
    showNotification(t(error.message === 'errScreenshot' ? 'errScreenshot' : 'errClipboard'), 'error');
  }
}

const SHORTCUTS = {
  KeyC: () => runCopy(copyVideoLink, 'linkCopied'),
  KeyS: () => runCopy(({ videoID }) => copyCanvas(takeScreenshot(videoID)), 'screenshotCopied'),
  KeyQ: () => runCopy(copyVideoQR, 'qrCopied'),
  KeyA: addNote
};

// --- DİNLEYİCİLER ---
document.addEventListener('keydown', (event) => {
  // AltGr, Windows'ta Ctrl+Alt olarak gelir; AltGr+Q (@) gibi tuşlar kısayol sayılmamalı.
  if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.getModifierState('AltGraph')) return;
  if (event.repeat || event.target.closest?.('input, textarea, [contenteditable]:not([contenteditable="false"])')) return;
  const action = SHORTCUTS[event.code];
  if (!action || !getVideoID()) return;
  event.preventDefault();
  action();
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getVideoDetails') {
    sendResponse(getVideoData());
  } else if (request.action === 'captureScreenshot') {
    const data = getVideoData();
    if (data.error) { sendResponse(data); return; }
    try {
      sendResponse({ dataUrl: takeScreenshot(data.videoID).toDataURL('image/png') });
    } catch (error) {
      console.error('[VideoMarker]', error);
      sendResponse({ error: 'errScreenshot' });
    }
  } else if (request.action === 'addNote') {
    addNote();
    sendResponse({ ok: true });
  }
});

// Notlar bu sekmede, başka sekmede veya kütüphanede değişince çubuğu tazele.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[getVideoID()]) renderMarkers();
});

// YouTube sayfayı yenilemeden video değiştirir; durum değiştiyse işaretçileri yeniden çiz.
function checkPage() {
  const video = getVideoID() ? getVideoElement() : null;
  const hasBar = Boolean(document.querySelector('.ytp-progress-bar'));
  const key = [getVideoID(), video?.duration, hasBar, isAdShowing()].join('|');
  if (key !== renderedKey) { renderedKey = key; renderMarkers(); }
  if (video) enableNativeTimeEditing();
}

I18N.ready.then(() => {
  checkPage();
  const timer = setInterval(() => {
    // Eklenti güncellendiyse bu eski kopyanın bağlantısı kopmuştur.
    if (!chrome.runtime?.id) { clearInterval(timer); return; }
    checkPage();
  }, 1000);
  document.addEventListener('yt-navigate-finish', checkPage);
});
