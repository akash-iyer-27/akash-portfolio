/* ==========================================================================
   AKASH RAMANATHAN IYER — PORTFOLIO SCRIPT
   Beginner-friendly vanilla JavaScript organized into small, clear functions.
   No external libraries or frameworks are used.
   ========================================================================== */

// Respect the user's operating-system setting for reduced motion
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Check if the device has a real mouse pointer (true on laptops/desktops, false on touch devices)
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Helper: clamps a number so it always stays between min and max.
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Helper: linear interpolation (lerp) smoothly moves current toward target
 * by a small fraction each frame so motion glides instead of snapping.
 */
function lerp(current, target, amount) {
  return current + (target - current) * amount;
}

/**
 * Helper: calculates scroll progress (0 to 1) inside a tall sticky wrapper.
 * - 0 means the top of the wrapper just reached the top of the screen.
 * - 1 means the bottom of the wrapper is about to leave the bottom of the screen.
 */
function getScrollProgress(wrapper) {
  const rect = wrapper.getBoundingClientRect();
  const totalScrollableDistance = wrapper.offsetHeight - window.innerHeight;
  if (totalScrollableDistance <= 0) return 0;
  return clamp(-rect.top / totalScrollableDistance, 0, 1);
}

/* ==========================================================================
   1. AUTO-HIDING TOP NAVIGATION (Hides on scroll down, shows on scroll up)
   ========================================================================== */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) return;

  let lastScrollY = window.scrollY;
  let isTicking = false;

  function updateHeader() {
    isTicking = false;
    const currentY = window.scrollY;
    const menuIsOpen = document.body.classList.contains("menu-open");

    // Always show the header near the very top or while the fullscreen menu is open
    if (currentY < 80 || menuIsOpen) {
      header.classList.remove("is-hidden");
    } else if (currentY > lastScrollY + 6) {
      header.classList.add("is-hidden");
    } else if (currentY < lastScrollY - 6) {
      header.classList.remove("is-hidden");
    }

    lastScrollY = currentY;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!isTicking) {
        isTicking = true;
        window.requestAnimationFrame(updateHeader);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   2. FULLSCREEN MENU (Open, Close, Escape key, Focus Trap)
   ========================================================================== */
function initMenu() {
  const menuToggle = document.getElementById("menu-toggle");
  const menuClose = document.getElementById("menu-close");
  const menuOverlay = document.getElementById("fullscreen-menu");
  const menuLinks = menuOverlay.querySelectorAll(".overlay-link");

  if (!menuToggle || !menuClose || !menuOverlay) return;

  // All elements inside the overlay that can be reached with the Tab key
  const getFocusableElements = () =>
    Array.from(menuOverlay.querySelectorAll("button, a[href]"));

  function openMenu() {
    menuOverlay.classList.add("is-open");
    menuOverlay.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    menuClose.focus();
  }

  function closeMenu(returnFocus = true) {
    menuOverlay.classList.remove("is-open");
    menuOverlay.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener("click", openMenu);
  menuClose.addEventListener("click", () => closeMenu(true));

  // Close the overlay when any navigation link is clicked
  menuLinks.forEach((link) => {
    link.addEventListener("click", () => closeMenu(false));
  });

  // Keyboard support: Escape closes menu, Tab stays trapped inside the open overlay
  document.addEventListener("keydown", (event) => {
    const isOpen = menuOverlay.classList.contains("is-open");
    if (!isOpen) return;

    if (event.key === "Escape") {
      closeMenu(true);
      return;
    }

    if (event.key === "Tab") {
      const focusables = getFocusableElements();
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* ==========================================================================
   3. ACTIVE NAV HIGHLIGHT (White text + thin accent underline)
   ========================================================================== */
function initActiveNav() {
  const navLinks = document.querySelectorAll(".nav-link[data-section]");
  const sections = document.querySelectorAll("main section[id]");
  if (!navLinks.length || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.dataset.section === activeId);
        });
      });
    },
    {
      rootMargin: "-40% 0px -45% 0px",
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ==========================================================================
   4. SIMPLE SCROLL REVEAL (IntersectionObserver)
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (prefersReducedMotion) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target); // Animate once, then stop watching
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. APPLE-STYLE "TEXT LIGHTS UP AS YOU SCROLL"
   Wraps each word in a <span> so its opacity brightens smoothly on scroll.
   ========================================================================== */
function prepareScrollLightText() {
  const containers = document.querySelectorAll("[data-light-up]");
  const wordGroups = [];

  containers.forEach((container) => {
    const words = container.textContent.trim().split(/\s+/);
    container.textContent = "";

    const spans = words.map((word, index) => {
      const span = document.createElement("span");
      span.className = "scroll-light-word";
      span.textContent = index < words.length - 1 ? `${word} ` : word;
      if (prefersReducedMotion) span.style.opacity = "1";
      container.appendChild(span);
      return span;
    });

    wordGroups.push({ container, spans });
  });

  return wordGroups;
}

/* ==========================================================================
   6. PINNED SCROLL-DRIVEN STORYTELLING (Hero, Projects, Timeline)
   Uses requestAnimationFrame + passive scroll listeners for smooth 60fps motion.
   ========================================================================== */
function initPinnedSections() {
  const wordGroups = prepareScrollLightText();
  if (prefersReducedMotion) return;

  const heroWrapper = document.querySelector('[data-pin="hero"]');
  const heroCopy = document.querySelector("[data-hero-copy]");
  const heroSculpture = document.querySelector("[data-hero-sculpture]");
  const heroScrollHint = document.querySelector("[data-hero-scroll]");

  const projectsWrapper = document.querySelector('[data-pin="projects"]');
  const projectsTrack = document.querySelector("[data-projects-track]");
  const projectCards = projectsTrack ? projectsTrack.querySelectorAll(".project-card") : [];
  const projectsCounter = document.getElementById("projects-counter");
  const projectsProgressFill = document.getElementById("projects-progress-fill");

  const timeline = document.querySelector("[data-timeline]");
  const timelineLine = document.querySelector("[data-timeline-line]");

  let isTicking = false;

  function updateScrollEffects() {
    isTicking = false;
    const isDesktop = window.innerWidth > 1024;
    const viewportHeight = window.innerHeight;

    // A) Hero pinned transition: name scales down & fades, sculpture rotates & shifts
    if (heroWrapper && heroCopy && heroSculpture && window.innerWidth > 768) {
      const p = getScrollProgress(heroWrapper);
      const copyScale = 1 - p * 0.12;
      const copyOpacity = clamp(1 - p * 1.3, 0, 1);
      heroCopy.style.transform = `translate3d(0, ${-p * 38}px, 0) scale(${copyScale})`;
      heroCopy.style.opacity = String(copyOpacity);

      const sculpScale = 1 - p * 0.22;
      const sculpRotate = p * 38;
      heroSculpture.style.transform = `translate3d(${p * 28}px, ${-p * 56}px, 0) scale(${sculpScale}) rotate(${sculpRotate}deg)`;
      heroSculpture.style.opacity = String(clamp(1 - p * 1.15, 0, 1));

      if (heroScrollHint) {
        heroScrollHint.style.opacity = String(clamp(1 - p * 4, 0, 1));
      }
    }

    // B) Word-by-word scroll-lit text inside About
    wordGroups.forEach(({ container, spans }) => {
      const rect = container.getBoundingClientRect();
      const start = viewportHeight * 0.88;
      const end = viewportHeight * 0.28;
      const progress = clamp((start - rect.top) / (start - end), 0, 1);

      spans.forEach((span, idx) => {
        const wordPoint = idx / spans.length;
        const wordOpacity = clamp((progress - wordPoint + 0.14) / 0.18, 0.22, 1);
        span.style.opacity = String(wordOpacity);
      });
    });

    // C) Horizontal scroll gallery for Projects (desktop only)
    if (projectsWrapper && projectsTrack) {
      if (isDesktop) {
        const p = getScrollProgress(projectsWrapper);
        const maxShift = Math.max(0, projectsTrack.scrollWidth - window.innerWidth);
        projectsTrack.style.transform = `translate3d(${-p * maxShift}px, 0, 0)`;

        // Update progress bar and "01 / 04" counter
        if (projectCards.length > 0) {
          const total = projectCards.length;
          const activeIndex = Math.min(total, Math.floor(p * total) + 1);
          if (projectsCounter) {
            projectsCounter.textContent = `0${activeIndex} / 0${total}`;
          }
          if (projectsProgressFill) {
            const pct = ((1 / total) + p * ((total - 1) / total)) * 100;
            projectsProgressFill.style.width = `${pct}%`;
          }
        }
      } else {
        projectsTrack.style.transform = "none";
      }
    }

    // D) Education vertical timeline line draws downward via CSS variable --timeline-progress
    if (timeline && timelineLine) {
      const rect = timeline.getBoundingClientRect();
      const start = viewportHeight * 0.8;
      const end = viewportHeight * 0.3;
      const progress = clamp((start - rect.top) / (rect.height + (start - end)), 0, 1);
      timeline.style.setProperty("--timeline-progress", String(progress));
    }
  }

  function requestTick() {
    if (!isTicking) {
      isTicking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  updateScrollEffects();
}

/* ==========================================================================
   7. FULL-SCREEN EASED CURSOR LIGHT & LIQUID GLASS SPECULAR SHEEN
   Uses linear interpolation (lerp) inside requestAnimationFrame so the light
   glides smoothly behind the cursor instead of snapping instantly.
   ========================================================================== */
function initCursorLight() {
  if (!canHover || prefersReducedMotion) return;

  const spotlight = document.getElementById("cursor-light");
  const glassElements = document.querySelectorAll(".glass");
  if (!spotlight) return;

  // Target = real mouse position; Current = eased light position
  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.35;
  let currentX = targetX;
  let currentY = targetY;

  function animateLight() {
    currentX = lerp(currentX, targetX, 0.085);
    currentY = lerp(currentY, targetY, 0.085);

    spotlight.style.setProperty("--mx", `${currentX}px`);
    spotlight.style.setProperty("--my", `${currentY}px`);

    window.requestAnimationFrame(animateLight);
  }

  document.addEventListener(
    "mousemove",
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      spotlight.classList.add("is-visible");
    },
    { passive: true }
  );

  // Fade the glow out gently when the mouse leaves the browser window
  document.addEventListener("mouseleave", () => {
    spotlight.classList.remove("is-visible");
  });

  // Update local mouse coordinates inside each glass card/button for its sheen
  glassElements.forEach((el) => {
    el.addEventListener(
      "pointermove",
      (event) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        el.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });

  window.requestAnimationFrame(animateLight);
}

/* ==========================================================================
   8. SUBTLE 3D PERSPECTIVE TILT ON HOVER (Desktop only)
   ========================================================================== */
function initTilt() {
  if (!canHover || prefersReducedMotion) return;

  const cards = document.querySelectorAll("[data-tilt]");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      // Pause hover tilt while a project card is flipped so it doesn't fight rotateY(180deg)
      if (card.classList.contains("is-flipped")) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateZ(0)`;
    });

    card.addEventListener("pointerleave", () => {
      if (card.classList.contains("is-flipped")) return;
      card.style.transform = "";
    });
  });
}

/* ==========================================================================
   9. ANIMATED STAT COUNTERS
   Counts up numbers (9, 2, 6+) when scrolled into view.
   ========================================================================== */
function initCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;

  function setFinalValue(el) {
    const target = Number(el.dataset.counter);
    const suffix = el.dataset.suffix || "";
    el.textContent = `${target}${suffix}`;
  }

  if (prefersReducedMotion) {
    counters.forEach(setFinalValue);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.counter);
        const suffix = el.dataset.suffix || "";
        const duration = 900; // milliseconds
        const startTime = performance.now();

        function animate(now) {
          const progress = clamp((now - startTime) / duration, 0, 1);
          // Ease-out curve so the counter slows down gently at the end
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * target);
          el.textContent = `${current}${suffix}`;

          if (progress < 1) {
            window.requestAnimationFrame(animate);
          } else {
            setFinalValue(el);
          }
        }

        window.requestAnimationFrame(animate);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ==========================================================================
   10. CONFIG-DRIVEN RESUME LINK (Reads data-resume-url from index.html)
   To update your resume, edit data-resume-url on #resume-link in index.html.
   ========================================================================== */
function initResumeLink() {
  const resumeLink = document.getElementById("resume-link");
  const resumeLabel = document.getElementById("resume-label");
  if (!resumeLink || !resumeLabel) return;

  const resumeUrl = (resumeLink.dataset.resumeUrl || "").trim();

  if (resumeUrl === "") {
    resumeLink.classList.add("is-disabled");
    resumeLink.removeAttribute("href");
    resumeLink.setAttribute("aria-disabled", "true");
    resumeLink.setAttribute("tabindex", "-1");
    resumeLabel.textContent = "Resume · coming soon";
  } else {
    resumeLink.classList.remove("is-disabled");
    resumeLink.setAttribute("href", resumeUrl);
    resumeLink.setAttribute("target", "_blank");
    resumeLink.setAttribute("rel", "noopener noreferrer");
    resumeLink.removeAttribute("aria-disabled");
    resumeLink.removeAttribute("tabindex");
    resumeLabel.textContent = "Resume";
  }
}

/* ==========================================================================
   11. START EVERYTHING ONCE THE DOM IS READY
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initMenu();
  initActiveNav();
  initScrollReveal();
  initPinnedSections();
  initCursorLight();
  initTilt();
  initCounters();
  initResumeLink();
});
