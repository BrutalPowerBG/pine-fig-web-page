/** Dropdown to jump between Pine Fig studio site and design wikis. */
(function () {
  function closeMenu(root) {
    var trigger = root.querySelector(".wiki-switcher__trigger");
    var menu = root.querySelector(".wiki-switcher__menu");
    if (!trigger || !menu) return;
    trigger.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  }

  function openMenu(root) {
    var trigger = root.querySelector(".wiki-switcher__trigger");
    var menu = root.querySelector(".wiki-switcher__menu");
    if (!trigger || !menu) return;
    document.querySelectorAll("[data-wiki-switcher]").forEach(function (other) {
      if (other !== root) closeMenu(other);
    });
    trigger.setAttribute("aria-expanded", "true");
    menu.hidden = false;
  }

  function init(root) {
    var trigger = root.querySelector(".wiki-switcher__trigger");
    var menu = root.querySelector(".wiki-switcher__menu");
    if (!trigger || !menu) return;

    var menuId = menu.id;
    if (!menuId) {
      menuId = "wiki-switcher-menu-" + Math.random().toString(36).slice(2, 9);
      menu.id = menuId;
    }
    trigger.setAttribute("aria-controls", menuId);

    trigger.addEventListener("click", function () {
      var expanded = trigger.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenu(root);
      else openMenu(root);
    });

    trigger.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      var skip = document.querySelector(".skip");
      if (skip && document.activeElement === skip) skip.blur();
    });

    menu.addEventListener("click", function () {
      closeMenu(root);
    });

    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu(root);
        trigger.focus();
      }
    });
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-wiki-switcher]")) return;
    document.querySelectorAll("[data-wiki-switcher]").forEach(closeMenu);
  });

  document.querySelectorAll("[data-wiki-switcher]").forEach(init);
})();