(function () {
  "use strict";

  /* ---------- Analytics event tracking (GTM/dataLayer) ---------- */
  function trackEvent(eventName, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
  }

  /* ---------- Sticky header state ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (window.scrollY > 12) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  if (header) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.querySelector("[data-menu-open]");
  var menuClose = document.querySelector("[data-menu-close]");
  var mobileMenu = document.querySelector(".mobile-menu");

  function openMenu() {
    mobileMenu.classList.add("is-open");
    document.body.style.overflow = "hidden";
    menuToggle.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    mobileMenu.classList.remove("is-open");
    document.body.style.overflow = "";
    menuToggle.setAttribute("aria-expanded", "false");
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", openMenu);
    menuClose.addEventListener("click", closeMenu);
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Nav dropdown (desktop) ---------- */
  var navDropdowns = document.querySelectorAll(".nav-dropdown");
  function closeNavDropdowns() {
    navDropdowns.forEach(function (d) {
      d.classList.remove("is-open");
      d.querySelector(".nav-dropdown-trigger").setAttribute("aria-expanded", "false");
    });
  }
  navDropdowns.forEach(function (dropdown) {
    var trigger = dropdown.querySelector(".nav-dropdown-trigger");
    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = dropdown.classList.contains("is-open");
      closeNavDropdowns();
      if (!isOpen) {
        dropdown.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
  if (navDropdowns.length) {
    document.addEventListener("click", closeNavDropdowns);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNavDropdowns();
    });
  }

  /* ---------- Mobile nav dropdown (Loan Options) ---------- */
  var mobileNavGroups = document.querySelectorAll(".mobile-nav-group");
  mobileNavGroups.forEach(function (group) {
    var toggle = group.querySelector(".mobile-nav-toggle");
    var submenu = group.querySelector(".mobile-nav-submenu");
    toggle.addEventListener("click", function () {
      var isOpen = group.classList.contains("is-open");
      if (isOpen) {
        group.classList.remove("is-open");
        submenu.style.maxHeight = null;
        toggle.setAttribute("aria-expanded", "false");
      } else {
        group.classList.add("is-open");
        submenu.style.maxHeight = submenu.scrollHeight + "px";
        toggle.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      faqItems.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".faq-a").style.maxHeight = null;
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        a.style.maxHeight = a.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Lead forms (Formspree) ---------- */
  function wireLeadForm(config) {
    var form = document.getElementById(config.formId);
    if (!form) return;

    var submitBtn = document.getElementById(config.submitId);
    var submitLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
    var defaultLabel = submitLabel ? submitLabel.textContent : "";
    var errorBox = document.getElementById(config.errorId);
    var success = document.getElementById(config.successId);
    var fieldsWrap = form.querySelector(config.fieldsSelector);

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (errorBox) {
        errorBox.textContent = "";
        errorBox.classList.remove("is-visible");
      }

      if (!form.reportValidity()) {
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending…";

      var formData = new FormData(form);

      fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      })
        .then(function (response) {
          if (response.ok) {
            if (fieldsWrap) fieldsWrap.style.display = "none";
            if (success) {
              success.classList.add("is-visible");
              success.setAttribute("tabindex", "-1");
              success.focus();
            }
            trackEvent("form_submit", { form_id: config.formId });
          } else {
            return response.json().then(function (data) {
              var message =
                data && data.errors && data.errors.length
                  ? data.errors.map(function (err) { return err.message; }).join(" ")
                  : "Something went wrong sending your request. Please try again, or call us directly.";
              throw new Error(message);
            });
          }
        })
        .catch(function (err) {
          if (errorBox) {
            errorBox.textContent = err.message || "Something went wrong sending your request. Please try again, or call us directly.";
            errorBox.classList.add("is-visible");
          }
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = defaultLabel;
        });
    });
  }

  wireLeadForm({
    formId: "consultation-form",
    submitId: "form-submit",
    errorId: "form-error",
    successId: "form-success",
    fieldsSelector: ".consult-fields",
  });

  wireLeadForm({
    formId: "careers-form",
    submitId: "careers-submit",
    errorId: "careers-error",
    successId: "careers-success",
    fieldsSelector: ".careers-fields",
  });

  /* ---------- Current year ---------- */
  var yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Lender partner carousel ---------- */
  var lenderTrack = document.querySelector(".lender-track-inner");
  if (lenderTrack && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var lenderCards = lenderTrack.querySelectorAll(".lender-card");
    var lenderTotal = lenderCards.length / 2; // list is duplicated for a seamless loop
    var lenderStep = 0;
    var lenderSlot = 0;
    var lenderTimer = null;

    function lenderMeasure() {
      var cardRect = lenderCards[0].getBoundingClientRect();
      var gap = parseFloat(getComputedStyle(lenderTrack).gap) || 0;
      lenderSlot = cardRect.width + gap;
    }

    function lenderAdvance() {
      lenderStep++;
      lenderTrack.style.transform = "translateX(-" + (lenderStep * lenderSlot) + "px)";
      if (lenderStep >= lenderTotal) {
        setTimeout(function () {
          lenderTrack.style.transition = "none";
          lenderStep = 0;
          lenderTrack.style.transform = "translateX(0)";
          void lenderTrack.offsetWidth;
          lenderTrack.style.transition = "";
        }, 650);
      }
    }

    function lenderStart() {
      lenderTimer = setInterval(lenderAdvance, 2600);
    }
    function lenderStop() {
      clearInterval(lenderTimer);
    }

    lenderMeasure();
    lenderStart();

    var lenderTrackEl = document.querySelector(".lender-track");
    if (lenderTrackEl) {
      lenderTrackEl.addEventListener("mouseenter", lenderStop);
      lenderTrackEl.addEventListener("mouseleave", lenderStart);
    }
    window.addEventListener("resize", lenderMeasure);
  }

  /* ---------- Testimonial carousel ---------- */
  var testimonialCarousel = document.querySelector(".testimonial-carousel");
  if (testimonialCarousel) {
    var tSlides = testimonialCarousel.querySelectorAll(".testimonial-slide");
    var tDots = testimonialCarousel.querySelectorAll(".testimonial-dot");
    var tPrev = testimonialCarousel.querySelector("[data-prev]");
    var tNext = testimonialCarousel.querySelector("[data-next]");
    var tIndex = 0;
    var tTimer = null;

    function tGoTo(i) {
      tIndex = (i + tSlides.length) % tSlides.length;
      tSlides.forEach(function (s, idx) { s.classList.toggle("is-active", idx === tIndex); });
      tDots.forEach(function (d, idx) { d.classList.toggle("is-active", idx === tIndex); });
    }
    function tNextSlide() { tGoTo(tIndex + 1); }
    function tPrevSlide() { tGoTo(tIndex - 1); }
    function tStart() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tTimer = setInterval(tNextSlide, 7000);
    }
    function tStop() { clearInterval(tTimer); }

    if (tPrev) tPrev.addEventListener("click", function () { tPrevSlide(); tStop(); tStart(); });
    if (tNext) tNext.addEventListener("click", function () { tNextSlide(); tStop(); tStart(); });
    tDots.forEach(function (d, idx) {
      d.addEventListener("click", function () { tGoTo(idx); tStop(); tStart(); });
    });
    testimonialCarousel.addEventListener("mouseenter", tStop);
    testimonialCarousel.addEventListener("mouseleave", tStart);

    tStart();
  }

  /* ---------- Phone, email & booking click tracking ---------- */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="tel:"], a[href^="mailto:"], a[href*="squareup.com/appointments"]');
    if (!link) return;
    var href = link.getAttribute("href");
    if (href.indexOf("squareup.com/appointments") !== -1) {
      trackEvent("booking_click", { link_url: href });
    } else if (href.indexOf("tel:") === 0) {
      trackEvent("phone_click", { link_url: href });
    } else if (href.indexOf("mailto:") === 0) {
      trackEvent("email_click", { link_url: href });
    }
  });
})();
