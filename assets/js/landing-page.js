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

    document.body.classList.remove("package-modal-open");

    if (lastPackageButton) {
      lastPackageButton.focus({ preventScroll: true });
      lastPackageButton = null;
    }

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

  /* 05. LATEST INSIGHTS SLIDER */

  /* 06. CONTACT & PROJECT ENQUIRY FORM */

});