const siteHeader = document.querySelector(".site-header");
const revealItems = document.querySelectorAll(".reveal, .reveal-group");
const countNodes = document.querySelectorAll("[data-count]");
const quoteCards = Array.from(document.querySelectorAll(".quote-card"));
const prevBtn = document.querySelector(".carousel-control.prev");
const nextBtn = document.querySelector(".carousel-control.next");
const carouselTrack = document.querySelector(".carousel-track");
const carouselViewport = document.querySelector(".carousel-viewport");
const carouselDots = Array.from(document.querySelectorAll(".carousel-dot"));
const toggleBtns = document.querySelectorAll(".toggle-btn");
const priceValues = document.querySelectorAll(".price-value");
const pricePeriods = document.querySelectorAll(".price-period");
const menuToggle = document.querySelector(".menu-toggle");
const mobileDrawer = document.querySelector(".mobile-drawer");
const mobileCloseTargets = document.querySelectorAll("[data-mobile-close]");
const mobileNavLinks = document.querySelectorAll(".mobile-drawer a");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

window.addEventListener("scroll", () => {
  if (!siteHeader) return;
  siteHeader.classList.toggle("scrolled", window.scrollY > 10);
});

function openMobileMenu() {
  document.body.classList.add("menu-open");
  menuToggle?.setAttribute("aria-expanded", "true");
}

function closeMobileMenu() {
  document.body.classList.remove("menu-open");
  menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = document.body.classList.contains("menu-open");
  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

mobileCloseTargets.forEach((target) => {
  target.addEventListener("click", closeMobileMenu);
});

mobileNavLinks.forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileMenu();
  }
});

if (!reduceMotion && revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

if (!reduceMotion && countNodes.length) {
  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  countNodes.forEach((node) => countObserver.observe(node));
} else {
  countNodes.forEach((node) => {
    node.textContent = Number(node.dataset.count).toLocaleString();
  });
}

function animateCount(el) {
  const target = Number(el.dataset.count);
  const duration = 1200;
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(target * eased);
    el.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

let activeIndex = 0;
let intervalId = null;

function updateCarousel(nextIndex) {
  if (!quoteCards.length) return;
  activeIndex = (nextIndex + quoteCards.length) % quoteCards.length;
  quoteCards.forEach((card, index) => {
    card.classList.toggle("active", index === activeIndex);
  });
  carouselDots.forEach((dot, index) => {
    dot.classList.toggle("active", index === activeIndex);
  });
  positionCarousel();
}

function startCarousel() {
  if (reduceMotion || quoteCards.length <= 1) return;
  stopCarousel();
  intervalId = window.setInterval(() => {
    updateCarousel(activeIndex + 1);
  }, 5000);
}

function stopCarousel() {
  if (!intervalId) return;
  window.clearInterval(intervalId);
  intervalId = null;
}

function positionCarousel() {
  if (!carouselTrack || !quoteCards.length) return;
  if (window.innerWidth <= 760) {
    carouselTrack.style.transform = "none";
    return;
  }

  const cardWidth = quoteCards[0].getBoundingClientRect().width;
  const trackStyle = window.getComputedStyle(carouselTrack);
  const gap = Number.parseFloat(trackStyle.columnGap || trackStyle.gap || "14");
  const desiredOffset = (cardWidth + gap) * activeIndex;
  const maxOffset = Math.max(
    0,
    (carouselTrack.scrollWidth || 0) - (carouselViewport?.clientWidth || 0)
  );
  const offset = Math.min(desiredOffset, maxOffset);
  carouselTrack.style.transform = `translateX(-${offset}px)`;
}

prevBtn?.addEventListener("click", () => {
  updateCarousel(activeIndex - 1);
  startCarousel();
});

nextBtn?.addEventListener("click", () => {
  updateCarousel(activeIndex + 1);
  startCarousel();
});

quoteCards.forEach((card, index) => {
  card.addEventListener("click", () => {
    updateCarousel(index);
    startCarousel();
  });
});

carouselDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    updateCarousel(index);
    startCarousel();
  });
});

window.addEventListener("resize", positionCarousel);
window.addEventListener("resize", () => {
  if (window.innerWidth >= 1024 && document.body.classList.contains("menu-open")) {
    closeMobileMenu();
  }
});

startCarousel();
updateCarousel(0);

function updateBilling(billingCycle) {
  if (!priceValues.length) return;
  const periodText =
    billingCycle === "annual" ? "/ month (annual billing)" : "/ month";

  priceValues.forEach((value) => {
    const nextValue = billingCycle === "annual" ? value.dataset.annual : value.dataset.monthly;
    if (!nextValue) return;
    value.textContent = nextValue;
  });

  pricePeriods.forEach((period) => {
    period.textContent = periodText;
  });
}

if (toggleBtns.length) {
  toggleBtns.forEach((button) => {
    button.addEventListener("click", () => {
      toggleBtns.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      updateBilling(button.dataset.billing || "monthly");
    });
  });
}

if (toggleBtns.length) {
  updateBilling("monthly");
}
