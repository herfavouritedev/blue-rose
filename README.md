# Royal Blue Garden 💙

A private, glittery-black & royal-gold interactive web gift built with **Vite + vanilla ES modules + Canvas 2D**. Locked behind a secret date gate, it grows 3/4 velvet blue roses and ice-blue lilies on green stems, subtly woven with **"I love you"** across **228 languages**, followed by a typewriter letter, background music, and a zoomable royal photo gallery.

---

## Features

- **Secret Password Gate**: Compares normalized numeric/date input (`DDMMYYYY`, `DD-MM-YYYY`, `DD/MM/YYYY`) against a **SHA-256 hash** via Web Crypto (`crypto.subtle`) — the plaintext password is never stored in source code.
- **Procedural Botanical Bouquet**: Offscreen-cached 3/4 cupped velvet blue roses (logarithmic spiral core, 5 petal layers, rolled rim highlights, green sepals, 5-leaflet serrated leaves) and white ice-blue (or pink) lilies with golden stamens, tied with a satin gold bow.
- **228 Languages**: Floating phrases and subtle petal calligraphy starting with English, Hindi, and Rajasthani dialects before cycling globally, using self-hosted `@fontsource` fonts (zero external runtime calls).
- **Adaptive Performance**: Probes device capabilities and runs a live FPS governor (`low` / `medium` / `high` tiers) to stay smooth on low-end phones and tablets alike.
- **Typewriter Message & Crown Easter Egg**: Line-by-line glowing reveal with a **Skip animation** option, live *"Days Together"* counter, and a secret message when tapping the crown 3 times.
- **Zoomable Photo Gallery**: Responsive gold-framed gallery with click-to-zoom / click-to-zoom-out lightbox.
- **Background Music**: Off by default, loops `public/audio/music.mp3` (with a built-in Web Audio chime fallback).
- **Private & Share-Safe**: Includes `robots.txt` (`Disallow: /`), `<meta name="robots" content="noindex,nofollow">`, and `X-Robots-Tag` headers in `vercel.json` / `netlify.toml`.

---

## 1. Setup & Run Locally

