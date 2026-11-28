(function () {
  const Codex = window.Codex = window.Codex || {};
  const objectUrls = [];

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function toast(message, kind) {
    const root = qs("#toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast" + (kind ? " toast-" + kind : "");
    el.textContent = message;
    root.appendChild(el);
    window.setTimeout(function () {
      el.classList.add("is-out");
      window.setTimeout(function () { el.remove(); }, 280);
    }, 3200);
  }

  function modal(html) {
    const root = qs("#modal-root");
    root.innerHTML = '<div class="modal-backdrop" data-close-modal></div><div class="modal" role="dialog" aria-modal="true">' + html + "</div>";
    root.classList.add("open");
    const close = function () { root.classList.remove("open"); root.innerHTML = ""; };
    root.querySelector("[data-close-modal]").addEventListener("click", close);
    root.querySelectorAll("[data-dismiss]").forEach(function (btn) {
      btn.addEventListener("click", close);
    });
    return { root: root, close: close, el: root.querySelector(".modal") };
  }

  function confirmModal(title, body, confirmLabel) {
    return new Promise(function (resolve) {
      let done = false;
      const box = modal(
        "<h3>" + Codex.schema.escapeHtml(title) + "</h3>" +
        "<p>" + Codex.schema.escapeHtml(body) + "</p>" +
        '<div class="modal-actions">' +
          '<button type="button" class="btn ghost" data-dismiss>Cancel</button>' +
          '<button type="button" class="btn danger" data-confirm>' + Codex.schema.escapeHtml(confirmLabel || "Confirm") + "</button>" +
        "</div>"
      );
      const finish = function (value) {
        if (done) return;
        done = true;
        box.close();
        resolve(value);
      };
      box.el.querySelector("[data-confirm]").addEventListener("click", function () { finish(true); });
      box.el.querySelector("[data-dismiss]").addEventListener("click", function () { finish(false); });
      box.root.querySelector("[data-close-modal]").addEventListener("click", function () { finish(false); });
    });
  }

  async function resolveSrc(image) {
    if (!image) return "";
    if (image.previewUrl) return image.previewUrl;
    if (image.kind === "blob" && image.value) {
      const rec = await Codex.store.getImage(image.value);
      if (rec && rec.blob) {
        const url = URL.createObjectURL(rec.blob);
        objectUrls.push(url);
        return url;
      }
    }
    return image.value || image.src || "";
  }

  function revokeUrls() {
    objectUrls.splice(0).forEach(function (url) { URL.revokeObjectURL(url); });
  }

  function abilityIconHtml(ability, src) {
    if (ability && ability.image && ability.image.kind === "svg" && ability.image.value) {
      return ability.image.value;
    }
    if (src) return '<img src="' + Codex.schema.escapeHtml(src) + '" alt="">';
    return Codex.schema.ABILITY_ICONS.default;
  }

  function fileToPending(file, owner) {
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    return {
      kind: "pending",
      value: "",
      previewUrl: url,
      file: file,
      owner: owner || ""
    };
  }

  async function commitPendingImage(image, ownerHeroId, ownerAbilityId) {
    if (!image || image.kind !== "pending" || !image.file) return image;
    const id = Codex.schema.uid("img");
    const saved = await Codex.store.putImage({
      id: id,
      blob: image.file,
      mime: image.file.type || "application/octet-stream",
      filename: image.file.name || id,
      ownerHeroId: ownerHeroId || "",
      ownerAbilityId: ownerAbilityId || ""
    });
    return { kind: "path", value: saved.path };
  }

  async function commitHeroImages(hero) {
    const next = Codex.schema.clone(hero);
    next.artwork = hero.artwork && hero.artwork.kind === "pending"
      ? await commitPendingImage(hero.artwork, hero.id, "")
      : hero.artwork;
    next.abilities = [];
    for (let i = 0; i < (hero.abilities || []).length; i += 1) {
      const ability = Codex.schema.clone(hero.abilities[i]);
      if (hero.abilities[i].image && hero.abilities[i].image.kind === "pending") {
        ability.image = await commitPendingImage(hero.abilities[i].image, hero.id, ability.id);
      } else {
        ability.image = hero.abilities[i].image;
      }
      next.abilities.push(ability);
    }
    return next;
  }

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function sectionName(routeName) {
    if (routeName === "taxonomy" || routeName === "tags") return "tags";
    if (routeName === "setup") return "setup";
    if (routeName === "systems" || routeName === "gdd") return "systems";
    return "heroes";
  }

  function navCurrent(routeName) {
    const section = sectionName(routeName);
    document.querySelectorAll(".nav-links [data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === section) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function pageId(route) {
    if (!route) return "heroes";
    if (route.name === "taxonomy") return "tags";
    if (route.name === "setup") return "setup";
    if (route.name === "systems") return "systems";
    if (route.name === "gdd") return "gdd";
    if (route.name === "create") return "create";
    if (route.name === "hero" || route.name === "edit" || route.name === "history" || route.name === "version") {
      return "hero:" + route.id;
    }
    return "heroes";
  }

  function treeLink(href, label, id, currentId, child, create) {
    const current = id === currentId;
    const esc = Codex.schema.escapeHtml;
    const liClass = (child ? "is-child" : "is-root") + (create ? " is-create" : "");
    const text = create
      ? '<span class="page-tree-create-plus" aria-hidden="true">+</span><span>' + esc(label) + "</span>"
      : esc(label);
    return '<li class="' + liClass + '">' +
      '<a href="' + href + '"' + (current ? ' aria-current="page"' : "") + ">" + text + "</a></li>";
  }

  // Left page tree for the section selected in the top bar. Under Directory,
  // the first item is the Heroes subsection; other sections use one root link.
  async function syncPageTree(route) {
    navCurrent(route && route.name);
    const aside = document.querySelector("[data-page-tree]");
    if (!aside) return;
    const section = sectionName(route && route.name);
    const current = pageId(route);
    const esc = Codex.schema.escapeHtml;
    let items = "";
    if (section === "tags") {
      items = treeLink("#/taxonomy", "Tags", "tags", current, false);
    } else if (section === "setup") {
      items = treeLink("#/setup", "Setup", "setup", current, false);
    } else if (section === "systems") {
      items = treeLink("#/systems", "Systems", "systems", current, false) +
        treeLink("#/systems/one-page-gdd", "One Page Game Design Document", "gdd", current, true);
    } else {
      let heroes = [];
      try { heroes = await Codex.store.listHeroes(); } catch (err) { heroes = []; }
      heroes.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || "")); });
      items = treeLink("#/", "Heroes", "heroes", current, false) +
        heroes.map(function (hero) {
          return treeLink("#/hero/" + encodeURIComponent(hero.id), hero.name || "Untitled hero", "hero:" + hero.id, current, true);
        }).join("") +
        treeLink("#/create", "Create new hero", "create", current, true, true);
    }
    const labels = { tags: "Tags", setup: "Setup", systems: "Systems", heroes: "Directory" };
    aside.innerHTML = '<p class="page-tree-label">' + esc(labels[section] || "Directory") + "</p>" +
      '<ul class="page-tree-list">' + items + "</ul>";
  }

  async function bindChrome() {
    const skip = document.querySelector(".skip");
    if (skip) {
      skip.addEventListener("click", function (event) {
        event.preventDefault();
        const target = document.getElementById("overview") || document.getElementById("view");
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    const exportBtn = qs("[data-export]");
    const importBtn = qs("[data-import]");
    const importInput = qs("[data-import-file]");
    if (exportBtn) {
      exportBtn.addEventListener("click", async function () {
        try {
          const backup = await Codex.store.exportBackup();
          downloadJson("aos-codex-backup.json", backup);
          toast("Downloaded a JSON copy of the data folder.", "ok");
        } catch (err) {
          toast(err.message || "Export failed.", "err");
        }
      });
    }
    if (importBtn && importInput) {
      importBtn.addEventListener("click", function () { importInput.click(); });
      importInput.addEventListener("change", async function () {
        const file = importInput.files && importInput.files[0];
        importInput.value = "";
        if (!file) return;
        const ok = await confirmModal("Replace encyclopedia data?", "Importing a backup replaces heroes, images, and history in the data folder.", "Import");
        if (!ok) return;
        try {
          const text = await file.text();
          await Codex.store.importBackup(JSON.parse(text));
          toast("Backup imported into the data folder.", "ok");
          Codex.router.refresh();
        } catch (err) {
          toast(err.message || "Import failed.", "err");
        }
      });
    }
  }

  function applyTheme(theme) {
    const root = document.documentElement.style;
    root.setProperty("--accent", theme.accent);
    root.setProperty("--accent-2", theme.accent2);
    root.setProperty("--glow", Codex.schema.glowFor(theme.accent));
  }

  Codex.ui = {
    applyTheme: applyTheme,
    qs: qs,
    toast: toast,
    modal: modal,
    confirm: confirmModal,
    resolveSrc: resolveSrc,
    revokeUrls: revokeUrls,
    abilityIconHtml: abilityIconHtml,
    fileToPending: fileToPending,
    commitHeroImages: commitHeroImages,
    downloadJson: downloadJson,
    navCurrent: navCurrent,
    syncPageTree: syncPageTree,
    bindChrome: bindChrome
  };
})();
