(function () {
  var KEY = "pinefig-theme";

  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : "";
    } catch (err) {
      return "";
    }
  }

  function system() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    return "light";
  }

  function current() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function paintButton() {
    var theme = current();
    var next = theme === "dark" ? "light" : "dark";
    var label = next.charAt(0).toUpperCase() + next.slice(1);
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      buttons[i].setAttribute("aria-label", "Switch to " + next + " mode");
      var text = buttons[i].querySelector("[data-theme-label]");
      if (text) text.textContent = label;
    }
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    paintButton();
  }

  apply(saved() || system());

  document.addEventListener("click", function (event) {
    var btn = event.target.closest && event.target.closest("[data-theme-toggle]");
    if (!btn) return;
    var next = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, next); } catch (err) {}
    apply(next);
  });

  // Keep the corner ornaments and the floating theme button on the viewport
  // bottom, then hold them just above the footer so they never cover it.
  var parking = false;
  function parkDock() {
    var button = document.querySelector(".theme-toggle-float");
    var corners = document.querySelectorAll(".edge-corner");
    if (!button && !corners.length) return;
    var footer = document.querySelector("footer");
    var gap = 14;
    var footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
    var limit = footerTop - gap;
    var viewH = window.innerHeight;
    var cornerShown = false;
    var cornerH = 0;
    var cornerBottom = 22;
    if (corners.length) {
      var cornerStyle = getComputedStyle(corners[0]);
      var parentStyle = corners[0].parentElement ? getComputedStyle(corners[0].parentElement) : cornerStyle;
      cornerShown = cornerStyle.display !== "none" && parentStyle.display !== "none";
      if (cornerShown) {
        cornerH = corners[0].offsetHeight;
        if (viewH - cornerBottom > limit) cornerBottom = viewH - limit;
        for (var i = 0; i < corners.length; i++) corners[i].style.bottom = cornerBottom + "px";
      } else {
        for (var j = 0; j < corners.length; j++) corners[j].style.bottom = "";
      }
    }
    if (!button) return;
    var buttonBottom = cornerShown ? cornerBottom + cornerH + 10 : 16;
    if (!cornerShown && viewH - buttonBottom > limit) buttonBottom = viewH - limit;
    button.style.bottom = buttonBottom + "px";
  }

  function requestPark() {
    if (parking) return;
    parking = true;
    requestAnimationFrame(function () {
      parking = false;
      parkDock();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintButton();
    if (!document.querySelector(".theme-toggle-float")) return;
    parkDock();
    window.addEventListener("scroll", requestPark, { passive: true });
    window.addEventListener("resize", requestPark);
    window.addEventListener("hashchange", requestPark);
    var view = document.getElementById("view");
    if (view && window.MutationObserver) {
      new MutationObserver(requestPark).observe(view, { childList: true, subtree: true });
    }
  });
})();
