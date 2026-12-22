# VIVA GUIDE — Akash Ramanathan Iyer Portfolio

This guide explains how **every part** of your actual portfolio website works, in plain English, referencing the real files, CSS classes, and JavaScript functions.

---

## 1. Whole-Site Walkthrough (Memorise This!)

Here is what happens from the moment the page loads to the first scroll:

1. **Browser reads `index.html`** from top to bottom. It loads the favicon, Google Fonts (`Fraunces`, `Inter`, `JetBrains Mono`), `styles.css`, and defers `script.js` so HTML renders first.
2. **Ambient Midnight Blue layer paints behind everything**: `div.ambient-bg` renders soft blurred blue and ice blobs plus a subtle dot grid so Liquid Glass panels have soft light to refract.
3. **Full-screen cursor light layer mounts**: `div#cursor-light` sits fixed behind all content (`z-index: -1`) and softly tracks the pointer using linear interpolation (`lerp`). On touch devices or reduced motion, a faint static glow (`.hero-static-glow`) displays in the hero instead.
4. **Hero entrance plays**: The transparent top navigation bar shows plain text links and the Liquid Glass Menu pill button. Inside `#home`, `Akash` renders largest above `Ramanathan Iyer`, beside and slightly in front of the larger blue/ice 3D glass prism sculpture. Elements fade up in sequence via `.hero-reveal`.
5. **`DOMContentLoaded` runs `script.js`**: It initializes 8 small functions — `initHeaderScroll()`, `initMenu()`, `initActiveNav()`, `initScrollReveal()`, `initPinnedSections()`, `initCursorLight()`, `initTilt()`, and `initCounters()`.
6. **Scrolling drives Apple-style motion**:
   - **Auto-hiding navbar**: `initHeaderScroll()` hides `#site-header` (`is-hidden`) when scrolling down and brings it back immediately when scrolling up.
   - **Hero transition**: The hero stays pinned (`position: sticky` inside `.hero-pin-wrapper`). As progress moves `0 → 1`, the name scales down and fades while the glass prism shrinks, shifts, and rotates.
   - **About**: Each word in the intro statement brightens from `0.22` to `1`. Underneath, a balanced two-column CSS Grid displays the biography on the left and detail rows + learning chips on the right.
   - **Projects**: Opens directly with `03 Projects` and a horizontal progress indicator (`01 / 04` + thin bar). On desktop, vertical scroll translates `.projects-track` horizontally across all 4 cards (*The Digital Detective*, *Wait A Second*, *Robosoccer Robot*, and *FinePrint*). Clicking any card flips it **in place** using 3D CSS (`rotateY(180deg)`) without moving the page.
   - **Education**: Narrower cards (`max-width: 800px`) beside a thin timeline line that draws downward with `scaleY()`.
   - **Achievements**: Stat counters animate smoothly to `9`, `2`, and `6+` when scrolled into view.

---

## 2. Core Web Concepts (Using Real Code From This Site)

### Midnight Blue Colour Palette (CSS Custom Properties)
All colours are defined **once** inside `:root` at the top of `styles.css`:
```css
:root {
  --bg-main: #000000;          /* page background */
  --bg-surface: #1D1D1F;       /* cards, panels */
  --text-main: #F5F5F7;        /* headings and body */
  --text-secondary: #86868B;   /* muted text, labels */
  --accent: #2997FF;           /* active states, links, small labels */
  --accent-glow: #64D2FF;      /* cursor light, glows, hover outlines */
}
```
Transparent tints are derived using `color-mix(in srgb, var(--accent-glow) 16%, transparent)` so changing one variable updates glows, borders, and glass highlights everywhere.

### Auto-Hiding Transparent Navigation (`initHeaderScroll`)
- `#site-header` has a subtle top-to-transparent gradient (`linear-gradient(to bottom, rgba(0,0,0,0.62), rgba(0,0,0,0))`) and `.nav-links` has a light `backdrop-filter: blur(10px)` so text stays legible over scrolling content.
- `initHeaderScroll()` compares `window.scrollY` with `lastScrollY`:
  - Near the top (`currentY < 80`) or while the fullscreen menu is open → always visible.
  - Scrolling down (`currentY > lastScrollY + 6`) → adds `.is-hidden`, sliding the bar up with `transform: translateY(-110%)`.
  - Scrolling up (`currentY < lastScrollY - 6`) → removes `.is-hidden`.
- Each section has `scroll-margin-top: 84px;` so anchor clicks never hide headings under the bar.