**Prerequisites:** [Node.js](https://nodejs.org/) v18+ (tested on Node v22).

```bash
# 1. Clone the repository
git clone https://github.com/herfavouritedev/blue-rose.git
cd blue-rose

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Build for production (outputs to dist/)
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## 2. How to Change the Secret Password

The gate never stores the password in plain text — it checks the **SHA-256 hash** of the normalized input (spaces, `-`, `/`, and `.` are stripped automatically so `19032024`, `19-03-2024`, and `19/03/2024` all match).

1. **Generate the SHA-256 hash** for your new digits/code (strip dashes/spaces first, e.g. `25122025`):

   Using **Node.js** (Mac / Linux / Windows):
   ```bash
   node -e "console.log(require('crypto').createHash('sha256').update('25122025').digest('hex'))"
   ```

   Or using **PowerShell** (Windows):
   ```powershell
   [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes("25122025"))).Replace("-","").ToLower()
   ```

2. Open [`src/config.js`](src/config.js) and replace `passwordHash` with the 64-character hex string:
   ```js
   passwordHash: 'your-new-64-char-sha256-hex-digest',
   ```

3. *(Optional)* Update the gate hint and `anniversaryDate` (`YYYY-MM-DD`) in [`src/config.js`](src/config.js):
   ```js
   anniversaryDate: '2024-03-19',
   gate: {
     // ...
     wrongHint: 'Hint: the day it all began 💙',
   },
   ```

> **Note:** Unlock state is cached for the browser tab session in `sessionStorage` (`royal_garden_unlocked_v1`). Open an Incognito/Private window or clear `sessionStorage` to re-test the gate screen after changing the hash.

---

## 3. How to Change, Add, or Remove Images

The gallery loads static images from the [`public/`](public/) directory and displays them in a responsive grid with click-to-zoom support.

1. **Prepare your images**:
   - Compress photos before adding them (recommended: `.jpg` or `.webp`, max ~1200 px wide, under ~400 KB each for fast mobile loading).
2. **Place the files in `public/`**:
   - By default, the project looks for `public/img1.jpg` through `public/img7.jpg`.
   - You can simply overwrite `img1.jpg`–`img7.jpg` with your own photos, **or** add new filenames (e.g. `public/photos/pic1.webp`).
3. **Update `photos` in [`src/config.js`](src/config.js)**:
   ```js
   photos: [
     { src: './img1.jpg', alt: 'Royal portrait 1' },
     { src: './img2.jpg', alt: 'Royal portrait 2' },
     // Add or remove entries as needed:
     { src: './photos/pic1.webp', alt: 'Special moment' },
   ],
   ```
   - **Want to hide the gallery completely?** Set `photos: []` in [`src/config.js`](src/config.js) (or leave `public/` empty of those files — missing images are automatically skipped without errors, and if none exist, the entire gallery section hides cleanly).

---

## 4. Customizing Messages, Lilies, Music & Languages

- **Messages & Signature**: Edit `introLine`, `heartfeltLines`, `closingLine`, `signature`, `crownSecret`, and `artist` in [`src/config.js`](src/config.js).
- **Lily Colour**: In [`src/config.js`](src/config.js), set:
  ```js
  lilyColor: 'white', // 'white' (ice-blue shaded) or 'pink'
  ```
- **Background Music**:
  - Replace [`public/audio/music.mp3`](public/audio/music.mp3) with your own compressed MP3 (recommended: ~128 kbps, under 3 MB).
  - Or set `customAudioPath: ''` in [`src/config.js`](src/config.js) to use the built-in Web Audio chime & pad synthesizer.
- **Languages**: Edit [`src/data/languages.json`](src/data/languages.json) (see [`languages-review.md`](languages-review.md) for dialect notes).

---

## 5. Deployment

### Vercel (Recommended)
1. Push your repository to GitHub (keep the repository **private** if you want it extra private).
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Deploy — [`vercel.json`](vercel.json) automatically applies `X-Robots-Tag: noindex, nofollow` and long-cache headers.

### Netlify
1. Import the repo at [app.netlify.com/start](https://app.netlify.com/start).
2. **Build Command:** `npm run build` | **Publish Directory:** `dist` ([`netlify.toml`](netlify.toml) is pre-configured).

### GitHub Pages
1. In [`vite.config.js`](vite.config.js), change `base: './'` to `base: '/<your-repo-name>/'` (for example, `base: '/blue-rose/'`).
2. Run `npm run build` and deploy the `dist/` folder to `gh-pages`.

---

## Project Structure

```text
├─ index.html                 # Gate + Garden HTML shell
├─ vite.config.js             # Vite build & chunk splitting config
├─ vercel.json / netlify.toml # Privacy & static cache headers
├─ languages-review.md        # Notes on regional/dialect phrases
├─ public/
│  ├─ img1.jpg ... img7.jpg   # Gallery images
│  ├─ audio/music.mp3         # Background music (looped)
│  ├─ favicon.svg / icons     # PWA icons & manifest
│  ├─ robots.txt              # Disallows search indexing
│  └─ sw.js                   # Minimal offline static cache
└─ src/
   ├─ config.js               # All editable text, password hash, photos, audio
   ├─ main.js                 # Bootloader & lazy-loading after gate unlock
   ├─ gate.js                 # Password normalization & SHA-256 verification
   ├─ garden.js               # Bouquet layout, choreography & render loop
   ├─ flowers/                # Offscreen rose, lily, leaf & stem renderers
   ├─ fx/                     # Glitter starfield & tap sparkle bursts
   ├─ perf/                   # Hardware tiering & live FPS governor
   ├─ ui/                     # Typewriter message, counters, music & gallery
   ├─ data/languages.json     # 228 translations
   └─ styles/main.css         # Responsive royal black/gold/sapphire theme
```
