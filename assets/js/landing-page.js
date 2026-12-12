/* ==================================================
   TECHGLOW SOLUTIONS V2.0
   HOMEPAGE FUNCTIONALITY
================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* 01. HERO INTERACTIONS */

  /* 02. WEBSITE SOLUTIONS */

/* ==================================================
   03. WEBSITE PACKAGES & MODALS STARTED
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

  // Prevent submission until backend integration is complete

  packageEnquiryForm.addEventListener("submit", (event) => {

    event.preventDefault();

    enquiryMessage.textContent =
      "Enquiry submission is not available yet.";

  });

}

/* ==================================================
   03. WEBSITE PACKAGES & MODALS ENDED
================================================== */

/* ==================================================
   04. FAQ ACCORDION STARTED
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
   04. FAQ ACCORDION ENDED
================================================== */

/* ==================================================
   09. LATEST INSIGHTS & TIPS SECTION STARTED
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
   09. LATEST INSIGHTS & TIPS SECTION ENDED
================================================== */

/* ==================================================
   10. CONTACT & PROJECT ENQUIRY FORM STARTED
================================================== */

const contactForm = document.getElementById("contactForm");
const contactFormMessage = document.getElementById("formMessage");

if (contactForm && contactFormMessage) {

  // Prevent submission until backend integration is complete

  contactForm.addEventListener("submit", (event) => {

    event.preventDefault();

    contactFormMessage.textContent =
      "Enquiry submission is not available yet.";

  });

}

/* ==================================================
   10. CONTACT & PROJECT ENQUIRY FORM ENDED
================================================== */

});