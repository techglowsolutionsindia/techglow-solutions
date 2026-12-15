/* ==================================================
   TECHGLOW SOLUTIONS V2.0
   HOMEPAGE FUNCTIONALITY
================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* SHARED HOMEPAGE ENQUIRY API */
  const enquiryApiUrl = "https://techglow-solutions-api.onrender.com/api/contact";

  function connectEnquiryForm(form, feedback, isPackage = false) {
    let submitting = false;
    const phone = form.elements.namedItem("phone");
    const submitButton = form.querySelector('button[type="submit"]');
    const normalizePhone = (value) => value.replace(/[\s()-]/g, "");
    const validPhone = (value) => /^\+[1-9]\d{7,14}$/.test(normalizePhone(value)) && (!normalizePhone(value).startsWith("+91") || /^\+91[6-9]\d{9}$/.test(normalizePhone(value)));
    const update = () => {
      phone.setCustomValidity(validPhone(phone.value) ? "" : "Enter a valid phone number including country code.");
      if (submitButton) submitButton.disabled = submitting || !form.checkValidity();
    };
    phone.addEventListener("focus", () => {
      if (!phone.value.trim()) phone.value = "+91 ";
      if (phone.value === "+91 ") requestAnimationFrame(() => {
        if (document.activeElement === phone && phone.value === "+91 ") phone.setSelectionRange(phone.value.length, phone.value.length);
      });
    });
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("reset", () => queueMicrotask(update));
    update();
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting || !form.reportValidity()) return;
      const fields = new FormData(form);
      const value = (key) => String(fields.get(key) || "").trim();
      const payload = {
        name: value("fullName"),
        phone: normalizePhone(value("phone")),
        email: value("email"),
        businessName: value("businessName"),
        enquiryType: isPackage ? "Package" : "General",
        message: value(isPackage ? "requirements" : "message"),
        source: "TechGlow Solutions Website"
      };
      if (isPackage) Object.assign(payload, {
        packageName: value("package"),
        preferredDate: value("preferredDate"),
        preferredTime: value("preferredTime"),
        communicationMethod: value("communicationMethod")
      });
      const show = (message, state) => {
        feedback.classList.remove("form-success", "form-error");
        if (state) feedback.classList.add(state);
        feedback.textContent = message;
      };
      if (!validPhone(payload.phone)) {
        show("Please enter a valid phone number including country code.", "form-error");
        return;
      }
      if (isPackage && !payload.communicationMethod) {
        show("Please select your preferred communication method.", "form-error");
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      const dialog = form.closest("dialog");
      const preventClose = (event) => event.preventDefault();
      const closeButtons = dialog ? [...dialog.querySelectorAll("[data-enquiry-close]")] : [];
      submitting = true;
      if (button) button.disabled = true;
      closeButtons.forEach((item) => item.disabled = true);
      dialog?.addEventListener("cancel", preventClose);
      form.setAttribute("aria-busy", "true");
      show("Submitting your enquiry. Please wait...", "");
      try {
        const response = await fetch(enquiryApiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || data?.success !== true) {
          show(data?.message || "Unable to submit your enquiry. Please try again later.", "form-error");
          return;
        }
        form.reset();
        if (isPackage) form.elements.namedItem("package").value = payload.packageName;
        show(isPackage
          ? "Enquiry received successfully. Your consultation schedule is subject to confirmation."
          : "Thank you! Your project enquiry has been received successfully.", "form-success");
      } catch (error) {
        show("Unable to confirm submission. Please check your connection before trying again.", "form-error");
      } finally {
        submitting = false;
        update();
        closeButtons.forEach((item) => item.disabled = false);
        dialog?.removeEventListener("cancel", preventClose);
        form.removeAttribute("aria-busy");
      }
    });
  }


  /* 01. HERO INTERACTIONS */

/* ==================================================
   04–07. REUSABLE WEBSITE SHOWCASE CAROUSEL STARTED
================================================== */

