// i18n.js - Arayüz metinleri ve dil seçimi (content script, popup ve kütüphane ortak kullanır)
// Yeni dil eklemek için: MESSAGES içine bir blok, LANGUAGES içine bir satır ekleyin.

const I18N = (() => {
  const STORAGE_KEY = 'settings:language'; // "auto" | "tr" | "en"

  const LANGUAGES = { tr: 'Türkçe', en: 'English' };

  const MESSAGES = {
    tr: {
      languageLabel: 'Dil',
      languageAuto: 'Otomatik',
      cancel: 'İptal',
      save: 'Kaydet',
      delete: 'Sil',
      linkText: '"{title}" dakika: {time}',

      // Video sayfası
      noteAddTitle: 'Not Ekle ({time})',
      noteEditTitle: 'Notu Düzenle ({time})',
      notePlaceholder: 'Notunuzu buraya yazın...',
      screenshotAttached: 'Ekran görüntüsü nota eklenecek',
      screenshotRemove: 'Görüntüyü çıkar',
      noteSaved: '✅ Not Kaydedildi!',
      noteImageSaved: '✅ Not + Resim Kaydedildi!',
      noteUpdated: '✏️ Not Güncellendi',
      noteDeleted: '🗑️ Not Silindi',
      linkCopied: '✅ Link Kopyalandı!',
      screenshotCopied: '📸 Ekran Görüntüsü Kopyalandı!',
      qrCopied: '📱 QR Kod Kopyalandı!',
      jumpHint: 'Sağ Tık: Manuel Süre Gir',
      jumped: '🚀 Işınlandı: {time}',
      errJumpInvalid: '❌ Geçersiz süre! Örnek: 1:23:45',
      errJumpTooLong: '❌ Süre video uzunluğunu aşıyor!',
      errNoVideo: '❌ Video bulunamadı!',
      errAdPlaying: '⏳ Reklam oynuyor, bitince tekrar deneyin.',
      errClipboard: '❌ Panoya kopyalanamadı!',
      errScreenshot: '❌ Ekran görüntüsü alınamadı!',
      errStorage: '❌ Kaydedilemedi! Sayfayı yenileyip tekrar deneyin.',

      // Açılır pencere
      popupLoading: 'Veriler alınıyor...',
      popupReady: 'Hazır! İşlem seçin:',
      popupCopyLink: '🔗 Link Kopyala',
      popupScreenshot: '📸 Resim Çek',
      popupQr: '📱 QR Kod',
      popupAddNote: '📌 Not Ekle',
      popupLibrary: '📚 Kütüphaneyi Aç',
      popupShortcuts: 'Kısayollar: Alt+C link, Alt+S resim, Alt+Q QR, Alt+A not',
      popupNotVideo: 'Bu sekmede bir YouTube videosu açık değil.',
      popupNoConnection: 'Bağlantı kurulamadı. Sayfayı yenileyin.',

      // Kütüphane
      libraryPageTitle: 'YouTube Video Notları - Kütüphane',
      libraryTitle: '📚 Video Notları Kütüphanem',
      librarySearch: '🔍 Video başlığı, not veya açıklamalarda ara...',
      libraryEmpty: 'Henüz kaydedilmiş not yok...',
      libraryNoResult: 'Aradığınız kriterlere uygun not bulunamadı.',
      libraryStorage: 'Depolama: {size} MB',
      libraryExport: '⬇️ Yedekle',
      libraryImport: '⬆️ Yedekten Yükle',
      libraryImported: '{count} yeni not yüklendi.',
      libraryImportError: 'Bu dosya geçerli bir yedek değil.',
      libraryConfirmVideo: 'Bu videonun tüm notları silinsin mi?',
      libraryConfirmNote: 'Bu not silinsin mi?',
      libraryDeleteNote: 'Notu Sil',
      libraryEnlarge: 'Resmi Büyüt',
      libraryDescShow: 'Açıklama Ekle / Göster',
      libraryDescHide: 'Açıklamayı Gizle',
      libraryDescPlaceholder: 'Detaylı açıklama ekle...',
      libraryUntitled: 'Video ID: {id}'
    },
    en: {
      languageLabel: 'Language',
      languageAuto: 'Automatic',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      linkText: '"{title}" at {time}',

      noteAddTitle: 'Add Note ({time})',
      noteEditTitle: 'Edit Note ({time})',
      notePlaceholder: 'Write your note here...',
      screenshotAttached: 'Screenshot will be attached to the note',
      screenshotRemove: 'Remove screenshot',
      noteSaved: '✅ Note saved!',
      noteImageSaved: '✅ Note and image saved!',
      noteUpdated: '✏️ Note updated',
      noteDeleted: '🗑️ Note deleted',
      linkCopied: '✅ Link copied!',
      screenshotCopied: '📸 Screenshot copied!',
      qrCopied: '📱 QR code copied!',
      jumpHint: 'Right-click: enter a time',
      jumped: '🚀 Jumped to {time}',
      errJumpInvalid: '❌ Invalid time! Example: 1:23:45',
      errJumpTooLong: '❌ That time is past the end of the video!',
      errNoVideo: '❌ No video found!',
      errAdPlaying: '⏳ An ad is playing. Try again when it ends.',
      errClipboard: '❌ Could not copy to the clipboard!',
      errScreenshot: '❌ Could not take a screenshot!',
      errStorage: '❌ Could not save! Refresh the page and try again.',

      popupLoading: 'Loading...',
      popupReady: 'Ready! Choose an action:',
      popupCopyLink: '🔗 Copy Link',
      popupScreenshot: '📸 Screenshot',
      popupQr: '📱 QR Code',
      popupAddNote: '📌 Add Note',
      popupLibrary: '📚 Open Library',
      popupShortcuts: 'Shortcuts: Alt+C link, Alt+S screenshot, Alt+Q QR, Alt+A note',
      popupNotVideo: 'There is no YouTube video open in this tab.',
      popupNoConnection: 'Could not connect. Please refresh the page.',

      libraryPageTitle: 'YouTube Video Notes - Library',
      libraryTitle: '📚 My Video Notes Library',
      librarySearch: '🔍 Search video titles, notes or descriptions...',
      libraryEmpty: 'No saved notes yet...',
      libraryNoResult: 'No notes match your search.',
      libraryStorage: 'Storage: {size} MB',
      libraryExport: '⬇️ Back Up',
      libraryImport: '⬆️ Restore Backup',
      libraryImported: 'New notes restored: {count}',
      libraryImportError: 'This file is not a valid backup.',
      libraryConfirmVideo: 'Delete all notes for this video?',
      libraryConfirmNote: 'Delete this note?',
      libraryDeleteNote: 'Delete Note',
      libraryEnlarge: 'Enlarge image',
      libraryDescShow: 'Add / Show Description',
      libraryDescHide: 'Hide Description',
      libraryDescPlaceholder: 'Add a detailed description...',
      libraryUntitled: 'Video ID: {id}'
    }
  };

  let setting = 'auto';
  const listeners = [];

  function browserLanguage() {
    return chrome.i18n.getUILanguage().toLowerCase().startsWith('tr') ? 'tr' : 'en';
  }

  function language() {
    return LANGUAGES[setting] ? setting : browserLanguage();
  }

  function t(key, params = {}) {
    const text = MESSAGES[language()][key] ?? MESSAGES.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  // data-i18n: metin, data-i18n-placeholder: placeholder
  function apply(root = document) {
    document.documentElement.lang = language();
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    root.querySelectorAll('select[data-language-select]').forEach(fillSelect);
  }

  function fillSelect(select) {
    const options = [['auto', t('languageAuto')], ...Object.entries(LANGUAGES)];
    select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
    select.value = LANGUAGES[setting] ? setting : 'auto';
    select.setAttribute('aria-label', t('languageLabel'));
    select.onchange = () => chrome.storage.local.set({ [STORAGE_KEY]: select.value });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[STORAGE_KEY]) return;
    setting = changes[STORAGE_KEY].newValue || 'auto';
    listeners.forEach((callback) => callback());
  });

  const ready = chrome.storage.local.get(STORAGE_KEY).then((result) => {
    setting = result[STORAGE_KEY] || 'auto';
  });

  return { t, apply, ready, language, onChange: (callback) => listeners.push(callback) };
})();
