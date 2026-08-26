/*-----------------------------------*\
  #PROJECTS SLIDER
\*-----------------------------------*/

const projectsList = document.querySelector(".projects-list");
const projectSlides = document.querySelectorAll(".project-slide");
const prevProjectBtn = document.querySelector(".projects-arrow-left");
const nextProjectBtn = document.querySelector(".projects-arrow-right");

let projectIndex = 0;

function getVisibleProjects() {
  if (window.innerWidth <= 575) return 1;
  if (window.innerWidth <= 991) return 2;
  if (window.innerWidth <= 1199) return 3;
  return 4;
}

function updateProjectsSlider() {
  if (!projectsList || !projectSlides.length) return;

  const visibleProjects = getVisibleProjects();
  const maxIndex = Math.max(projectSlides.length - visibleProjects, 0);
  const slideWidth = projectSlides[0].offsetWidth + 24;

  if (projectIndex > maxIndex) projectIndex = maxIndex;
  if (projectIndex < 0) projectIndex = 0;

  projectsList.style.transform = `translateX(-${projectIndex * slideWidth}px)`;

  if (prevProjectBtn) {
    prevProjectBtn.disabled = projectIndex === 0;
  }

  if (nextProjectBtn) {
    nextProjectBtn.disabled = projectIndex >= maxIndex;
  }
}

if (nextProjectBtn && prevProjectBtn) {
  nextProjectBtn.addEventListener("click", () => {
    projectIndex++;
    updateProjectsSlider();
  });

  prevProjectBtn.addEventListener("click", () => {
    projectIndex--;
    updateProjectsSlider();
  });

  window.addEventListener("resize", updateProjectsSlider);
  window.addEventListener("load", updateProjectsSlider);
}

/*-----------------------------------*\
  #NAVBAR ACTIVE LINK ON SCROLL
  #ONLY ACTIVATE LINKS FOR MATCHING SECTIONS
\*-----------------------------------*/

document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll("[data-nav-link]");
  const pageSections = document.querySelectorAll("main section[id]");

  function removeActiveLinks() {
    navLinks.forEach((link) => {
      link.classList.remove("active");
    });
  }

  function setActiveLink(sectionId) {
    removeActiveLinks();

    const activeLink = Array.from(navLinks).find(
      (link) => link.getAttribute("href") === `#${sectionId}`,
    );

    if (activeLink) {
      activeLink.classList.add("active");
    }
  }

  function activeLinkOnScroll() {
    let currentSectionId = "";

    const navbarOffset = 180;

    pageSections.forEach((section) => {
      const rect = section.getBoundingClientRect();

      if (rect.top <= navbarOffset && rect.bottom > navbarOffset) {
        currentSectionId = section.id;
      }
    });

    if (currentSectionId) {
      setActiveLink(currentSectionId);
    } else {
      removeActiveLinks();
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", function () {
      const href = this.getAttribute("href");

      if (!href || !href.startsWith("#")) return;

      const sectionId = href.replace("#", "");

      setActiveLink(sectionId);
    });
  });

  window.addEventListener("scroll", activeLinkOnScroll, {
    passive: true,
  });

  window.addEventListener("resize", activeLinkOnScroll);

  activeLinkOnScroll();
});

/*-----------------------------------*\
  #FAQ ACCORDION
\*-----------------------------------*/

const faqItems = document.querySelectorAll(".faq-item");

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
        faqAnswer.style.maxHeight = null;
      }
    });

    // Open selected FAQ item
    if (!isActive) {
      item.classList.add("active");
      question.setAttribute("aria-expanded", "true");
      answer.style.maxHeight = answer.scrollHeight + "px";
    }
  });
});

/*-----------------------------------*\
  #TECHGLOW CONTACT FORM
\*-----------------------------------*/

