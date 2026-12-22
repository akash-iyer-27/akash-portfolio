# Akash Ramanathan Iyer — Personal Portfolio Website

A cinematic, Apple-inspired **Midnight Blue** personal portfolio built with **semantic HTML5**, **modern CSS**, and **vanilla JavaScript** (zero frameworks or external JS libraries). Designed to be simple, readable, and easy to explain during your S&AI viva.

## Key Features
- **Midnight Blue Palette**: `#000000` background, `#1D1D1F` surfaces, `#F5F5F7` text, `#86868B` muted text, `#2997FF` accent, and `#64D2FF` glow.
- **Eased Full-Screen Cursor Light**: Smoothly glides behind content using `requestAnimationFrame` and linear interpolation (`lerp`), with a static fallback on touch devices and reduced motion.
- **Auto-Hiding Transparent Navigation**: Plain text links with an active accent underline and a Liquid Glass fullscreen Menu overlay.
- **Apple-Style Scroll Storytelling**: Pinned hero transition, word-by-word scroll-lit intro, two-column editorial About section, horizontal 4-card project scroller (`01 / 04`) with in-place 3D flip cards (3 live demos + *FinePrint* concept card), scroll-drawing education timeline, and animated stat counters.

## Folder Structure

```text
akash-portfolio/
├── index.html                   # Semantic page structure and content
├── styles.css                   # Midnight Blue tokens, Liquid Glass, responsive rules
├── script.js                    # Auto-hiding nav, menu, eased cursor light, scroll logic
├── demos.js                     # In-place flip cards + Converter, Timer, Soccer Game (drawRobot)
├── assets/
│   └── favicon.svg              # Browser tab icon
├── README.md                    # Run & deploy instructions
├── VIVA_GUIDE.md                # Plain-English viva guide + 32 Q&As
└── EDIT_GUIDE.md                # Step-by-step editing guide
```

## How to Run Locally

1. **Quickest option:** Double-click `index.html` to open it in your browser.
2. **Local server option (recommended):** Open a terminal inside this folder and run:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`. Press `Ctrl + C` to stop.

## How to Deploy on GitHub Pages

1. Create a **public** repository on GitHub.
2. Push this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Update portfolio to Midnight Blue"
   git branch -M main
   git remote add origin https://github.com/akash-iyer-27/<your-repo-name>.git
   git push -u origin main
   ```
3. Open **Settings → Pages**, set **Source** to **Deploy from a branch**, pick **`main`** / **`/ (root)`**, and click **Save**.

## External Resources Used
- **Google Fonts** (`Fraunces`, `Inter`, `JetBrains Mono`) loaded via `<link>` in `index.html`, with safe system fallbacks.
- **No external JavaScript libraries.**
