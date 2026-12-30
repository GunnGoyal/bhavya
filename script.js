(function () {
  "use strict";

  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".progress__dot"));
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setActiveDot(index) {
    dots.forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === index);
    });
  }

  function updateParallax() {
    if (prefersReducedMotion) return;

    var vh = window.innerHeight || 1;

    slides.forEach(function (slide, index) {
      var canvas = slide.querySelector(".slide__canvas");
      if (!canvas) return;

      // A stuck slide always sits at top 0, so measure how much of it
      // the next slide has covered instead.
      var next = slides[index + 1];
      var progress = next
        ? Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh))
        : 0;

      var scale = 1 - progress * 0.12;
      var brightness = 1 - progress * 0.35;
      canvas.style.transform = "scale(" + scale + ")";
      canvas.style.filter = "brightness(" + brightness + ")";
    });
  }

  function updateActiveSlide() {
    var vh = window.innerHeight;
    var midpoint = vh * 0.45;
    var active = 0;

    slides.forEach(function (slide, index) {
      var rect = slide.getBoundingClientRect();
      if (rect.top <= midpoint) {
        active = index;
      }
    });

    setActiveDot(active);
  }

  function scrollToSlide(index) {
    if (!slides[index]) return;
    // scrollIntoView does nothing for slides that are already stuck in place.
    window.scrollTo({
      top: index * slides[0].offsetHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  document.querySelectorAll("button[data-slide]").forEach(function (button) {
    button.addEventListener("click", function () {
      scrollToSlide(Number(button.dataset.slide));
    });
  });

  document.querySelectorAll(".mirror__actions a").forEach(function (link) {
    var panel = document.getElementById(link.getAttribute("aria-controls"));
    if (!panel || !panel.showModal) return;

    var frame = panel.querySelector("iframe");
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      panel.showModal();
      // Load Google only on request. Keep the form alive if the guest closes it.
      if (!frame.hasAttribute("src")) frame.src = frame.dataset.src;
    });

    panel.querySelector("button").addEventListener("click", function () {
      panel.close();
    });
    panel.addEventListener("click", function (event) {
      if (event.target === panel) panel.close();
    });
  });

  var ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateParallax();
        updateActiveSlide();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateParallax();
  updateActiveSlide();
})();