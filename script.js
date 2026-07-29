(() => {
  "use strict";

  const siteLoader = document.querySelector(".site-loader");

  try {
    if (sessionStorage.getItem("memaar-intro-seen") === "true") {
      siteLoader?.classList.add("is-skipped");
    } else {
      window.addEventListener(
        "load",
        () => sessionStorage.setItem("memaar-intro-seen", "true"),
        { once: true },
      );
    }
  } catch {
    // The CSS animation still dismisses the loader if storage is unavailable.
  }

  const menuButton = document.querySelector(".menu-button");
  const mobileMenu = document.querySelector(".mobile-menu");
  const lightbox = document.querySelector("#project-lightbox");
  const lightboxInner = lightbox?.querySelector(".lightbox-inner");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  const lightboxImage = lightbox?.querySelector(".lightbox-image");
  const lightboxCategory = lightbox?.querySelector(".lightbox-category");
  const lightboxTitle = lightbox?.querySelector(".lightbox-title");
  const projectCards = [...document.querySelectorAll(".project-card")];
  let lastProjectButton = null;

  function syncScrollLock() {
    const menuOpen = mobileMenu?.classList.contains("is-open");
    const lightboxOpen = lightbox && !lightbox.hidden;
    document.body.classList.toggle("is-locked", Boolean(menuOpen || lightboxOpen));
  }

  function closeMenu() {
    if (!menuButton || !mobileMenu) return;
    menuButton.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    syncScrollLock();
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      const isOpen = !mobileMenu.classList.contains("is-open");
      menuButton.classList.toggle("is-open", isOpen);
      mobileMenu.classList.toggle("is-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation",
      );
      syncScrollLock();
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    syncScrollLock();
    lastProjectButton?.focus();
  }

  function openLightbox(card) {
    if (
      !lightbox ||
      !lightboxImage ||
      !lightboxCategory ||
      !lightboxTitle
    ) {
      return;
    }

    lastProjectButton = card;
    lightboxImage.src = card.dataset.image || "";
    lightboxImage.alt = card.dataset.alt || card.dataset.title || "";
    lightboxCategory.textContent = card.dataset.category || "";
    lightboxTitle.textContent = card.dataset.title || "";
    lightbox.setAttribute(
      "aria-label",
      `${card.dataset.title || "Selected"} project image`,
    );
    lightbox.hidden = false;
    syncScrollLock();
    lightboxClose?.focus();
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", closeLightbox);
  lightboxInner?.addEventListener("click", (event) => event.stopPropagation());

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLightbox();
      closeMenu();
    }
  });

  const enquiryForm = document.querySelector("#enquiry-form");
  const enquiryIntentInputs = [
    ...document.querySelectorAll('input[name="enquiryIntent"]'),
  ];
  const consultationFields = document.querySelector("#consultation-fields");
  const consultationDate = document.querySelector(
    'input[name="consultationDate"]',
  );
  const consultationTime = document.querySelector(
    'input[name="consultationTime"]',
  );
  const submitLabel = document.querySelector(".submit-label");

  if (consultationDate) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    consultationDate.min = `${year}-${month}-${day}`;
  }

  function syncEnquiryIntent() {
    const selectedIntent = document.querySelector(
      'input[name="enquiryIntent"]:checked',
    );
    const isConsultation =
      selectedIntent?.value === "30-minute consultation";

    if (consultationFields) {
      consultationFields.hidden = !isConsultation;
    }

    if (consultationDate) consultationDate.required = isConsultation;
    if (consultationTime) consultationTime.required = isConsultation;

    if (submitLabel) {
      submitLabel.textContent = isConsultation
        ? "Request consultation on WhatsApp"
        : "Continue on WhatsApp";
    }
  }

  enquiryIntentInputs.forEach((input) => {
    input.addEventListener("change", syncEnquiryIntent);
  });
  syncEnquiryIntent();

  enquiryForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!enquiryForm.reportValidity()) return;

    const form = new FormData(enquiryForm);
    const isConsultation =
      form.get("enquiryIntent") === "30-minute consultation";
    const enquiry = [
      "Hello MEMAAR Design Group,",
      "",
      isConsultation
        ? "I would like to book a 30-minute consultation."
        : "I would like to discuss a project.",
      `Name: ${String(form.get("name") || "")}`,
      `Phone: ${String(form.get("phone") || "")}`,
      `Project type: ${String(form.get("projectType") || "")}`,
      `Location: ${String(form.get("location") || "")}`,
      ...(isConsultation
        ? [
            `Preferred date: ${String(form.get("consultationDate") || "")}`,
            `Preferred time: ${String(form.get("consultationTime") || "")}`,
          ]
        : []),
      `Project brief: ${String(form.get("message") || "")}`,
    ].join("\n");

    window.open(
      `https://wa.me/919004146600?text=${encodeURIComponent(enquiry)}`,
      "_blank",
      "noopener,noreferrer",
    );
  });

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
