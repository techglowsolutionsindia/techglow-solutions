/* ==================================================
   TECHGLOW SOLUTIONS V2.0
   GLOBAL WEBSITE FUNCTIONALITY
================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* ==================================================
     NAVBAR STARTED
  ================================================== */

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".primary-navigation");
const navLinks = document.querySelectorAll(
  "a.nav-link, .nav-dropdown-link"
);

const navDropdowns = document.querySelectorAll(".nav-dropdown");

  if (header && navToggle && navigation) {

    /* 01. RESPONSIVE NAVIGATION */

    const mobileBreakpoint = window.matchMedia(
      "(max-width: 1199px)"
    );

    const setMenuState = (isOpen) => {
      navigation.classList.toggle("is-open", isOpen);

      navToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      navToggle.setAttribute(
        "aria-label",
        isOpen
          ? "Close navigation menu"
          : "Open navigation menu"
      );
    };

    navToggle.addEventListener("click", () => {
      const isOpen =
        navToggle.getAttribute("aria-expanded") === "true";

      setMenuState(!isOpen);
    });

    header.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (mobileBreakpoint.matches) {
          setMenuState(false);
        }
      });
    });

    /* CLOSE MENU WHEN CLICKING OUTSIDE */

    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) {
        setMenuState(false);
      }
    });

    /* CLOSE MENU WITH ESCAPE KEY */

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        navigation.classList.contains("is-open")
      ) {
        setMenuState(false);
        navToggle.focus();
      }
    });

    /* CLOSE MENU WHEN KEYBOARD FOCUS LEAVES HEADER */

    header.addEventListener("focusout", (event) => {
      if (!header.contains(event.relatedTarget)) {
        setMenuState(false);
      }
    });

    /* RESET MENU WHEN SCREEN SIZE CHANGES */

    mobileBreakpoint.addEventListener("change", () => {
      setMenuState(false);
    });

/* SOLUTIONS DROPDOWN FUNCTIONALITY */

const hoverSupported = window.matchMedia(
  "(hover: hover) and (pointer: fine)"
);

navDropdowns.forEach((dropdown) => {

  const toggle = dropdown.querySelector(".nav-dropdown-toggle");
  const menu = dropdown.querySelector(".nav-dropdown-menu");

  if (!toggle || !menu) return;

  const setDropdownState = (isOpen) => {
    toggle.setAttribute("aria-expanded", String(isOpen));
    menu.hidden = !isOpen;
  };

  /* DESKTOP HOVER */

  dropdown.addEventListener("mouseenter", () => {
    if (!mobileBreakpoint.matches && hoverSupported.matches) {
      setDropdownState(true);
    }
  });

  dropdown.addEventListener("mouseleave", () => {
    if (!mobileBreakpoint.matches && hoverSupported.matches) {
      setDropdownState(false);
    }
  });

  /* CLICK AND MOBILE TAP */

  toggle.addEventListener("click", () => {
    const isOpen =
      toggle.getAttribute("aria-expanded") === "true";

    setDropdownState(!isOpen);
  });

  /* CLOSE AFTER SELECTING A CATEGORY */

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setDropdownState(false);
    });
  });

  /* CLOSE WHEN CLICKING OUTSIDE */

  document.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) {
      setDropdownState(false);
    }
  });

  /* KEYBOARD ACCESSIBILITY */

  dropdown.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      event.stopPropagation();
      setDropdownState(false);
      toggle.focus();
    }
  });

  dropdown.addEventListener("focusout", (event) => {
    if (!dropdown.contains(event.relatedTarget)) {
      setDropdownState(false);
    }
  });

  /* RESET ON SCREEN SIZE CHANGE */

  mobileBreakpoint.addEventListener("change", () => {
    setDropdownState(false);
  });

  navToggle.addEventListener("click", () => {
    setDropdownState(false);
  });

});

/* 02. NAVBAR ACTIVE LINKS */

    const sections = Array.from(
      document.querySelectorAll("main section[id]")
    );

    const updateActiveNavigation = () => {
      const headerHeight =
        header.getBoundingClientRect().height;

      const activationPoint =
        headerHeight +
        (window.innerHeight - headerHeight) * 0.25;

      let activeSection = "";

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();

        if (
          rect.top <= activationPoint &&
          rect.bottom > activationPoint
        ) {
          activeSection = section.id;
        }
      });

      navLinks.forEach((link) => {
        const isActive =
          link.getAttribute("href") === `#${activeSection}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
link.removeAttribute("aria-current");
        }
      });

      navDropdowns.forEach((dropdown) => {

        const toggle = dropdown.querySelector(
          ".nav-dropdown-toggle"
        );

        const hasActiveLink = Boolean(
          dropdown.querySelector(".nav-dropdown-link.active")
        );

        if (toggle) {
          toggle.classList.toggle("active", hasActiveLink);
        }

      });
    };

    let scrollScheduled = false;

    const scheduleNavigationUpdate = () => {
      if (scrollScheduled) return;

      scrollScheduled = true;

      window.requestAnimationFrame(() => {
        updateActiveNavigation();
        scrollScheduled = false;
      });
    };

    window.addEventListener(
      "scroll",
      scheduleNavigationUpdate,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      scheduleNavigationUpdate
    );

    window.addEventListener(
      "load",
      scheduleNavigationUpdate
    );

    window.addEventListener(
      "hashchange",
      scheduleNavigationUpdate
    );

    updateActiveNavigation();

  }

  /* ==================================================
     NAVBAR ENDED
  ================================================== */

  /* 03. GLOBAL ACCESSIBILITY */

  /* ==================================================
     GLOBAL FOOTER STARTED
  ================================================== */

  async function initializeGlobalFooter() {

    const placeholder = document.getElementById("global-footer");

    if (!placeholder) return;

    try {

      const response = await fetch("components/footer.txt");

      if (!response.ok) {
        throw new Error(`Footer loading failed: ${response.status}`);
      }

      const footerHTML = await response.text();

      placeholder.innerHTML = footerHTML.replace(
        /<!-- Code injected by live-server -->\s*<script\b[^>]*>[\s\S]*?<\/script>/gi,
        ""
      );

      initializeFooterLegalNavigation();

    } catch (error) {

      console.error("Global footer loading error:", error);

      placeholder.textContent = "Footer temporarily unavailable.";

    }

  }

  function initializeFooterLegalNavigation() {

    const links = document.querySelectorAll(
      ".site-footer .footer-links a[href], " +
      ".site-footer .footer-legal-links a[href]"
    );

    links.forEach((link) => {

      const target = new URL(link.href, window.location.href);

      const isCurrentPage =
        target.origin === window.location.origin &&
        target.pathname === window.location.pathname &&
        target.hash === "" &&
        target.search === window.location.search;

      if (!isCurrentPage) return;

      const currentPage = document.createElement("span");

      currentPage.className = "is-current";
      currentPage.setAttribute("aria-current", "page");
      currentPage.textContent = link.textContent.trim();

      link.replaceWith(currentPage);

    });

  }

  initializeGlobalFooter();

  /* ==================================================
     GLOBAL FOOTER ENDED
  ================================================== */

});