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
    if (routeName === "systems" || routeName === "document" || routeName === "docCreate") return "systems";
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
    if (route.name === "docCreate") return "sys-create";
    if (route.name === "document") return "doc:" + route.docId;
    if (route.name === "create") return "create";
    if (route.name === "hero" || route.name === "edit" || route.name === "history" || route.name === "version") {
      return "hero:" + route.id;
    }
    return "heroes";
  }

  function treeLink(href, label, id, currentId, child, create, move) {
    const current = id === currentId;
    const esc = Codex.schema.escapeHtml;
    const liClass = (child ? "is-child" : "is-root") + (create ? " is-create" : "");
    const text = create
      ? '<span class="page-tree-create-plus" aria-hidden="true">+</span><span>' + esc(label) + "</span>"
      : esc(label);
    const dragId = move ? String(move) : "";
    const drag = dragId
      ? ' draggable="true" data-doc-id="' + esc(dragId) + '"'
      : "";
    return '<li class="' + liClass + (dragId ? " is-draggable" : "") + '"' + drag + '>' +
      '<a href="' + href + '"' + (dragId ? ' draggable="false"' : "") + (current ? ' aria-current="page"' : "") + ">" + text + "</a></li>";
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
      let docs = [];
      try { docs = await Codex.store.listDocuments(); } catch (err) { docs = []; }
      if (!docs.length) {
        docs = [{ id: "one-page-gdd", title: "One Page Game Design Document" }];
      }
      const writable = Codex.store.canWrite();
      items = treeLink("#/systems", "Systems", "systems", current, false) +
        docs.map(function (doc) {
          return treeLink("#/systems/" + encodeURIComponent(doc.id), doc.title || doc.id, "doc:" + doc.id, current, true, false, writable ? doc.id : "");
        }).join("") +
        treeLink("#/systems/create", "Create new page", "sys-create", current, true, true);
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
    if (!aside.dataset.moveBound) {
      aside.dataset.moveBound = "1";
      let dragId = "";
      function clearDropMarks() {
        aside.querySelectorAll(".is-dragging, .is-drop-before, .is-drop-after").forEach(function (el) {
          el.classList.remove("is-dragging", "is-drop-before", "is-drop-after");
        });
      }
      aside.addEventListener("dragstart", function (event) {
        const li = event.target.closest && event.target.closest("[data-doc-id]");
        if (!li) return;
        dragId = li.getAttribute("data-doc-id");
        li.classList.add("is-dragging");
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", dragId);
        }
      });
      aside.addEventListener("dragover", function (event) {
        const li = event.target.closest && event.target.closest("[data-doc-id]");
        if (!li || !dragId || li.getAttribute("data-doc-id") === dragId) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        const rect = li.getBoundingClientRect();
        const after = event.clientY > rect.top + rect.height / 2;
        clearDropMarks();
        aside.querySelectorAll("[data-doc-id]").forEach(function (el) {
          if (el.getAttribute("data-doc-id") === dragId) el.classList.add("is-dragging");
        });
        li.classList.add(after ? "is-drop-after" : "is-drop-before");
      });
      aside.addEventListener("drop", function (event) {
        const li = event.target.closest && event.target.closest("[data-doc-id]");
        if (!li || !dragId) return;
        event.preventDefault();
        const targetId = li.getAttribute("data-doc-id");
        const after = li.classList.contains("is-drop-after");
        const ids = [];
        aside.querySelectorAll("[data-doc-id]").forEach(function (el) {
          ids.push(el.getAttribute("data-doc-id"));
        });
        const from = ids.indexOf(dragId);
        if (from !== -1) ids.splice(from, 1);
        let to = ids.indexOf(targetId);
        if (to < 0) to = ids.length;
        else if (after) to += 1;
        ids.splice(to, 0, dragId);
        clearDropMarks();
        dragId = "";
        Codex.store.orderDocuments(ids).then(function () {
          return syncPageTree(Codex.router.parse());
        }).catch(function (err) {
          toast(err.message || "Could not move the page.", "err");
        });
      });
      aside.addEventListener("dragend", function () {
        dragId = "";
        clearDropMarks();
      });
    }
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
