# LittleSlip

A single-file memory receipt booth web app (`index.html`) — no sign-up, no database, and no server storage required. Everything is compressed and shared directly inside the link.

## Screenshots

### Overview & Live Preview
![LittleSlip Overview](Screenshot/Overview.png)

### Memory Items & Secret Messages
![LittleSlip Details](Screenshot/Details.png)

### Receipt Preview & Share Link
![LittleSlip Preview](Screenshot/Preview.png)

## Features

- **Creator Mode**
  - Customize the lightbox title, recipient (`To`), sender (`From`), receipt number, and date
  - Add multiple memory items with ratings or kaomoji/emoji
  - Choose from 3 photo modes: **Upload** (auto-converted to monochrome thermal-print style), **Image URL**, or **Symbol (Emoji)**
  - Add a closing note, a scratch-off secret message, and a hidden coupon behind the barcode
  - Live preview with instant share link generation and copy button
- **Viewer Mode**
  - Interactive thermal printer animation with synthesized printing sound (Web Audio API, toggleable)
  - Scratch-off card to reveal the secret message
  - Clickable barcode Easter egg that opens a secret coupon dialog
  - Export the receipt as a PNG image (via `html2canvas`)

## Share Link Compression & Shortening

Because LittleSlip runs with no backend, receipt data is packed into the URL hash (`#s=...`):

1. **Compact `deflate-raw` Compression:** Strips empty/default fields and compresses the metadata JSON using the browser's built-in `CompressionStream`, cutting text-only link length by ~43%.
2. **No Double Base64 for Images:** Uploaded photos are stored as raw binary bytes instead of Base64 inside JSON, reducing photo-link overhead by ~25% immediately.
3. **Thermal Image Optimization:** Uploaded images are resized to `maxWidth: 200px` and encoded as whichever format is smaller (WebP or JPEG).
4. **Optional One-Click Link Shortener (`ย่อลิงก์`):** Uses `is.gd` (on demand only, when deployed on a public `http://` or `https://` domain such as GitHub Pages) to produce a short shareable URL.
5. **Backward Compatibility:** Older `#data=...` links continue to open normally.

> **Tip for the shortest links:** Uploaded images are embedded directly inside the URL. For very short links (and best compatibility with URL shorteners), use **Symbol** or **Image URL** mode instead.

## Getting Started & Deployment

- **Run locally:** Open [index.html](index.html) directly in your browser.
- **Deploy on GitHub Pages:** Enable GitHub Pages from your main branch (root `/` folder) and the app is ready to share.

## Project Structure

```text
LittleSlip/
├── index.html             # Complete single-file app (HTML, CSS, JS, inline SVG favicon)
├── README.md              # Project documentation
└── Screenshot/
    ├── Overview.png       # Creator workspace & live receipt preview
    ├── Details.png        # Memory items & secret message editors
    └── Preview.png        # Receipt preview & share link card
```