document.addEventListener("DOMContentLoaded", function () {
  const techglowContactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");

  if (!techglowContactForm || !formMessage) return;

  techglowContactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const submitBtn = techglowContactForm.querySelector(".contact-btn");
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : "Send Message";

    const fullNameInput = document.getElementById("fullName");
    const phoneInput = document.getElementById("phone");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");

    const data = {
      name: fullNameInput.value.trim(),
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      message: messageInput.value.trim(),
      source: "TechGlow Solutions Website",
    };

    if (!data.name || !data.phone || !data.email || !data.message) {
      formMessage.textContent = "Please fill all required fields.";
      formMessage.className = "form-message error show";
      return;
    }

    if (!/^[0-9]{10}$/.test(data.phone)) {
      formMessage.textContent = "Please enter a valid 10-digit phone number.";
      formMessage.className = "form-message error show";
      return;
    }

    try {
      formMessage.textContent = "Submitting...";
      formMessage.style.color = "";
      formMessage.className = "form-message show";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "Sending...";
      }

      const response = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "cors",
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        formMessage.textContent = "Message submitted successfully!";
        formMessage.style.color = "green";
        formMessage.className = "form-message success show";

        techglowContactForm.reset();

        if (submitBtn) {
          submitBtn.innerHTML = "Message Sent";
        }

        setTimeout(() => {
          formMessage.classList.remove("show");

          setTimeout(() => {
            formMessage.textContent = "";
            formMessage.className = "form-message";
            formMessage.style.color = "";
          }, 300);

          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
          }
        }, 3000);
      } else {
        console.log(result);

        formMessage.textContent =
          result.message || "Something went wrong. Please try again.";
        formMessage.style.color = "";
        formMessage.className = "form-message error show";

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    } catch (error) {
      console.error("CONTACT FORM ERROR:", error);

      formMessage.textContent =
        error.message || "Something went wrong. Please try again.";
      formMessage.style.color = "";
      formMessage.className = "form-message error show";

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    }
  });
});

/*-----------------------------------*\
  #BLOG SLIDER ARROWS
\*-----------------------------------*/

const blogSliderTrack = document.querySelector(".blog-slider-track");
const blogArrowLeft = document.querySelector(".blog-arrow-left");
const blogArrowRight = document.querySelector(".blog-arrow-right");

if (blogSliderTrack && blogArrowLeft && blogArrowRight) {
  const updateBlogArrows = () => {
    const maxScrollLeft =
      blogSliderTrack.scrollWidth - blogSliderTrack.clientWidth;

    blogArrowLeft.disabled = blogSliderTrack.scrollLeft <= 5;
    blogArrowRight.disabled = blogSliderTrack.scrollLeft >= maxScrollLeft - 5;
  };

  const getBlogScrollAmount = () => {
    const blogCard = blogSliderTrack.querySelector(".blog-card");

    if (!blogCard) return 320;

    const cardWidth = blogCard.offsetWidth;
    const gap = 30;

    return cardWidth + gap;
  };

  blogArrowRight.addEventListener("click", () => {
    blogSliderTrack.scrollBy({
      left: getBlogScrollAmount(),
      behavior: "smooth",
    });
  });

  blogArrowLeft.addEventListener("click", () => {
    blogSliderTrack.scrollBy({
      left: -getBlogScrollAmount(),
      behavior: "smooth",
    });
  });

  blogSliderTrack.addEventListener("scroll", updateBlogArrows);
  window.addEventListener("resize", updateBlogArrows);

  updateBlogArrows();
}

/*-----------------------------------*\
  #PROJECTS SLIDER WITH DOTS - SAFE FINAL
\*-----------------------------------*/

