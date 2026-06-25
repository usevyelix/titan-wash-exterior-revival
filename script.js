const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const quoteForm = document.querySelector("[data-quote-form]");
const formNote = document.querySelector("[data-form-note]");
const scrollProgress = document.querySelector("[data-scroll-progress]");
const hero = document.querySelector(".hero");
const initialHash = window.location.hash;
const startUrl = `${window.location.pathname}${window.location.search}`;

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

if (initialHash) {
  history.replaceState(null, "", startUrl);
}

const forceTopOnLanding = () => {
  window.scrollTo(0, 0);
};

forceTopOnLanding();
requestAnimationFrame(forceTopOnLanding);
window.addEventListener("load", forceTopOnLanding, { once: true });

if (window.lucide) {
  window.lucide.createIcons();
}

document.querySelector("[data-year]").textContent = new Date().getFullYear();

document.querySelectorAll("[data-split-title]").forEach((title) => {
  const originalText = title.textContent.trim();
  const fragments = originalText.split(/(\s+)/);
  let wordIndex = 0;

  title.setAttribute("aria-label", originalText);
  title.textContent = "";

  fragments.forEach((fragment) => {
    if (/^\s+$/.test(fragment)) {
      title.append(document.createTextNode(fragment));
      return;
    }

    const span = document.createElement("span");
    span.className = "split-word";
    span.style.setProperty("--word-index", wordIndex);
    span.style.setProperty("--word-delay", `${wordIndex * 55 + 120}ms`);
    span.textContent = fragment;
    title.append(span);
    wordIndex += 1;
  });

  requestAnimationFrame(() => title.classList.add("title-ready"));
});

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

const setScrollState = () => {
  setHeaderState();

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  scrollProgress.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;

  if (hero) {
    const heroShift = Math.min(window.scrollY * 0.12, 70);
    hero.style.setProperty("--hero-shift", `${heroShift}px`);
  }
};

setScrollState();
window.addEventListener("scroll", setScrollState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  const localIndex = [...element.parentElement.children].filter((child) => child.classList?.contains("reveal")).indexOf(element);
  const staggerIndex = localIndex >= 0 ? localIndex : index % 8;
  element.style.transitionDelay = `${Math.min(staggerIndex, 7) * 75}ms`;
  revealObserver.observe(element);
});

document.querySelectorAll("[data-compare]").forEach((comparison) => {
  const frame = comparison.querySelector(".compare-frame");
  const range = comparison.querySelector(".compare-range");

  const updateComparison = () => {
    frame.style.setProperty("--split", `${range.value}%`);
  };

  range.addEventListener("input", updateComparison);
  updateComparison();
});

document.querySelectorAll("[data-work-gallery]").forEach((gallery) => {
  const track = gallery.querySelector("[data-work-track]");
  const progress = gallery.querySelector("[data-work-progress]");
  const previousButton = gallery.querySelector("[data-work-prev]");
  const nextButton = gallery.querySelector("[data-work-next]");
  const cards = [...gallery.querySelectorAll(".work-item")];

  if (!track || !progress || cards.length === 0) return;

  const updateWorkProgress = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const amount = maxScroll > 0 ? track.scrollLeft / maxScroll : 1;
    progress.style.transform = `scaleX(${Math.min(Math.max(amount, 0), 1)})`;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let closestCard = cards[0];
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(cardCenter - trackCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestCard = card;
      }
    });

    cards.forEach((card) => {
      card.classList.toggle("is-current", card === closestCard);
    });
  };

  const scrollByCard = (direction) => {
    const card = cards.find((item) => item.getBoundingClientRect().right > track.getBoundingClientRect().left + 10) || cards[0];
    const distance = card.getBoundingClientRect().width + 22;
    track.scrollBy({ left: distance * direction, behavior: "smooth" });
  };

  previousButton?.addEventListener("click", () => scrollByCard(-1));
  nextButton?.addEventListener("click", () => scrollByCard(1));
  track.addEventListener("scroll", updateWorkProgress, { passive: true });
  window.addEventListener("resize", updateWorkProgress);

  updateWorkProgress();
});

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.count);
      const decimals = String(element.dataset.count).includes(".") ? 1 : 0;
      const suffix = element.dataset.suffix || "";
      const prefix = element.dataset.prefix || "";
      const duration = Number(element.dataset.duration) || 1050;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          element.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
        }
      };

      requestAnimationFrame(tick);
      counterObserver.unobserve(element);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll("[data-count]").forEach((counter) => {
  counterObserver.observe(counter);
});

quoteForm.addEventListener("submit", async (event) => {
  const isLocalPreview = ["", "localhost", "127.0.0.1"].includes(window.location.hostname);
  const submitButton = quoteForm.querySelector("[type='submit']");
  const defaultNote = `Fast quotes available. Call or text <a href="tel:+12109474405">210-947-4405</a> for the quickest response.`;

  event.preventDefault();

  if (!quoteForm.checkValidity()) {
    quoteForm.reportValidity();
    return;
  }

  const formData = new FormData(quoteForm);
  const name = formData.get("name") || "there";

  if (isLocalPreview) {
    formNote.classList.remove("error");
    formNote.classList.add("success");
    formNote.innerHTML = `Thanks, ${name}. This local preview is ready for live email delivery on deployment. For now, call or text <a href="tel:+12109474405">210-947-4405</a>.`;
    quoteForm.reset();
    return;
  }

  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  formNote.classList.remove("success", "error");
  formNote.textContent = "Sending your quote request...";

  try {
    const response = await fetch(quoteForm.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.ok) {
      throw new Error(result.error || "Unable to send the quote request.");
    }

    window.location.href = quoteForm.dataset.successUrl || "/thank-you.html";
  } catch (error) {
    formNote.classList.add("error");
    formNote.innerHTML = `We could not send that just now. Please call or text <a href="tel:+12109474405">210-947-4405</a>, or try again in a minute.`;
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");

    if (!formNote.classList.contains("error") && !formNote.classList.contains("success")) {
      formNote.innerHTML = defaultNote;
    }
  }
});
