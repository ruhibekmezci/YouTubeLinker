# VideoMarker for YouTube

**English** · [Türkçe](README.tr.md)

A Chrome extension that turns YouTube into a study desk. Pin notes to the exact second of a video, capture frames, share the moment as a link or QR code, and find everything again in one library.

No account and no server: your notes stay in your browser.

![Pressing Alt+A adds a note, which becomes a yellow marker on the progress bar](docs/gif/en/1-notes.gif)

## How it works

### 1. Pin a note to a moment

Press `Alt + A` while watching. The video pauses, you type your note, and a yellow marker appears on the progress bar. Hover over the marker to read the note, click it to return to that second, or right-click it to edit or delete the note.

### 2. Attach a screenshot

Press `Alt + S` to copy the current frame without the player controls. If you then press `Alt + A` on the same video, the frame is attached to your note.

![Alt+S copies the frame and Alt+A attaches it to a note](docs/gif/en/2-screenshot.gif)

### 3. Share the exact second

`Alt + C` copies a link that opens the video at the current second. It pastes as a clickable title in apps such as Word, Notion and Google Docs, and as plain text with the address elsewhere. `Alt + Q` copies a QR code for the same moment, so you can continue on your phone.

![A timestamped link and a QR code pasted into a document](docs/gif/en/3-share.gif)

### 4. Jump to a time

Right-click the current time in the player, type a time such as `7:45` or `1:02:03`, and press Enter.

![Typing a time into the player to jump there](docs/gif/en/4-jump.gif)

### 5. Find everything in the library

The library lists all your notes by video. Search titles, notes and descriptions, add a longer description to a note, enlarge saved frames, and click a time to open the video right there. You can also back up your notes to a file and restore them.

![Browsing, searching and opening notes in the library](docs/gif/en/5-library.gif)

## Shortcuts

| Shortcut | What it does |
| :--- | :--- |
| `Alt + A` | Add a note at the current second |
| `Alt + S` | Copy the current frame |
| `Alt + C` | Copy a link to the current second |
| `Alt + Q` | Copy a QR code for the current second |

The same actions, the library and the language setting (English or Turkish) are in the extension's toolbar popup.

## Installation

1. Get the code: choose **Code > Download ZIP** on this page and unzip it, or run:
   ```bash
   git clone https://github.com/ruhibekmezci/YouTubeLinker.git
   ```
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** in the top right.
4. Click **Load unpacked** and select the folder that contains `manifest.json`.
5. Refresh any YouTube tabs that were already open.

**Updating:** replace the files in the same folder, then click the reload icon on the extension's card. Do not remove the extension first, because Chrome deletes your notes along with it. Back them up from the library beforehand to be safe.

## Privacy

Notes, descriptions and screenshots are stored in your browser (`chrome.storage.local`) and are not sent to any server. See the [privacy policy](privacy-policy.md) (in Turkish).

| Permission | Why it is needed |
| :--- | :--- |
| `storage`, `unlimitedStorage` | Keep your notes and screenshots on your device |
| `clipboardWrite` | Copy links, frames and QR codes |
| `activeTab` | Let the popup work with the YouTube tab you are on |

The extension runs only on YouTube pages.

## Development

Plain JavaScript with no build step. Run the tests with `node tests/test_suite.js`.

Ideas and bug reports are welcome in [Issues](https://github.com/ruhibekmezci/YouTubeLinker/issues).

---

This project is not affiliated with YouTube or Google. The video in the GIFs is a demo made for this page.
