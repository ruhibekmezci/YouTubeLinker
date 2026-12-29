// options.js - Not kütüphanesi

const t = I18N.t;
const byId = (id) => document.getElementById(id);

// Bu sayfanın kendi açıklama kayıtları listeyi yeniden çizdirmez (yazarken odak kaybolmasın).
const ownWrites = new Set();
let needsRender = false;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// Büyük/küçük harf ve Türkçe i/ı/İ farkını yok sayar.
function normalizeText(text) {
  return text.toLowerCase().replace(/\u0307/g, '').replace(/ı/g, 'i');
}

function showMessage(text, type = '') {
  byId('message').textContent = text;
  byId('message').className = type;
}

async function loadRecords() {
  const items = await chrome.storage.local.get(null);
  return Object.entries(items)
    .filter(([key]) => VIDEO_ID_PATTERN.test(key)) // Ayar anahtarlarını atla
    .map(([videoID, data]) => ({ videoID, ...normalizeRecord(videoID, data) }))
    .filter((record) => record.notes.length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

// --- LİSTE ---
async function renderLibrary() {
  needsRender = false;
  const [records, bytes] = await Promise.all([loadRecords(), chrome.storage.local.getBytesInUse(null)]);
  byId('storage-info').textContent = t('libraryStorage', { size: (bytes / (1024 * 1024)).toFixed(2) });
  byId('export-btn').disabled = records.length === 0;

  const scrollTop = window.scrollY;
  byId('library-container').replaceChildren(...(records.length
    ? records.map(createVideoBlock)
    : [createElement('div', 'no-notes', t('libraryEmpty'))]));
  applySearch();
  window.scrollTo(0, scrollTop);
}

function createVideoBlock(record) {
  const { videoID, notes } = record;
  const title = record.title || t('libraryUntitled', { id: videoID });

  const block = createElement('div', 'video-block');
  const header = createElement('div', 'video-header');
  const link = createElement('a', 'video-link', `📺 ${title}`);
  link.href = videoUrl(videoID);
  link.target = '_blank';
  const deleteBtn = createElement('button', 'btn-delete', t('delete'));
  deleteBtn.onclick = () => { if (confirm(t('libraryConfirmVideo'))) chrome.storage.local.remove(videoID); };
  header.append(link, deleteBtn);

  const list = createElement('ul', 'note-list');
  list.append(...[...notes].sort((a, b) => a.time - b.time).map((note) => createNoteItem(videoID, note)));
  block.append(header, list);
  block.dataset.title = normalizeText(title);
  return block;
}

function createNoteItem(videoID, note) {
  const item = createElement('li', 'note-item');
  const row = createElement('div', 'note-header-row');

  const timeLink = createElement('a', 'timestamp-link', formatTime(note.time));
  timeLink.href = videoUrl(videoID, note.time);
  timeLink.target = '_blank';

  const content = createElement('div', 'note-content');
  content.append(createElement('span', 'note-text', note.text));
  if (note.image) {
    const img = createElement('img', 'note-image');
    img.src = note.image;
    img.title = t('libraryEnlarge');
    img.onclick = () => { byId('lightbox').firstElementChild.src = note.image; byId('lightbox').showModal(); };
    content.append(img);
  }

  const description = createElement('textarea', 'note-description');
  description.placeholder = t('libraryDescPlaceholder');
  description.maxLength = 250;
  description.value = note.description || '';

  const toggleBtn = createElement('button', 'btn-toggle-desc', '📝');
  const setOpen = (open) => {
    description.style.display = open ? 'block' : 'none';
    toggleBtn.classList.toggle('active', open);
    toggleBtn.title = t(open ? 'libraryDescHide' : 'libraryDescShow');
  };
  const markContent = () => toggleBtn.classList.toggle('has-content', description.value.trim() !== '');
  toggleBtn.onclick = () => {
    const open = description.style.display === 'none';
    setOpen(open);
    if (open) description.focus();
  };
  setOpen(Boolean(note.description?.trim()));
  markContent();

  // Yazma durunca veya kutudan çıkınca kaydet
  let saved = description.value;
  let timer;
  const save = async () => {
    clearTimeout(timer);
    const value = description.value;
    if (value === saved) return;
    saved = value;
    ownWrites.add(videoID);
    await updateRecord(videoID, (record) => {
      const target = record.notes.find((other) => isSameNote(other, note));
      if (target) target.description = value;
    });
    markContent();
    applySearch();
    description.style.borderColor = 'green';
    setTimeout(() => { description.style.borderColor = ''; }, 1000);
  };
  description.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(save, 600); });
  description.addEventListener('change', save);

  const deleteBtn = createElement('button', 'btn-delete-note', '✕');
  deleteBtn.title = t('libraryDeleteNote');
  deleteBtn.onclick = () => {
    if (!confirm(t('libraryConfirmNote'))) return;
    updateRecord(videoID, (record) => { record.notes = record.notes.filter((other) => !isSameNote(other, note)); });
  };

  row.append(timeLink, content, toggleBtn, deleteBtn);
  item.append(row, description);
  return item;
}

