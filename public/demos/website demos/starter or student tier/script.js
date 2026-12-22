/* Tara Kulkarni — sample portfolio interactions.
   Mobile menu, scroll reveal, current year. No dependencies. */

(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  var year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  if (toggle && links) {
    var closeMenu = function () {
      toggle.setAttribute("aria-expanded", "false");
      links.classList.remove("is-open");
    };

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      links.classList.toggle("is-open", !open);
    });

    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!links.classList.contains("is-open")) return;
      if (!event.target.closest(".nav")) closeMenu();
    });
  }

  var items = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (item) { item.classList.add("is-visible"); });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  items.forEach(function (item, index) {
    item.style.transitionDelay = Math.min(index % 4, 3) * 60 + "ms";
    observer.observe(item);
  });
})();