### Full-Screen Eased Cursor Light (`initCursorLight`)
- `#cursor-light` is a fixed full-screen layer (`position: fixed; inset: 0; pointer-events: none; z-index: -1`).
- Instead of snapping directly to the mouse, `initCursorLight()` uses **linear interpolation (`lerp`)** inside `requestAnimationFrame()`:
  ```js
  function lerp(current, target, amount) {
    return current + (target - current) * amount;
  }
  ```
- Each frame, `currentX` and `currentY` move `8.5%` closer to `targetX` / `targetY` and update CSS custom properties `--mx` and `--my`.
- On `mouseleave`, `.is-visible` is removed so the glow fades out.
- On touch devices (`hover: none`) or when `prefers-reduced-motion: reduce` is enabled, it stays disabled and `.hero-static-glow` provides a faint static glow.

### About Two-Column Editorial Layout (`#about`)
Inside `#about`, `.about-grid` uses **CSS Grid** (`grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr)`) on desktop to pair the biography column (left) with the detail rows (`EDUCATION`, `SCHOOLING`, `INTERESTS`) and `CURRENTLY LEARNING` chips (right). Generous spacing and a `max-width` of `62ch` keep text comfortable to read. Below `1024px`, it collapses cleanly to a single column.

### Contact Links, Gmail Compose & Config-Driven Resume (`script.js`)
- **Gmail compose URL**: the **Email** pill opens Gmail's web compose window using query parameters:
  - `view=cm` — compose mode (new email)
  - `fs=1` — full-screen compose layout
  - `to=akash.iyer.27@gmail.com` — recipient address
  - `su=Hello%20Akash` — subject line (`%20` is a URL-encoded space)
- **`mailto:` vs web compose**: the small email address underneath uses `mailto:akash.iyer.27@gmail.com` so visitors who prefer Apple Mail, Outlook, or another default app can click it directly, while Gmail users get an instant web tab.
- **External links (`target="_blank" rel="noopener noreferrer"`)**: Email (Gmail), GitHub, LinkedIn, and Resume open in new tabs. `rel="noopener noreferrer"` prevents the new tab from accessing `window.opener` and protects privacy.
- **Config-Driven Resume (`initResumeLink()`)**: reads `data-resume-url` using `resumeLink.dataset.resumeUrl`. Currently set to your Google Drive viewer link, so it activates automatically with `target="_blank"`, `rel="noopener noreferrer"`, and the label `"Resume"`. If ever emptied, it falls back cleanly to a disabled `"Resume · coming soon"` state.

### Reusing the Flip Card for a Text-Only Back Face (*FinePrint*)
Card 04 (**FinePrint**) uses the exact same 3-layer HTML structure (`.project-card` → `.project-card__inner` → `.project-card__front` / `.project-card__back`) and the same `flipCard()` / `unflipCard()` functions in `demos.js`. Because its back face is static concept info rather than a live demo, `flipCard()` sets `activeCleanup = null`, skips calling any `init...()` function, and `unflipCard()` leaves its static markup untouched while still handling `inert`, `aria-expanded`, `Escape`, and `preventScroll` focus return.

### Horizontal Project Scroller (`#projects`)
- On desktop (`> 1024px`), `.projects-pin-wrapper` (`min-height: 220vh`) supplies vertical scroll distance while `.projects-sticky` (`position: sticky; top: 0`) holds the section on screen.
- `getScrollProgress(projectsWrapper)` converts scroll position into `0 → 1`.
- JavaScript shifts `.projects-track` left by `-p * maxShift`, where:
  ```js
  const maxShift = Math.max(0, projectsTrack.scrollWidth - window.innerWidth);
  ```
  Because `.projects-track` has matching left and right padding, card 01 starts cleanly on screen and card 03 finishes cleanly on screen with no empty gap.
- It also updates `#projects-counter` (`01 / 03` → `03 / 03`) and `#projects-progress-fill`.
- Project 01 uses a native HTML `<details>` / `<summary>` drawer for **View all 9 missions** so the card stays compact without extra JavaScript.
- On tablet/mobile (`<= 1024px`), `.projects-viewport` switches to native swipe scroll (`overflow-x: auto; scroll-snap-type: x mandatory`).