document.querySelectorAll("[data-showcase-carousel]")
  .forEach((carousel) => {

    const track = carousel.querySelector(".showcase-track");
    const prev = carousel.querySelector(".showcase-prev");
    const next = carousel.querySelector(".showcase-next");
    const dots = carousel.querySelector(".showcase-dots");

    if (!track || !prev || !next || !dots) return;

    const cards = Array.from(
      track.querySelectorAll(".showcase-card")
    );

    if (!cards.length) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let currentIndex = 0;
    let maxIndex = 0;
    let cardStep = 0;
    let scrollFrame = null;

    /* UPDATE NAVIGATION CONTROLS */

    const updateControls = () => {

      prev.disabled = currentIndex === 0;
      next.disabled = currentIndex >= maxIndex;

      dots.querySelectorAll(".showcase-dot")
        .forEach((dot, index) => {

          const isActive = index === currentIndex;

          dot.classList.toggle("active", isActive);

          if (isActive) {
            dot.setAttribute("aria-current", "true");
          } else {
            dot.removeAttribute("aria-current");
          }

        });

    };

    /* MOVE TO SELECTED POSITION */

    const goTo = (index, smooth = true) => {

      currentIndex = Math.max(
        0,
        Math.min(index, maxIndex)
      );

      track.scrollTo({
        left: currentIndex * cardStep,
        behavior:
          smooth && !reducedMotion.matches
            ? "smooth"
            : "instant"
      });

      updateControls();

    };

    /* GENERATE PAGINATION DOTS */

    const createDots = () => {

      dots.replaceChildren();

      if (maxIndex === 0) return;

      for (let index = 0; index <= maxIndex; index++) {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "showcase-dot";

        dot.setAttribute(
          "aria-label",
          `Go to carousel position ${index + 1}`
        );

        dot.setAttribute("aria-controls", track.id);

        dot.addEventListener("click", () => {
          goTo(index);
        });

        dots.appendChild(dot);

      }

    };

    /* RESPONSIVE CAROUSEL CALCULATION */

    const refreshCarousel = () => {

      const gap = parseFloat(
        getComputedStyle(track).columnGap
      ) || 0;

      const cardWidth =
        cards[0].getBoundingClientRect().width;

      if (!cardWidth || !track.clientWidth) return;

      cardStep = cardWidth + gap;

      const visibleCards = Math.max(
        1,
        Math.round(
          (track.clientWidth + gap) / cardStep
        )
      );

      maxIndex = Math.max(
        0,
        cards.length - visibleCards
      );

      const hasOverflow = maxIndex > 0;

      prev.hidden = !hasOverflow;
      next.hidden = !hasOverflow;
      dots.hidden = !hasOverflow;

      createDots();
      goTo(currentIndex, false);

    };

    /* PREVIOUS AND NEXT BUTTONS */

    prev.addEventListener("click", () => {
      goTo(currentIndex - 1);
    });

    next.addEventListener("click", () => {
      goTo(currentIndex + 1);
    });

    /* TOUCH SWIPE AND SCROLL SYNCHRONIZATION */

    track.addEventListener("scroll", () => {

      if (scrollFrame !== null) return;

      scrollFrame = requestAnimationFrame(() => {

        if (cardStep > 0) {

          currentIndex = Math.max(
            0,
            Math.min(
              Math.round(track.scrollLeft / cardStep),
              maxIndex
            )
          );

          updateControls();

        }

        scrollFrame = null;

      });

    }, { passive: true });

    /* KEYBOARD NAVIGATION */

    track.addEventListener("keydown", (event) => {

      if (event.target !== track || maxIndex === 0) return;

      switch (event.key) {

        case "ArrowLeft":
          event.preventDefault();
          goTo(currentIndex - 1);
          break;

        case "ArrowRight":
          event.preventDefault();
          goTo(currentIndex + 1);
          break;

        case "Home":
          event.preventDefault();
          goTo(0);
          break;

        case "End":
          event.preventDefault();
          goTo(maxIndex);
          break;

      }

    });

    /* INITIALIZATION AND RESPONSIVE UPDATES */

    refreshCarousel();

    const resizeObserver = new ResizeObserver(() => {
      refreshCarousel();
    });

    resizeObserver.observe(track);

  });

/* ==================================================
   04–07. REUSABLE WEBSITE SHOWCASE CAROUSEL ENDED
================================================== */

/* ==================================================
   10. WEBSITE PACKAGES & MODALS STARTED
================================================== */

const packageData = {

  basic: {
    title: "Basic Package",
    price: "₹14,999",

    description:
      "A professional starter website for small businesses that need a strong and credible online presence.",

    features: [
      "Up to 5 Pages",
      "Responsive Design",
      "Business-Specific Layout",
      "Contact / Enquiry Form",
      "WhatsApp & Call Integration",
      "Basic SEO Setup",
      "Performance Optimization",
      "Basic Security Setup"
    ],

    bestFor: "Small businesses & local service providers",
    delivery: "7–12 working days",
    support: "7 Days",
    revisions: "Up to 2 revision rounds"
  },

  business: {
    title: "Business Package",
    price: "₹39,999",

    description:
      "A feature-rich website for growing businesses that need stronger branding, lead generation and management capabilities.",

    features: [
      "Up to 12 Pages",
      "Premium Custom Design",
      "Industry-Specific Features",
      "Gallery / Listings / Portfolio",
      "CMS / Admin Options",
      "Advanced Contact Forms",
      "WhatsApp & Call Integration",
      "Advanced SEO Setup",
      "Performance Optimization",
      "Analytics Integration"
    ],

    bestFor: "Growing businesses & professional brands",
    delivery: "15–20 working days",
    support: "15 Days",
    revisions: "Up to 4 revision rounds"
  },

  premium: {
    title: "Premium Package",
    price: "₹69,999",

    description:
      "A fully customised website solution for businesses requiring advanced functionality, automation and online transactions.",

    features: [
      "Custom Number of Pages",
      "Fully Custom UI / UX",
      "Advanced Industry Features",
      "Booking / Ordering / Appointments",
      "Payment Gateway Integration",
      "Advanced Admin Panel",
      "Advanced SEO Setup",
      "Analytics Integration",
      "Advanced Performance Optimization",
      "Enhanced Security",
      "Custom Business Integrations"
    ],

    bestFor: "Established businesses & advanced platforms",
    delivery: "25–35 working days",
    support: "30 Days",
    revisions: "Up to 6 revision rounds"
  }

};