(() => {
  const slider = document.querySelector(".projects-slider");
  const windowEl = document.querySelector(".projects-window");
  const list = document.querySelector(".projects-list");
  const slides = document.querySelectorAll(".project-slide");
  const prevBtn = document.querySelector(".projects-arrow-left");
  const nextBtn = document.querySelector(".projects-arrow-right");

  if (!slider || !windowEl || !list || !slides.length || !prevBtn || !nextBtn) {
    return;
  }

  /* Create dots wrapper automatically if missing */
  let dotsWrap = document.querySelector(".projects-dots");

  if (!dotsWrap) {
    dotsWrap = document.createElement("div");
    dotsWrap.className = "projects-dots";
    dotsWrap.setAttribute("aria-label", "Projects slider pagination");
    slider.appendChild(dotsWrap);
  }

  let currentIndex = 0;
  let dots = [];

  const getVisibleSlides = () => {
    if (window.innerWidth <= 575) return 1;
    if (window.innerWidth <= 991) return 2;
    return 3;
  };

  const getGap = () => {
    return parseInt(getComputedStyle(list).gap) || 30;
  };

  const getMoveAmount = () => {
    return slides[0].offsetWidth + getGap();
  };

  const getMaxIndex = () => {
    return Math.max(0, slides.length - getVisibleSlides());
  };

  const getPageCount = () => {
    return Math.ceil(slides.length / getVisibleSlides());
  };

  const getActivePage = () => {
    const maxIndex = getMaxIndex();
    const pageCount = getPageCount();

    if (currentIndex >= maxIndex) {
      return pageCount - 1;
    }

    return Math.floor(currentIndex / getVisibleSlides());
  };

  const updateDots = () => {
    const activePage = getActivePage();

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === activePage);
    });
  };

  const updateSlider = () => {
    const maxIndex = getMaxIndex();

    if (currentIndex > maxIndex) {
      currentIndex = maxIndex;
    }

    const moveX = currentIndex * getMoveAmount();

    list.style.transform = `translateX(-${moveX}px)`;
    list.style.transition = "transform 0.45s ease";

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= maxIndex;

    updateDots();
  };

  const createDots = () => {
    dotsWrap.innerHTML = "";

    const pageCount = getPageCount();

    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "projects-dot";
      dot.setAttribute("aria-label", `Go to projects group ${i + 1}`);

      dot.addEventListener("click", () => {
        currentIndex = Math.min(i * getVisibleSlides(), getMaxIndex());
        updateSlider();
      });

      dotsWrap.appendChild(dot);
    }

    dots = dotsWrap.querySelectorAll(".projects-dot");
    updateDots();
  };

  nextBtn.addEventListener("click", () => {
    currentIndex = Math.min(currentIndex + getVisibleSlides(), getMaxIndex());
    updateSlider();
  });

  prevBtn.addEventListener("click", () => {
    const visibleSlides = getVisibleSlides();
    const maxIndex = getMaxIndex();
    const pageCount = getPageCount();

    /* If currently on the last uneven slide group,
     go back to the proper previous full group */
    if (currentIndex >= maxIndex) {
      currentIndex = Math.max((pageCount - 2) * visibleSlides, 0);
    } else {
      currentIndex = Math.max(currentIndex - visibleSlides, 0);
    }

    updateSlider();
  });

  window.addEventListener("resize", () => {
    currentIndex = Math.min(currentIndex, getMaxIndex());
    createDots();
    updateSlider();
  });

  createDots();
  updateSlider();
})();

/*-----------------------------------*\
  #BLOG SLIDER WITH DOTS - PAGE BASED FINAL
\*-----------------------------------*/

window.addEventListener("load", function () {
  const blogTrack = document.querySelector(".blog-slider-track");
  const blogCards = document.querySelectorAll(".blog-slider-track .blog-card");
  const blogDotsWrap = document.querySelector(".blog-dots");
  const blogPrevBtn = document.querySelector(".blog-arrow-left");
  const blogNextBtn = document.querySelector(".blog-arrow-right");

  if (
    !blogTrack ||
    !blogCards.length ||
    !blogDotsWrap ||
    !blogPrevBtn ||
    !blogNextBtn
  ) {
    return;
  }

  let currentPage = 0;
  let blogDots = [];

  const getVisibleBlogCards = () => {
    if (window.innerWidth <= 575) return 1;
    if (window.innerWidth <= 991) return 2;
    return 3;
  };

  const getBlogGap = () => {
    return parseInt(getComputedStyle(blogTrack).gap) || 30;
  };

  const getBlogMoveAmount = () => {
    return blogCards[0].offsetWidth + getBlogGap();
  };

  const getBlogPageCount = () => {
    return Math.ceil(blogCards.length / getVisibleBlogCards());
  };

  const getBlogMaxIndex = () => {
    return Math.max(0, blogCards.length - getVisibleBlogCards());
  };

  const getTargetIndexByPage = (page) => {
    const visibleCards = getVisibleBlogCards();
    const maxIndex = getBlogMaxIndex();

    return Math.min(page * visibleCards, maxIndex);
  };

  const updateBlogDots = () => {
    blogDots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentPage);
    });
  };

  const updateBlogArrows = () => {
    const pageCount = getBlogPageCount();

    blogPrevBtn.disabled = currentPage === 0;
    blogNextBtn.disabled = currentPage >= pageCount - 1;
  };

  const moveBlogSlider = () => {
    const targetIndex = getTargetIndexByPage(currentPage);
    const targetScroll = targetIndex * getBlogMoveAmount();
    const maxScroll = blogTrack.scrollWidth - blogTrack.clientWidth;

    blogTrack.scrollTo({
      left: Math.min(targetScroll, maxScroll),
      behavior: "smooth",
    });

    updateBlogDots();
    updateBlogArrows();
  };

  const createBlogDots = () => {
    blogDotsWrap.innerHTML = "";

    const pageCount = getBlogPageCount();

    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "blog-dot";
      dot.setAttribute("aria-label", `Go to blog group ${i + 1}`);

      dot.addEventListener("click", () => {
        currentPage = i;
        moveBlogSlider();
      });

      blogDotsWrap.appendChild(dot);
    }

    blogDots = blogDotsWrap.querySelectorAll(".blog-dot");

    if (currentPage > pageCount - 1) {
      currentPage = pageCount - 1;
    }

    updateBlogDots();
    updateBlogArrows();
  };

  blogNextBtn.addEventListener("click", () => {
    const pageCount = getBlogPageCount();

    currentPage = Math.min(currentPage + 1, pageCount - 1);
    moveBlogSlider();
  });

  blogPrevBtn.addEventListener("click", () => {
    currentPage = Math.max(currentPage - 1, 0);
    moveBlogSlider();
  });

  window.addEventListener("resize", () => {
    createBlogDots();
    moveBlogSlider();
  });

  createBlogDots();
  moveBlogSlider();
});