### Core HTML, CSS & JS Foundations
- **Semantic HTML5**: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<figcaption>`, `<details>`, `<summary>`, `<footer>`.
- **Flexbox vs Grid**: Flexbox for 1D rows (navbar, chip tags, horizontal projects track, contact pills); Grid for 2D layouts (hero columns, about grid, stats row, achievements grid).
- **Box Model**: `box-sizing: border-box` keeps padding and borders inside declared widths.
- **Liquid Glass (`.glass`)**: translucent gradient + `backdrop-filter: blur(20px) saturate(180%)` + `-webkit-backdrop-filter` + thin border + inset top highlight + cursor specular sheen (`.glass::after`) + `@supports` fallback.
- **Concentric Corners**: inner elements subtract parent padding (e.g., `36px - 18px = 18px` on the project preview frame inside `.project-card__front`).
- **3D Glass Sculpture**: pure CSS 3D using `perspective`, `transform-style: preserve-3d`, six `.prism-face` panels (`translateZ(110px)`), and `@keyframes prismSpin`.
- **Fullscreen Menu (`initMenu`)**: toggles `.is-open`, updates `aria-hidden` / `aria-expanded`, locks body scroll, traps `Tab` focus inside the overlay, closes on `Escape`, and returns focus to `#menu-toggle`.
- **Scroll Reveals (`initScrollReveal`)**: `IntersectionObserver` adds `.is-visible` once when an element enters the viewport, then calls `obs.unobserve(el)`.

---

## 2B. In-Place 3D Flip Cards & Interactive Demos (`demos.js`)

All three live demos live inside **`demos.js`** (loaded with `defer` after `script.js`), so `script.js` stays short and easy to read.

### Why We Replaced the Modal With an In-Place Flip Card
Previously, opening a `<dialog>` modal locked body scrolling (`overflow: hidden`) and shifted focus without `preventScroll`, which caused browsers to jump the pinned horizontal scroller back to the top. Flipping the card **in place** keeps the exact scroll position untouched, keeps the same card width and height, and feels like turning over a physical card.

### How the 3-Layer 3D Flip Card Works
1. **`.project-card` (outer wrapper)**: holds the fixed card size (`clamp(320px, 50vw, 640px)` × `clamp(500px, 74vh, 650px)`), hover tilt, and `perspective: 1200px` so the rotation looks three-dimensional.
2. **`.project-card__inner` (rotating layer)**: uses `transform-style: preserve-3d` and `transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)`. Adding `.is-flipped` applies `transform: rotateY(180deg)`.
3. **`.project-card__front` & `.project-card__back`**: both share `position: absolute; inset: 0;` and `backface-visibility: hidden` (plus `-webkit-backface-visibility: hidden` for Safari). The back face is pre-rotated `rotateY(180deg)` so it reads normally once turned over.

### Focus, `inert` & Lazy Demo Cleanup (`flipCard` / `unflipCard`)
- Only **one** card can be flipped at a time: `flipCard(card)` automatically calls `unflipCard(activeFlippedCard)` first.
- The hidden face gets the HTML **`inert`** attribute and `aria-hidden="true"`, preventing keyboard users from tabbing onto an invisible face.
- `aria-expanded` on `[data-flip-open]` switches between `"false"` and `"true"`.
- Every focus move uses `element.focus({ preventScroll: true })` so the browser never jumps the page.
- Demos initialise **lazily** on flip (`initNumberConverter()`, `initFocusTimer()`, `initSoccerGame()`) and return a cleanup callback stored in `activeCleanup`. Calling `unflipCard()` cancels `requestAnimationFrame`, clears timers, removes temporary listeners, clears the back container, and restores `document.title`.
- Pressing **`Escape`** flips the open card back. Under `prefers-reduced-motion: reduce`, CSS replaces the 3D spin with a quick opacity cross-fade.

### How the Mini Robot Avatar Works (`drawRobot`)
Inside `demos.js`, `drawRobot(ctx, robot, colors, timeSec, reducedMotion)` draws an original top-down robot using only simple canvas shapes:
- Calls `ctx.translate(robot.x, robot.y)` to move the origin to the robot centre, draws a soft shadow ellipse, then calls `ctx.rotate(robot.facingAngle)`.
- Smooth turning uses **`lerpAngle(current, target, 0.14)`** over the shortest angular distance (wrapping differences into `-π` to `+π`). When nearly still, the robot turns to face the ball.
- Draws two treaded wheel blocks (tread lines shift with `robot.treadOffset`), a rounded-square gradient body with a Liquid Glass highlight, a front bumper plate, a dark visor with blinking / happy / sad eyes, and a blinking rear antenna LED.
- Applies a brief `ctx.scale()` squash-and-stretch on ball hit (skipped under `prefers-reduced-motion`). The **physics hitbox stays a circle** (`robot.r = 22`) so collision math stays simple and accurate.