const packageModal = document.getElementById("packageModal");

if (packageModal) {

  const modalTitle = packageModal.querySelector(
    ".package-modal-title"
  );

  const modalPrice = packageModal.querySelector(
    ".package-modal-price"
  );

  const modalDescription = packageModal.querySelector(
    ".package-modal-description"
  );

  const modalFeatures = packageModal.querySelector(
    ".package-modal-features"
  );

  const modalBestFor = packageModal.querySelector(
    "[data-package-best-for]"
  );

  const modalDelivery = packageModal.querySelector(
    "[data-package-delivery]"
  );

  const modalSupport = packageModal.querySelector(
    "[data-package-support]"
  );

  const modalRevisions = packageModal.querySelector(
    "[data-package-revisions]"
  );

  let lastPackageButton = null;

  document.querySelectorAll("[data-package-modal]")
    .forEach((button) => {

      button.addEventListener("click", () => {

        const data = packageData[button.dataset.packageModal];

        if (!data || packageModal.open) return;

        lastPackageButton = button;

        modalTitle.textContent = data.title;
        modalPrice.textContent = data.price;
        modalDescription.textContent = data.description;

        modalFeatures.replaceChildren(
          ...data.features.map((feature) => {
            const item = document.createElement("li");
            item.textContent = feature;
            return item;
          })
        );

        modalBestFor.textContent = data.bestFor;
        modalDelivery.textContent = data.delivery;
        modalSupport.textContent = data.support;
        modalRevisions.textContent = data.revisions;

        packageModal.showModal();
        packageModal.scrollTop = 0;

        document.body.classList.add("package-modal-open");

      });

    });

  packageModal.querySelectorAll("[data-package-close]")
    .forEach((button) => {

      button.addEventListener("click", () => {
        packageModal.close();
      });

    });

  packageModal.addEventListener("click", (event) => {

    if (event.target !== packageModal) return;

    const rect = packageModal.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) {
      packageModal.close();
    }

  });

  packageModal.addEventListener("close", () => {

        if (document.getElementById("packageEnquiryModal")?.open) {
      return;
    }

    document.body.classList.remove("package-modal-open");

    if (lastPackageButton) {
      lastPackageButton.focus({ preventScroll: true });
      lastPackageButton = null;
    }

  });

}

/* PACKAGE ENQUIRY & CONSULTATION FUNCTIONALITY */

const packageEnquiryModal =
  document.getElementById("packageEnquiryModal");

const packageEnquiryForm =
  document.getElementById("packageEnquiryForm");