// --- ARAMA ---
function applySearch() {
  const term = normalizeText(byId('search-input').value.trim());
  const blocks = [...document.querySelectorAll('.video-block')];
  let visibleCount = 0;
  blocks.forEach((block) => {
    const texts = [...block.querySelectorAll('.note-item')].map((item) =>
      `${item.querySelector('.note-text').textContent}\n${item.querySelector('.timestamp-link').textContent}\n${item.querySelector('textarea').value}`);
    const visible = block.dataset.title.includes(term) || texts.some((text) => normalizeText(text).includes(term));
    block.style.display = visible ? '' : 'none';
    if (visible) visibleCount++;
  });
  byId('no-result-msg').style.display = blocks.length > 0 && visibleCount === 0 ? 'block' : 'none';
}

// --- YEDEKLEME ---
async function exportNotes() {
  const videos = {};
  (await loadRecords()).forEach(({ videoID, ...record }) => { videos[videoID] = record; });
  const blob = new Blob([JSON.stringify({ app: 'VideoMarker', videos }, null, 2)], { type: 'application/json' });
  const link = createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `videomarker-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// Dosyadan gelen notun yalnızca beklenen alanlarını alır; geçersizse null.
function cleanImportedNote(note) {
  if (!note || !Number.isFinite(note.time) || note.time < 0 || typeof note.text !== 'string') return null;
  const clean = { id: typeof note.id === 'string' && note.id ? note.id : createNoteID(), time: note.time, text: note.text };
  if (typeof note.description === 'string') clean.description = note.description;
  if (typeof note.image === 'string' && note.image.startsWith('data:image/')) clean.image = note.image;
  return clean;
}

// Mevcut notları silmez; yalnızca eksik olanları ekler.
async function importNotes(file) {
  let videos;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.app !== 'VideoMarker' || !backup.videos || typeof backup.videos !== 'object') throw new Error('Unknown format');
    videos = Object.entries(backup.videos).filter(([videoID]) => VIDEO_ID_PATTERN.test(videoID));
  } catch {
    showMessage(t('libraryImportError'), 'error');
    return;
  }
  let count = 0;
  for (const [videoID, data] of videos) {
    const imported = normalizeRecord(videoID, data);
    const notes = imported.notes.map(cleanImportedNote).filter(Boolean);
    await updateRecord(videoID, (record) => {
      if (!record.title && typeof imported.title === 'string') record.title = imported.title;
      notes.forEach((note) => {
        if (record.notes.some((other) => other.id === note.id || (other.time === note.time && other.text === note.text))) return;
        record.notes.push(note);
        count++;
      });
    });
  }
  showMessage(t('libraryImported', { count }));
}

// --- BAŞLANGIÇ ---
function renderPage() {
  I18N.apply();
  showMessage('');
  return renderLibrary();
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  const changed = Object.keys(changes).filter((key) => VIDEO_ID_PATTERN.test(key) && !ownWrites.delete(key));
  if (changed.length === 0) return;
  // Açıklama yazılırken listeyi yenileme; sekmeye dönünce yenilenir.
  if (document.activeElement?.matches('.note-description')) needsRender = true;
  else renderLibrary();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && needsRender) renderLibrary(); });

byId('search-input').addEventListener('input', applySearch);
byId('export-btn').onclick = exportNotes;
byId('import-btn').onclick = () => byId('import-file').click();
byId('import-file').onchange = async (e) => {
  const [file] = e.target.files;
  if (file) await importNotes(file);
  e.target.value = ''; // Aynı dosya tekrar seçilebilsin
};
byId('lightbox').onclick = () => byId('lightbox').close();

I18N.ready.then(renderPage);
I18N.onChange(renderPage);