### Demo 1: Number Converter (`initNumberConverter`)
- Recreates Mission 5 of *The Digital Detective* using JavaScript's built-in base converters: `value.toString(2)` (binary) and `value.toString(16).toUpperCase()` (hexadecimal).
- Input validation checks that the trimmed text is non-empty, matches `/^\d+$/` (digits only — rejecting negatives, decimals, and letters), and is a safe integer (`<= Number.MAX_SAFE_INTEGER`). Invalid input shows a friendly inline message inside an `aria-live="polite"` paragraph instead of `alert()`.
- For numbers up to 4 digits (`0–9999`), it builds a step-by-step division table dividing by 2 and reveals rows one by one using `setTimeout()` (or instantly under reduced motion).

### Demo 2: Focus Timer (`initFocusTimer`)
- Uses `TIMER_PRESETS = [25, 45, 60]`, selectable glass toggle chips (`Social Feeds`, `Video Reels`, `Distracting Tabs`), a custom minutes input (`1–180`), and a quick **Demo: 10 seconds** button for viva presentations.
- **Why `Date.now()` instead of subtracting 1 every second?** Browsers slow down `setInterval()` when a tab is in the background. Storing `endTimeMs = Date.now() + totalDurationMs` and recalculating `remainingMs = endTimeMs - Date.now()` every `250ms` keeps the clock accurate even after switching tabs.
- **SVG Progress Ring**: Uses `stroke-dasharray` equal to the circle's circumference (`2 * Math.PI * 66`) and updates `stroke-dashoffset` as time runs down.
- **Page Visibility API**: Listens to `document.visibilitychange`. Whenever `document.hidden` becomes `true` during a session, `tabSwitches` increments and is shown when the session ends.

### Demo 3: Robosoccer Mini-Game (`initSoccerGame`)
- Runs inside an HTML `<canvas>` scaled by `window.devicePixelRatio` so lines stay crisp on Retina/high-DPI screens while keeping a `2:1` aspect ratio.
- **Game loop & delta time**: `loop(now)` calculates `dt = Math.min((now - lastFrameTime) / 1000, 0.05)` so robots and ball move at the same speed on 60Hz, 120Hz, or slower screens. When `document.hidden` is true, physics pauses automatically.
- **Simple physics**: Each object stores `{ x, y, vx, vy, r }`. Each frame applies input acceleration, multiplies velocity by friction (`0.9` for robots, `0.985` for the ball), updates positions, and bounces off walls except inside the left/right goal gaps.
- **Circle-to-circle collision**: Computes `dist = Math.hypot(ball.x - robot.x, ball.y - robot.y)`. When `dist < ball.r + robot.r`, it separates the overlap and pushes the ball along the normalised vector `(dx / dist, dy / dist)`.
- **Computer AI**: On `AI_LEVELS` (`easy`, `medium`, `hard`), it checks the ball periodically (`reactionMs`). If the ball is on the computer's half (`ball.x > W * 0.45`), it moves toward the ball; otherwise it guards the space between the ball and its own goal.
- **Cleanup**: `cleanupSoccer()` calls `cancelAnimationFrame(rafId)`, disconnects the `IntersectionObserver`, and removes keyboard and joystick event listeners so no hidden loop keeps running after flipping the card back.

### Why Scrolling Must Never Be Blocked
- **What caused the wheel bug?** The card faces had `overscroll-behavior: contain;`, which stopped wheel and trackpad scrolling from chaining out to the page whenever the cursor was over a card. Switching to **`overscroll-behavior: auto;`** lets normal scrolling continue smoothly once a face reaches its top or bottom.
- **How the pinned scroller works**: The horizontal gallery is driven solely by the normal `window` `"scroll"` event reading `getBoundingClientRect()` — never by intercepting `wheel` events.
- **What `preventDefault()` and passive listeners do**: `preventDefault()` tells the browser to skip its built-in action (like scrolling). Our scroll/mousemove listeners use `{ passive: true }` so the browser can scroll immediately without waiting for JavaScript. In `demos.js`, `preventDefault()` is only used for Arrow/WASD while the soccer game is visible and running, and for dragging the small touch joystick.
- **What `touch-action: pan-y` does**: Set on `.project-card` and `.soccer-canvas`, it tells touch devices that vertical swipes should scroll the page. Only the small `.joystick-base` uses `touch-action: none`.
- **Auto-pausing soccer on scroll away**: An `IntersectionObserver` inside `initSoccerGame()` pauses the game and displays `"Paused: scroll back to continue"` when the card leaves the screen, then resumes when you return. The Focus Timer keeps running undisturbed.

