# EDIT GUIDE — How to Update Your Portfolio

Every editable placeholder in `index.html` is marked with an HTML comment:
`<!-- EDIT: ... -->`

Use **Find** (`Cmd + F` on Mac, `Ctrl + F` on Windows) in your editor to search for `EDIT:` or `PLACEHOLDER`.

---

## 1. Change Your Name & Tagline
Open **`index.html`**:
- **Browser tab title**: edit `<title>Akash Ramanathan Iyer — Student Portfolio</title>`.
- **Hero headline**: search for `<!-- EDIT: Your full name -->` to change `.hero-first` (`Akash`) and `.hero-last` (`Ramanathan Iyer`).
- **Subtitle**: search for `<!-- EDIT: Your role / tagline -->`.
- **Footer**: edit `&copy; 2026 Akash Ramanathan Iyer`.

## 2. Change Your Biography & Currently Learning List
Open **`index.html`** and scroll to `#about`:
- Search for `<!-- EDIT: Your biography -->` to update `.bio-lead` and `.bio-body`.
- Search for `<!-- EDIT: Add or remove topics as you learn new ones -->` to add, remove, or edit `<li class="chip glass">...</li>` chips in **Currently learning** (for example, deleting or re-adding `JavaScript`).

## 3. Update Projects (4 In-Place Flip Cards)
Open **`index.html`** and scroll to `#projects`:
- **Card 01 (*The Digital Detective*)**: Real GitHub link is `https://github.com/akash-iyer-27/digital-detective-8028`. Expand `<details class="mission-details">` to link individual mission folders if desired.
- **Card 02 (*Wait A Second*)**: Remove any technology chip you did not use (marked with `<!-- EDIT: remove any technology you did not actually use -->`). You can also adjust the short honesty note inside **`demos.js`**.
- **Card 03 (*Robosoccer Robot*)**: Update the description or skill chips inside `.project-card__front` if your team adds new details.
- **Card 04 (*FinePrint*)**:
  - Update the description or add a placement/tech stack later near `<!-- EDIT: Update description or add a placement/tech stack here later if earned -->`.
  - Add or remove bullet items under `<!-- EDIT: Add or remove planned feature items here -->`.
  - Update the team name or teammate names under `<!-- EDIT: Update team name or add teammate names here -->`.

### Customise the Flipped Card Lift Effect (`styles.css`)
At the top of **Section 10 (`PROJECTS SECTION`)** in **`styles.css`**, edit `--card-lift-scale`:
```css
.projects-pin-wrapper {
  --card-lift-scale: 1.06; /* Desktop lift amount */
}
```
- Increase or decrease slightly (e.g., `1.04` or `1.08`) to adjust how far a flipped card lifts forward.
- Set `--card-lift-scale: 1;` (and update the tablet media query if desired) to turn the lift effect off completely.

### Customise Demo Settings & Robot Colours (`demos.js`)
At the very top of **`demos.js`**, change these constants:
```js
const TIMER_PRESETS = [25, 45, 60]; // Focus timer preset buttons (minutes)
const MATCH_SECONDS = 60;           // Soccer match duration (seconds)
const WIN_SCORE = 5;                // First to this many goals wins immediately
const AI_LEVELS = {
  easy:   { speed: 170, reactionMs: 280 },
  medium: { speed: 235, reactionMs: 140 },
  hard:   { speed: 300, reactionMs: 60 },
};

const ROBOT_COLORS = {
  player:   { bodyTop: "#4EA8FF", bodyBottom: "#2997FF", eye: "#64D2FF", led: "#64D2FF", ... },
  computer: { bodyTop: "#A1A1A6", bodyBottom: "#86868B", eye: "#FFFFFF", led: "#F5F5F7", ... },
};
```

## 5. Update Achievements & Stat Counters
Open **`index.html`** and scroll to `#achievements`:
- **Counters**: edit `data-counter="9"`, `data-counter="2"`, or `data-counter="6"` (and `data-suffix="+"`).
- **Achievement cards 01 & 02**: *2nd Place – Robo Soccer* and *3rd Place – InnovateX Hackathon* are filled in with real details; edit them directly inside `.achievements-grid` if needed.

## 6. Edit Education
Open **`index.html`** and scroll to `#education`. All four entries use your real details (newest first):
- **Newton School of Technology** (`2026 – PRESENT`, `SEMESTER 1`)
- **BASE PU College** (`2024 – 2026`, `CLASS 11 – 12`)
- **Smt. Nirmala K Thakkar English Medium High School** (`2019 – 2024`, `CLASS 6 – 10`)
- **V. S. Pillay English Medium School** (`2014 – 2019`, `CLASS 1 – 5`)

To update this section:
- **Change years or labels**: edit the `<p class="mono-muted">` date range or `<span class="timeline-side-label mono-muted">` label inside any card.
- **Add another entry**: copy one `<article class="timeline-item reveal">...</article>` block, paste it in chronological order (newest first), and adjust `--stagger-delay` if desired.
- **Keep About consistent**: if you change a school name, also update the `SCHOOLING` row inside `#about`.

## 7. Change Colours (Midnight Blue Palette)
Open **`styles.css`** and edit the 6 variables inside `:root` at the top:
```css
:root {
  --bg-main: #000000;          /* page background */
  --bg-surface: #1D1D1F;       /* cards, panels */
  --text-main: #F5F5F7;        /* headings and body */
  --text-secondary: #86868B;   /* muted text, labels */
  --accent: #2997FF;           /* active states, links, small labels */
  --accent-glow: #64D2FF;      /* cursor light, soft glows, hover outlines */
}
```
Glows, glass highlights, hover outlines, and active underlines update automatically.

## 8. Change Fonts
1. Pick fonts on [fonts.google.com](https://fonts.google.com/) and copy the `<link>` tag.
2. Replace the Google Fonts `<link>` in **`index.html`**.
3. Update `--font-serif`, `--font-sans`, or `--font-mono` inside `:root` in **`styles.css`**.

## 9. Edit Contact Links & Resume
Open **`index.html`** and scroll to `#contact`:
- **Email (Gmail compose button)**: change the `to=` and `su=` parts in:
  `https://mail.google.com/mail/?view=cm&fs=1&to=akash.iyer.27@gmail.com&su=Hello%20Akash`
- **Email (fallback `mailto:` text link)**: update `href="mailto:akash.iyer.27@gmail.com"` and the visible text right below the buttons.
- **GitHub**: `https://github.com/akash-iyer-27` (opens in a new tab).
- **LinkedIn**: `https://www.linkedin.com/in/akash-iyer-8957b9426` (opens in a new tab).
- **Resume**: search for `<!-- EDIT: put your resume file path or link in data-resume-url -->` on `#resume-link`.
  - Paste any shareable URL (or a local file path like `assets/resume.pdf`) into `data-resume-url`.
  - When using Google Drive, set sharing permissions to **"Anyone with the link can view"** so visitors aren't blocked by a sign-in wall.
  - `initResumeLink()` in `script.js` updates the button automatically without editing any JavaScript.