if (packageModal && packageEnquiryModal && packageEnquiryForm) {

  const enquiryButton =
    packageModal.querySelector("[data-package-enquiry]");

  const enquiryDate =
    document.getElementById("enquiryDate");

  const enquiryPackage =
    document.getElementById("enquiryPackage");

  const enquiryMessage =
    document.getElementById("packageEnquiryMessage");

  let selectedPackage = null;
  let enquiryTrigger = null;

  document.querySelectorAll("[data-package-modal]")
    .forEach((button) => {

      button.addEventListener("click", () => {
        selectedPackage = button.dataset.packageModal;
        enquiryTrigger = button;
      });

    });

  enquiryButton.addEventListener("click", () => {

    const data = packageData[selectedPackage];

    if (!data || packageEnquiryModal.open) return;

    packageEnquiryForm.reset();
    enquiryMessage.textContent = "";
    enquiryMessage.classList.remove("form-success", "form-error");

    enquiryPackage.value = selectedPackage;

    packageEnquiryModal.querySelector(
      "[data-enquiry-package]"
    ).textContent = data.title;

    packageEnquiryModal.querySelector(
      "[data-enquiry-price]"
    ).textContent = data.price;

    // Earliest consultation date: tomorrow in IST

    const tomorrow = new Date(Date.now() + 86400000);

    const dateParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(tomorrow);

    const getPart = (type) =>
      dateParts.find((part) => part.type === type).value;

    enquiryDate.min =
      `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

    packageModal.close();
    packageEnquiryModal.showModal();
    packageEnquiryModal.scrollTop = 0;

    document.body.classList.add("package-modal-open");

    document.getElementById("enquiryFullName")
      .focus({ preventScroll: true });

  });

  packageEnquiryModal.querySelectorAll("[data-enquiry-close]")
    .forEach((button) => {

      button.addEventListener("click", () => {
        packageEnquiryModal.close();
      });

    });

  packageEnquiryModal.addEventListener("close", () => {

    document.body.classList.remove("package-modal-open");

    if (enquiryTrigger) {
      enquiryTrigger.focus({ preventScroll: true });
    }

  });

  connectEnquiryForm(packageEnquiryForm, enquiryMessage, true);

}

/* ==================================================
   10. WEBSITE PACKAGES & MODALS ENDED
================================================== */

/* ==================================================
   11. FAQ ACCORDION STARTED
================================================== */

const faqItems = document.querySelectorAll(
  "#faq .faq-item"
);

faqItems.forEach((item) => {

  const question = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");

  if (!question || !answer) return;

  question.addEventListener("click", () => {

    const isActive = item.classList.contains("active");

    // Close all FAQ items

    faqItems.forEach((faq) => {

      faq.classList.remove("active");

      const faqQuestion = faq.querySelector(".faq-question");
      const faqAnswer = faq.querySelector(".faq-answer");

      if (faqQuestion) {
        faqQuestion.setAttribute("aria-expanded", "false");
      }

      if (faqAnswer) {
        faqAnswer.hidden = true;
      }

    });

    // Open selected FAQ item

    if (!isActive) {

      item.classList.add("active");
      question.setAttribute("aria-expanded", "true");
      answer.hidden = false;

    }

  });

});

/* ==================================================
   11. FAQ ACCORDION ENDED
================================================== */

/* ==================================================
   12. LATEST INSIGHTS & TIPS SECTION STARTED
================================================== */

const insightsTrack = document.querySelector("#insights .blog-slider-track");
const insightsPrev = document.querySelector("#insights .blog-arrow-left");
const insightsNext = document.querySelector("#insights .blog-arrow-right");
const insightsDots = document.querySelector("#insights .blog-dots");

if (insightsTrack && insightsPrev && insightsNext && insightsDots) {

  const cards = Array.from(
    insightsTrack.querySelectorAll(".blog-card")
  );

  let positions = [];
  let currentIndex = 0;

  function updateControls() {
    currentIndex = positions.reduce((closest, position, index) =>
      Math.abs(position - insightsTrack.scrollLeft) <
      Math.abs(positions[closest] - insightsTrack.scrollLeft)
        ? index : closest, 0);

    insightsDots.querySelectorAll(".blog-dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);

      if (index === currentIndex) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    insightsPrev.disabled = currentIndex === 0;
    insightsNext.disabled = currentIndex >= positions.length - 1;
  }

  function goToSlide(index) {
    const target = Math.max(0, Math.min(index, positions.length - 1));

    insightsTrack.scrollTo({
      left: positions[target],
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant" : "smooth"
    });
  }

  function buildPagination() {
    const maxScroll = Math.max(
      0, insightsTrack.scrollWidth - insightsTrack.clientWidth
    );

    positions = [];

    cards.forEach((card) => {
      const position = Math.min(
        card.offsetLeft - cards[0].offsetLeft,
        maxScroll
      );

      if (!positions.length ||
          Math.abs(position - positions[positions.length - 1]) > 1) {
        positions.push(position);
      }
    });

    insightsDots.innerHTML = "";

    positions.forEach((position, index) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className = "blog-dot";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);

      dot.addEventListener("click", () => goToSlide(index));

      insightsDots.appendChild(dot);
    });

    updateControls();
  }

  insightsPrev.addEventListener("click", () => {
    goToSlide(currentIndex - 1);
  });

  insightsNext.addEventListener("click", () => {
    goToSlide(currentIndex + 1);
  });

  insightsTrack.addEventListener("scroll", updateControls, {
    passive: true
  });

  window.addEventListener("resize", buildPagination);

  buildPagination();
}

/* ==================================================
   12. LATEST INSIGHTS & TIPS SECTION ENDED
================================================== */

/* ==================================================
   13. CONTACT & PROJECT ENQUIRY FORM STARTED
================================================== */

const contactForm = document.getElementById("contactForm");
const contactFormMessage = document.getElementById("formMessage");

if (contactForm && contactFormMessage) {

  connectEnquiryForm(contactForm, contactFormMessage, false);

}

/* ==================================================
   13. CONTACT & PROJECT ENQUIRY FORM ENDED
================================================== */

});