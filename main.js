
import { translations, eras, artifacts, pharaohs } from "./data.js";
import { initScene } from "./scene.js";

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

let currentLanguage = "en";
let destroyScene = null;

// GSAP
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

// LANGUAGE
function setLanguage(language) {
  currentLanguage = language;

  const isArabic = language === "ar";
  const dictionary = translations[language];

  document.documentElement.lang = language;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.body.classList.toggle("ar", isArabic);

  $("#languageBtn").textContent = isArabic ? "English" : "عربي";

  $$("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (dictionary[key]) {
      element.textContent = dictionary[key];
    }
  });

  renderTimeline();
  renderArtifacts(getCurrentFilter());
  renderPharaohs();

  const modal = $("#artifactModal");

  if (modal.classList.contains("active")) {
    closeModal();
  }
}

// TIMELINE
function renderTimeline() {
  const container = $("#timeline");

  container.innerHTML = eras.map(era => `
    <article class="timeline-item">
      <span class="timeline-year">${era.year}</span>
      <h3>${era.title[currentLanguage]}</h3>
      <p>${era.description[currentLanguage]}</p>
    </article>
  `).join("");
}

// ARTIFACTS
let activeFilter = "all";

function getCurrentFilter() {
  return activeFilter;
}

function renderArtifacts(filter = "all") {
  activeFilter = filter;

  const container = $("#artifactsGrid");

  const filtered = filter === "all"
    ? artifacts
    : artifacts.filter(item => item.category === filter);

  container.innerHTML = filtered.map(item => `
    <article class="artifact-card" data-artifact-id="${item.id}">
      <div class="artifact-image">
        <img
          src="${item.image}"
          alt="${item.name[currentLanguage]}"
          loading="lazy"
        >
      </div>
      <div class="artifact-info">
        <span>${item.period[currentLanguage]}</span>
        <h3>${item.name[currentLanguage]}</h3>
        <p>${item.description[currentLanguage]}</p>
        <span class="artifact-more">
          ${translations[currentLanguage].viewDetails}
        </span>
      </div>
    </article>
  `).join("");

  $$(".artifact-card", container).forEach(card => {
    card.addEventListener("click", () => {
      openModal(Number(card.dataset.artifactId));
    });
  });
}

// PHARAOHS
function renderPharaohs() {
  const container = $("#pharaohGrid");

  container.innerHTML = pharaohs.map(pharaoh => `
    <article class="pharaoh-card">
      <img
        src="${pharaoh.image}"
        alt="${pharaoh.name[currentLanguage]}"
        loading="lazy"
      >
      <div class="pharaoh-overlay">
        <span>${pharaoh.period[currentLanguage]}</span>
        <h3>${pharaoh.name[currentLanguage]}</h3>
      </div>
    </article>
  `).join("");
}

// MODAL
function openModal(id) {
  const item = artifacts.find(artifact => artifact.id === id);

  if (!item) return;

  $("#modalImage").src = item.image;
  $("#modalImage").alt = item.name[currentLanguage];
  $("#modalTitle").textContent = item.name[currentLanguage];
  $("#modalDescription").textContent =
    item.description[currentLanguage];
  $("#modalPeriod").textContent = item.period[currentLanguage];
  $("#modalCategory").textContent =
    item.category.toUpperCase();

  const modal = $("#artifactModal");

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = $("#artifactModal");

  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

$("#modalClose").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", closeModal);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

// FILTER BUTTONS
$$(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    $$(".filter-btn").forEach(btn =>
      btn.classList.remove("active")
    );

    button.classList.add("active");

    renderArtifacts(button.dataset.filter);
  });
});

// LANGUAGE BUTTON
$("#languageBtn").addEventListener("click", () => {
  setLanguage(currentLanguage === "en" ? "ar" : "en");
});

// MOBILE MENU
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");

menuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");

  menuBtn.textContent = isOpen ? "×" : "☰";
});

$$(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.textContent = "☰";
  });
});

// CINEMATIC INTRO
const intro = $("#intro");
const mainSite = $("#mainSite");
const enterBtn = $("#enterBtn");

function enterMuseum() {
  if (gsap) {
    gsap.to(intro, {
      opacity: 0,
      duration: 1.2,
      onComplete: () => {
        intro.classList.add("hidden");
        mainSite.style.visibility = "visible";

        gsap.to(mainSite, {
          opacity: 1,
          duration: 1
        });

        revealHero();
      }
    });
  } else {
    intro.classList.add("hidden");
    mainSite.style.visibility = "visible";
    mainSite.style.opacity = "1";
  }

  // Initialize 3D after entering
  if (!destroyScene) {
    destroyScene = initScene("threeScene");
  }
}

enterBtn.addEventListener("click", enterMuseum);

// HERO ANIMATION
function revealHero() {
  if (!gsap) return;

  gsap.from(".hero-content > *", {
    y: 35,
    opacity: 0,
    duration: 1,
    stagger: 0.15,
    ease: "power3.out"
  });
}

// SCROLL ANIMATIONS
function initAnimations() {
  if (!gsap || !ScrollTrigger) return;

  gsap.utils.toArray(".section-heading, .about-grid, .timeline-item, .artifact-card, .pharaoh-card, .architecture-content, .quote-section").forEach(element => {
    gsap.from(element, {
      opacity: 0,
      y: 35,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true
      }
    });
  });
}

// CURSOR LIGHT
const cursorGlow = $(".cursor-glow");

if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });
}

// IMAGE FALLBACK
document.addEventListener("error", event => {
  if (event.target instanceof HTMLImageElement) {
    event.target.style.opacity = "0.25";
    event.target.alt = "Image unavailable";
  }
}, true);

// INITIALIZE
function initializeSite() {
  renderTimeline();
  renderArtifacts();
  renderPharaohs();

  setLanguage("en");

  initAnimations();

  // If the user prefers reduced motion, keep the experience simple.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.style.scrollBehavior = "auto";
  }
}

initializeSite();
