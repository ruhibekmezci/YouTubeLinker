// common.js - Content script, popup ve kütüphanenin ortak yardımcıları

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

function formatTime(totalSeconds) {
  const total = Math.max(0, Math.floor(totalSeconds) || 0);
  const hours = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${m}:${s}` : `${m}:${s}`;
}

// /watch?v=ID, /shorts/ID ve /live/ID adreslerinden video kimliğini alır; video değilse null.
function getVideoIDFromUrl(href) {
  let url;
  try { url = new URL(href); } catch { return null; }
  if (!/^(www\.|m\.)?youtube\.com$/.test(url.hostname)) return null;
  const id = url.pathname === '/watch'
    ? url.searchParams.get('v')
    : url.pathname.match(/^\/(?:shorts|live)\/([^/]+)/)?.[1];
  return id && VIDEO_ID_PATTERN.test(id) ? id : null;
}

function videoUrl(videoID, seconds) {
  const base = `https://www.youtube.com/watch?v=${videoID}`;
  return seconds === undefined ? base : `${base}&t=${Math.floor(seconds)}s`;
}

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, (char) => entities[char]);
}

// --- PANO ---
async function copyVideoLink({ title, videoID, currentTime }) {
  const url = videoUrl(videoID, currentTime);
  const text = I18N.t('linkText', { title, time: formatTime(currentTime) });
  await navigator.clipboard.write([new ClipboardItem({
    'text/html': new Blob([`<a href="${escapeHtml(url)}">${escapeHtml(text)}</a>`], { type: 'text/html' }),
    'text/plain': new Blob([`${text}\n${url}`], { type: 'text/plain' })
  })]);
}

async function copyCanvas(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Canvas is empty');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

async function copyVideoQR({ videoID, currentTime }) {
  const holder = document.createElement('div');
  new QRCode(holder, {
    text: videoUrl(videoID, currentTime), width: 256, height: 256, correctLevel: QRCode.CorrectLevel.H
  });
  // Koyu zeminde de okunabilmesi için QR kodun etrafına beyaz boşluk eklenir.
  const margin = 28;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256 + margin * 2;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(holder.querySelector('canvas'), margin, margin);
  await copyCanvas(canvas);
}

// --- NOT DEPOSU ---
// Kayıt: { [videoID]: { title, url, updatedAt, notes: [{ id, time, text, image?, description? }] } }
// Eski sürümlerde kayıt düz bir dizi olabilir ve notların id alanı yoktur.
function normalizeRecord(videoID, data) {
  const record = Array.isArray(data) ? { notes: data } : (data || {});
  return {
    title: record.title || '',
    url: videoUrl(videoID),
    updatedAt: record.updatedAt || 0,
    notes: Array.isArray(record.notes) ? record.notes : []
  };
}

function createNoteID() {
  return crypto.randomUUID();
}

function isSameNote(a, b) {
  return a.id || b.id ? a.id === b.id : a.time === b.time;
}

async function getRecord(videoID) {
  const result = await chrome.storage.local.get(videoID);
  return normalizeRecord(videoID, result[videoID]);
}

// Oku-değiştir-yaz işlemleri sırayla çalışır, böylece art arda kayıtlar birbirini ezmez.
let writeQueue = Promise.resolve();
function updateRecord(videoID, change) {
  const task = writeQueue.then(async () => {
    const record = await getRecord(videoID);
    change(record);
    if (record.notes.length === 0) {
      await chrome.storage.local.remove(videoID);
    } else {
      record.updatedAt = Date.now();
      await chrome.storage.local.set({ [videoID]: record });
    }
  });
  writeQueue = task.catch(() => {});
  return task;
}
