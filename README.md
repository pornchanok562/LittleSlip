# LittleSlip

🧾 **Live demo:** [littleslip.fayristt.workers.dev](https://littleslip.fayristt.workers.dev)

A memory receipt booth web app (`index.html`) — no sign-up and no database. Receipts are compressed and shared directly inside the link, and an optional tiny Cloudflare API can turn that long link into a short one (`/#r=abc1234`).

## Try it

Open **https://littleslip.fayristt.workers.dev**, build your own memory receipt, press `สร้างลิงก์ส่งให้เพื่อน` and then `ย่อลิงก์` to get a short link you can send to a friend.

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
4. **One-Click Link Shortener (`ย่อลิงก์`):** Sends the packed receipt to the app's own `/api/save` (Cloudflare Worker + KV) and gets back a 7-character id, so links stay short **even with uploaded photos**, e.g. `https://your-site.pages.dev/#r=aB3dE9x`. The stored data is deleted automatically after **90 days**. If the API is unavailable, it falls back to `is.gd` (only for links under ~4,500 characters, not on localhost).
5. **Backward Compatibility:** Older `#data=...` links continue to open normally.

> **Tip for the shortest links:** Uploaded images are embedded directly inside the URL. For very short links (and best compatibility with URL shorteners), use **Symbol** or **Image URL** mode instead.

## Getting Started & Deployment

- **Live site:** https://littleslip.fayristt.workers.dev
- **Run locally (no shortener):** Open [index.html](index.html) directly in your browser.
- **Run locally (with shortener):** `npx wrangler dev`
- **Deploy on Cloudflare (recommended):** the repo is a Cloudflare Worker with static assets (`worker.js` + `wrangler.jsonc`).
  1. Cloudflare dashboard → Workers & Pages → Create application → From Git repository → pick this repo
  2. Leave the defaults (deploy command `npx wrangler deploy`) and press Deploy. The `SLIPS` KV namespace is created automatically on the first deploy; if it isn't, create one under Storage & Databases → KV and put its id in `wrangler.jsonc` (`"kv_namespaces": [{ "binding": "SLIPS", "id": "..." }]`)
- **Static-only hosting (GitHub Pages):** works for long `#s=` links; to use the shortener, deploy the Worker on Cloudflare and set `API_BASE` in `index.html` to its URL.

> **Privacy:** only receipts whose owner presses `ย่อลิงก์` are stored on the server (the `#s=` links never leave the browser). Anyone with a short link can open it until it expires.

## Project Structure

```text
LittleSlip/
├── index.html             # Complete front-end (HTML, CSS, JS, inline SVG favicon)
├── worker.js              # /api/save and /api/r/:id (Cloudflare Worker + KV)
├── wrangler.jsonc         # Worker config (static assets + KV binding)
├── .assetsignore          # files that must not be served as web pages
└── Screenshot/
    ├── Overview.png       # Creator workspace & live receipt preview
    ├── Details.png        # Memory items & secret message editors
    └── Preview.png        # Receipt preview & share link card
```