### The "Card Comes Forward" Lift Effect
- After the 3D flip finishes, `.project-card.is-flipped` lifts toward the viewer using `transform: translateZ(60px) scale(var(--card-lift-scale))` (inside `.projects-track`'s `perspective: 1400px`) with `z-index: 20` and a `0.45s` transition delay.
- `flipCard()` adds `.has-flipped-card` to `[data-projects-track]`, which gently dims neighbouring cards (`opacity: 0.55; transform: scale(0.97)`).
- Animating only **`transform`** and **`opacity`** keeps the effect smooth at 60fps without shifting surrounding layout or scroll position.
- `.projects-sticky` uses `overflow: visible;` so the enlarged card and shadow are never clipped.

### Education Timeline Scroll Line & Staggered Reveal
- Inside `initPinnedSections()` in `script.js`, scrolling calculates how far the `.timeline` element has progressed through the viewport (`progress` from `0` to `1`):
  ```js
  const progress = clamp((start - rect.top) / (rect.height + (start - end)), 0, 1);
  timeline.style.setProperty("--timeline-progress", String(progress));
  ```
- In `styles.css`, `.timeline-progress` reads that variable with `transform: scaleY(var(--timeline-progress, 0))` and `transform-origin: top;`, so the blue `--accent` line draws smoothly from the first dot to the last.
- Each `.timeline-item.reveal` has a `--stagger-delay` (`0ms`, `90ms`, `180ms`, `270ms`). When `IntersectionObserver` adds `.is-visible`, the card fades/slides up in sequence and its `.timeline-marker` dot fills with `--accent`.
- Under `prefers-reduced-motion: reduce`, `--timeline-progress` is forced to `1`, all dots fill immediately, and stagger delays are `0ms`.

---

## 3. 69 Likely Viva Questions & Concise Answers

1. **Why did you use CSS variables in `:root` for the Midnight Blue palette?**
   Defining `--bg-main`, `--bg-surface`, `--text-main`, `--text-secondary`, `--accent`, and `--accent-glow` in one place lets me re-theme the entire site (including glows and borders via `color-mix()`) by editing six lines.
2. **How does the cursor light follow the mouse, and why is it eased?**
   `initCursorLight()` listens to `mousemove` to save `targetX`/`targetY`, then uses linear interpolation (`lerp`) inside `requestAnimationFrame()` to move the light `8.5%` closer each frame via `--mx`/`--my`. Easing makes it glide smoothly like light instead of snapping rigidly.
3. **What is the formula for linear interpolation (`lerp`) in `script.js`?**
   `current + (target - current) * amount`. Each frame reduces the remaining gap by `amount` (`0.085`).
4. **Why update `--mx`/`--my` or `transform` instead of `top` and `left`?**
   `top` and `left` trigger expensive layout recalculations every frame, whereas `transform` and radial-gradient positions avoid reflows and stay smooth at 60fps.
5. **What happens to the cursor light when the mouse leaves the window or on mobile?**
   A `mouseleave` listener removes `.is-visible` so it fades out. On touch devices (`hover: none`) or reduced motion, the JS listener doesn't attach and a faint static `.hero-static-glow` displays instead.
6. **How does the top navigation bar hide on scroll down and reappear on scroll up?**
   `initHeaderScroll()` compares `window.scrollY` against `lastScrollY`. Scrolling down adds `.is-hidden` (`transform: translateY(-110%)`); scrolling up or staying near the top (`< 80px`) removes it.
7. **Why does `#site-header` use `scroll-margin-top: 84px` on `.section`?**
   So clicking a link like `#about` stops with comfortable breathing room above the heading instead of tucking it behind the fixed header.
8. **How does the active link highlight work in the new navbar?**
   `initActiveNav()` uses `IntersectionObserver` to toggle `.is-active`, which turns the link text white and displays a thin `2px` underline in `--accent` via `::after`.
9. **How is the `#about` section laid out on desktop vs mobile?**
   `.about-grid` uses a two-column CSS Grid (`minmax(0, 1fr) minmax(0, 1.05fr)`) putting the biography on the left and details/chips on the right. Below `1024px`, it stacks into a single column.
10. **How does the horizontal project scroll work?**
    `.projects-pin-wrapper` provides vertical scroll space (`220vh`) while `.projects-sticky` sticks to the top. `getScrollProgress()` returns `0 → 1`, and JavaScript translates `.projects-track` left by `-p * maxShift`.
11. **What ensures the first and last project cards align cleanly with no big empty gap?**
    `.projects-track` has symmetric horizontal padding matching the page container, and `maxShift` equals `projectsTrack.scrollWidth - window.innerWidth`, stopping exactly when the last card reaches the right edge.
12. **How do the `01 / 03` counter and progress bar stay in sync?**
    Inside `updateScrollEffects()`, the same `0 → 1` scroll progress `p` updates `#projects-counter` text and `#projects-progress-fill` width percentage.
13. **Why did you use `<details>` and `<summary>` for the 9 missions list?**
    It is native, accessible HTML that expands and collapses with zero JavaScript, keeping Project 01 compact on screen.
14. **What does `color-mix()` do in `styles.css`?**
    It creates semi-transparent tints directly from `:root` variables (e.g., `color-mix(in srgb, var(--accent-glow) 16%, transparent)`) without hard-coding duplicate hex or RGB numbers.
15. **What does `<!DOCTYPE html>` do?**
    It tells the browser to render the page in modern HTML5 standards mode.
16. **Why is `script.js` loaded with the `defer` attribute?**
    So it downloads in parallel and executes only after the HTML document is parsed.
17. **Why vanilla HTML, CSS, and JS instead of React?**
    A static personal portfolio needs no heavy framework or build step, so vanilla code loads faster and is far easier to understand and explain in a viva.
18. **What is the difference between `id` and `class`?**
    An `id` is unique to one element (`#site-header`), while a `class` is reusable on many elements (`.glass`).
19. **What does `box-sizing: border-box` do?**
    It includes padding and borders inside an element's width and height so sizing stays predictable.
20. **Where are Flexbox vs CSS Grid used?**
    Flexbox for 1D rows (navbar, chips, projects track, contact buttons); Grid for 2D layouts (hero, about, stats row, achievements grid).
21. **Why use `overflow-x: clip` on `body` instead of `overflow-x: hidden`?**
    `overflow-x: clip` prevents sideways scrollbars without breaking `position: sticky` on descendant elements.
22. **What does `getBoundingClientRect()` return?**
    An element's dimensions and position relative to the visible viewport (`top`, `left`, `width`, `height`).
23. **Why use `requestAnimationFrame()` for scroll and cursor animations?**
    It schedules visual updates to match the monitor's refresh rate (usually 60fps), preventing jank.
24. **What is a `{ passive: true }` event listener?**
    It guarantees the listener will not call `event.preventDefault()`, letting the browser scroll smoothly without waiting.
25. **How does the Liquid Glass effect (`.glass`) work?**
    Translucent gradient + `backdrop-filter: blur(20px) saturate(180%)` (`-webkit-` for Safari) + thin light border + inset top highlight + cursor-following radial sheen.
26. **What happens if a browser does not support `backdrop-filter`?**
    The `@supports not (backdrop-filter: blur(1px))` block applies a solid dark semi-opaque fallback background.
27. **What are concentric rounded corners?**
    Inner elements reduce their radius by the parent's padding (`36px - 14px = 22px`) so curves look balanced.
28. **How does `IntersectionObserver` help performance?**
    It asynchronously reports when an element enters or leaves the viewport, avoiding costly checks on every scroll pixel.
29. **How does the "text lights up as you scroll" effect work?**
    `prepareScrollLightText()` wraps each word in a `<span>`. As the paragraph scrolls through the viewport, each word's opacity smoothly ramps from `0.22` to `1`.
30. **How did you build the 3D glass sculpture without Three.js?**
    Pure CSS 3D: `perspective: 1000px`, `transform-style: preserve-3d`, six cube faces pushed out with `translateZ(110px)`, and `@keyframes prismSpin`.
31. **How is keyboard accessibility handled in the fullscreen menu?**
    Focus moves to the Close button on open, `Tab`/`Shift+Tab` stay trapped inside the overlay, `Escape` closes it, and focus returns to `#menu-toggle`.
32. **How does the site respect `prefers-reduced-motion`?**
    CSS and JS check `prefers-reduced-motion: reduce` to stop floating/spinning animations, disable cursor light and pinned scroll spacing, show all words at full opacity, and display final counter values immediately.
33. **Why did clicking a card previously jump the page to the top?**
    The old modal locked body scrolling (`overflow: hidden`) and shifted focus without `preventScroll`, which disturbed the pinned horizontal scroller. Switching to an in-place flip card keeps the scroll position untouched.
34. **Why does a 3D flip card need three nested layers?**
    The outer `.project-card` sets `perspective`, the middle `.project-card__inner` performs the `rotateY(180deg)` with `preserve-3d`, and the inner front/back faces sit back-to-back with `backface-visibility: hidden`.
35. **What does `backface-visibility: hidden` (and `-webkit-`) do?**
    It hides the rear side of an element when rotated away from the viewer, preventing reversed mirror text from showing through. The `-webkit-` prefix supports Safari.
36. **Why use the HTML `inert` attribute on the hidden card face?**
    `inert` makes the hidden face unclickable and unreachable by keyboard `Tab` focus and assistive technology until the card flips back.
37. **Why pass `{ preventScroll: true }` to `element.focus()`?**
    By default, calling `.focus()` can scroll the page to bring the element into view. Passing `preventScroll: true` moves focus cleanly without moving the pinned scroller.
38. **How does `flipCard()` ensure only one card is flipped at a time?**
    Before flipping the new card, `flipCard()` checks `if (activeFlippedCard) unflipCard(activeFlippedCard);`, which also runs its cleanup function and resets it.
39. **How does hover tilt avoid fighting the 3D card flip?**
    `initTilt()` in `script.js` checks `if (card.classList.contains("is-flipped")) return;` so mouse movements don't overwrite the flipped card transform.
40. **How does `drawRobot()` draw and orient the mini robots?**
    It calls `ctx.translate(robot.x, robot.y)` and `ctx.rotate(robot.facingAngle)` to draw in local coordinates using rounded rectangles, gradients, wheels, a visor, eyes, and a blinking antenna LED.
41. **What does `lerpAngle()` do in the soccer game?**
    It wraps angle differences into `[-π, π]` so the robot always turns the **shortest** way around toward its movement direction or the ball.
42. **Why keep a circular physics hitbox even though the robot is drawn as a rounded square?**
    Circle-to-circle distance checks (`Math.hypot(dx, dy) < r1 + r2`) are fast, smooth, and never snag on corners during gameplay.
43. **How do Arrow/WASD keys avoid scrolling the page?**
    The `keydown` listener in `initSoccerGame()` calls `event.preventDefault()` on movement keys only while the soccer card is flipped and active, and removes itself on unflip.
44. **How does `prefers-reduced-motion` change the flip card?**
    Instead of rotating in 3D, CSS swaps `.project-card__front` and `.project-card__back` using a quick `0.2s` opacity cross-fade.
45. **How does `demos.js` prevent duplicate timers or game loops when flipping repeatedly?**
    Each demo returns a cleanup function saved in `activeCleanup`. `unflipCard()` calls it to clear intervals, timeouts, animation frames, and event listeners before clearing the DOM.
46. **How does `initNumberConverter()` convert decimal to binary and hexadecimal?**
    It uses JavaScript's `Number.prototype.toString(2)` for base-2 binary and `toString(16).toUpperCase()` for uppercase base-16 hexadecimal.
47. **How does the Focus Timer stay accurate in background tabs?**
    It saves `endTimeMs = Date.now() + totalDurationMs` and recalculates `endTimeMs - Date.now()` every `250ms`, and counts tab switches via the Page Visibility API (`visibilitychange`).
48. **How does the SVG circular progress ring animate?**
    It sets `stroke-dasharray` to the circumference (`2 * Math.PI * r`) and updates `stroke-dashoffset` proportionally to remaining time.
49. **What is delta time (`dt`) in the soccer game loop?**
    Elapsed seconds between frames (capped at `0.05s`), ensuring robot and ball speeds stay identical across different monitor refresh rates.
50. **How does the `<canvas>` stay crisp on high-DPI / Retina displays?**
    `resizeCanvas()` multiplies canvas resolution by `Math.min(window.devicePixelRatio || 1, 2)` and scales the 2D drawing context with `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`.
51. **What caused mouse-wheel scrolling to stop working over project cards?**
    `overscroll-behavior: contain` on `.project-card__front` and `.project-card__back` trapped scroll chaining inside the cards. Changing it to `overscroll-behavior: auto` fixed it immediately.
52. **What does `overscroll-behavior: auto` do?**
    When an inner scrollable box reaches its top or bottom edge (or has no overflow), it passes the remaining scroll movement to the parent page normally.
53. **Why use `touch-action: pan-y` on the project cards and soccer canvas?**
    It lets mobile users scroll the page vertically with a swipe even when their finger touches a card or the pitch, while reserving `touch-action: none` strictly for `.joystick-base`.
54. **How does the "card comes forward" lift effect work without shifting layout?**
    It animates only GPU-accelerated `transform: translateZ(60px) scale(var(--card-lift-scale))` and raises `z-index: 20` on the flipped card, leaving its width, height, and margins unchanged.
55. **Why does `.projects-track` have `perspective: 1400px`?**
    `translateZ(60px)` only creates a 3D depth scale effect when an ancestor defines `perspective`.
56. **What happens if you scroll away while the soccer game is running vs while the Focus Timer is running?**
    An `IntersectionObserver` pauses the soccer game and shows `"Paused: scroll back to continue"`. The Focus Timer keeps running accurately in the background using `Date.now()`.
57. **How does the Education timeline line draw downward as you scroll?**
    `script.js` calculates `progress` (`0` to `1`) from `timeline.getBoundingClientRect().top` and `rect.height`, then updates the CSS custom property `--timeline-progress`, which drives `transform: scaleY(var(--timeline-progress, 0))` from `transform-origin: top`.
58. **How do the timeline dots turn blue when their card enters view?**
    Dots start hollow (`background: var(--bg-main)`). When `IntersectionObserver` adds `.is-visible` to `.timeline-item`, the rule `.timeline-item.is-visible .timeline-marker` fills the dot with `--accent` and adds a soft glow.
59. **How is the staggered card reveal achieved in the Education section?**
    Each `<article class="timeline-item reveal">` defines an inline `--stagger-delay` (`0ms`, `90ms`, `180ms`, `270ms`), applied via `transition-delay: var(--stagger-delay, 0ms);` in `styles.css`.
60. **What happens to the Education timeline when `prefers-reduced-motion: reduce` is active?**
    CSS sets `--timeline-progress: 1`, `scaleY(1)`, `transition-delay: 0ms`, and fills every dot immediately so the full timeline is visible statically.
61. **What does a `mailto:` link do?**
    `href="mailto:akash.iyer.27@gmail.com"` instructs the browser to open the user's default email app with the recipient address already filled in.
62. **Why add `rel="noopener noreferrer"` alongside `target="_blank"`?**
    It improves security and privacy by preventing the newly opened tab from controlling the original page through `window.opener` and stops passing the referrer header.
63. **What do the query parameters in the Gmail compose URL mean?**
    `view=cm` opens compose mode, `fs=1` opens full screen, `to=` sets the recipient email, and `su=` pre-fills the subject (`%20` represents a space).
64. **What is the difference between a `mailto:` link and a Gmail web compose link?**
    `mailto:` hands off to the visitor's operating-system default mail app, while the Gmail URL opens directly in a browser tab — useful if the visitor has no desktop mail app configured.
65. **How does `initResumeLink()` read `data-resume-url` in JavaScript?**
    HTML `data-*` attributes are exposed on `element.dataset` in camelCase, so `data-resume-url` is read as `resumeLink.dataset.resumeUrl`.
66. **Why make the Resume button config-driven with `data-resume-url`?**
    So I can update my resume URL or swap in a local PDF later by editing one attribute in `index.html`, without touching any JavaScript logic.
67. **How does Card 04 (*FinePrint*) reuse the flip-card code without a live demo?**
    It uses the exact same `.project-card` 3-layer markup and `flipCard()` / `unflipCard()` logic; `demos.js` simply sets `activeCleanup = null` when `dataset.demo === "fineprint"` and leaves its static back face untouched.
68. **Why does the *FinePrint* card use an arrow-up-right icon only on Resume and no GitHub/live-demo button?**
    Because *FinePrint* is a pitch/concept with no repository or deployed app yet, while Resume opens a Google Drive viewer in a new tab (`&#8599;`) rather than triggering a direct download.
69. **How does the horizontal progress indicator update automatically from 3 cards to 4 cards?**
    `script.js` reads `projectCards.length` dynamically, so adding Card 04 updates the range to `01 / 04` → `04 / 04` and scales `#projects-progress-fill` proportionally with zero logic changes.