/*-----------------------------------*\
  READING PROGRESS BAR
\*-----------------------------------*/

const readingProgress = document.getElementById("readingProgress");

if (readingProgress) {
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (docHeight > 0) {
      const progress = (scrollTop / docHeight) * 100;
      readingProgress.style.width = progress + "%";
    }
  });
}

/*-----------------------------------*\
  IN THIS GUIDE ACTIVE LINK ON SCROLL
\*-----------------------------------*/

const guideLinks = document.querySelectorAll(".guide-link");

if (guideLinks.length) {
  const guideSections = Array.from(guideLinks)
    .map((link) => {
      const sectionId = link.getAttribute("href");

      if (!sectionId || !sectionId.startsWith("#")) return null;

      return document.querySelector(sectionId);
    })
    .filter(Boolean);

  function updateActiveGuideLink() {
    let currentSectionId = "";

    guideSections.forEach((section) => {
      const sectionTop = section.offsetTop - 190;

      if (window.scrollY >= sectionTop) {
        currentSectionId = section.getAttribute("id");
      }
    });

    guideLinks.forEach((link) => {
      link.classList.remove("active");

      if (link.getAttribute("href") === `#${currentSectionId}`) {
        link.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", updateActiveGuideLink);
  updateActiveGuideLink();
}

// Above code are perfect - 17th August 2026

/* ==================================================
   PACKAGE DETAILS MODAL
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
      "Basic Security Setup",
    ],

    bestFor: "Small businesses & local service providers",
    delivery: "7–12 working days",
    support: "7 Days",
    revisions: "Up to 2 revision rounds",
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
      "Analytics Integration",
    ],

    bestFor: "Growing businesses & professional brands",
    delivery: "15–20 working days",
    support: "15 Days",
    revisions: "Up to 4 revision rounds",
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
      "Custom Business Integrations",
    ],

    bestFor: "Established businesses & advanced platforms",
    delivery: "25–35 working days",
    support: "30 Days",
    revisions: "Up to 6 revision rounds",
  },
};

const packageModal = document.getElementById("packageModal");

if (packageModal) {
  const modalTitle = packageModal.querySelector(".package-modal-title");
  const modalPrice = packageModal.querySelector(".package-modal-price");
  const modalDescription = packageModal.querySelector(
    ".package-modal-description",
  );

  const modalFeatures = packageModal.querySelector(".package-modal-features");

  const modalBestFor = packageModal.querySelector("[data-package-best-for]");

  const modalDelivery = packageModal.querySelector("[data-package-delivery]");

  const modalSupport = packageModal.querySelector("[data-package-support]");

  const modalRevisions = packageModal.querySelector("[data-package-revisions]");

  document.querySelectorAll("[data-package-modal]").forEach((button) => {
    button.addEventListener("click", () => {
      const packageName = button.dataset.packageModal;
      const data = packageData[packageName];

      if (!data) return;

      modalTitle.textContent = data.title;
      modalPrice.textContent = data.price;
      modalDescription.textContent = data.description;

      modalFeatures.innerHTML = data.features
        .map((feature) => `<li>${feature}</li>`)
        .join("");

      modalBestFor.textContent = data.bestFor;
      modalDelivery.textContent = data.delivery;
      modalSupport.textContent = data.support;
      modalRevisions.textContent = data.revisions;

      packageModal.classList.add("active");
      packageModal.setAttribute("aria-hidden", "false");

      document.body.classList.add("package-modal-open");
    });
  });

  const closePackageModal = () => {
    packageModal.classList.remove("active");
    packageModal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("package-modal-open");
  };

  packageModal.querySelectorAll("[data-package-close]").forEach((element) => {
    element.addEventListener("click", closePackageModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && packageModal.classList.contains("active")) {
      closePackageModal();
    }
  });
}
