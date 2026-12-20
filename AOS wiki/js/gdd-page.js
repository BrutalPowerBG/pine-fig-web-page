/* AOS systems pages. Editing lives in the shared wiki-docs editor. */
(function () {
  const Codex = window.Codex = window.Codex || {};
  const SEED_DOC_ID = "one-page-gdd";

  function pageHref(docId) {
    return "#/systems/" + encodeURIComponent(docId || "");
  }

  function bundledSeed(docId) {
    if (docId !== SEED_DOC_ID) return null;
    const files = window.CodexFiles;
    const key = "data/documents/" + SEED_DOC_ID + ".json";
    if (files && Object.prototype.hasOwnProperty.call(files, key)) return Codex.schema.clone(files[key]);
    return editor.blankDoc(SEED_DOC_ID, "One Page Game Design Document");
  }

  const editor = WikiDocs.create({
    titleSuffix: "Allure of the Supernal Codex",
    frameClass: "page-block wrap gdd",
    pageHref: pageHref,
    uid: function (prefix) { return Codex.schema.uid(prefix); },
    slugify: function (text) { return Codex.schema.slugify(text); },
    toast: function (message, kind) { Codex.ui.toast(message, kind); },
    modal: function (html) { return Codex.ui.modal(html); },
    canWrite: function () { return Codex.store.canWrite(); },
    load: function (id) { return Codex.store.readDocument(id); },
    save: function (doc) { return Codex.store.writeDocument(doc); },
    seed: bundledSeed,
    crumbsHtml: function (doc, mode) {
      const esc = WikiDocs.escapeHtml;
      if (mode === "edit") return '<div class="crumbs"><a href="#/systems">Systems</a><span>/</span><span>Editing</span></div>';
      return '<div class="crumbs"><a href="#/systems">Systems</a><span>/</span><span>' + esc(doc.title || "") + "</span></div>";
    },
    listPages: async function () {
      const pages = [
        { href: "#/", label: "Heroes" },
        { href: "#/taxonomy", label: "Tags" },
        { href: "#/setup", label: "Setup" },
        { href: "#/systems", label: "Systems" }
      ];
      try {
        const docs = await Codex.store.listDocuments();
        docs.forEach(function (doc) {
          pages.push({ href: pageHref(doc.id), label: doc.title || doc.id });
        });
      } catch (err) { /* keep the static links */ }
      try {
        const heroes = await Codex.store.listHeroes();
        heroes.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || "")); });
        heroes.forEach(function (hero) {
          pages.push({ href: "#/hero/" + encodeURIComponent(hero.id), label: hero.name || "Untitled hero" });
        });
      } catch (err) { /* heroes stay out of the list */ }
      return pages;
    },
    onSaved: function (doc) {
      if (Codex.ui.syncPageTree) Codex.ui.syncPageTree({ name: "document", docId: doc.id });
    }
  });

  async function render(mount, route) {
    await editor.render(mount, route && route.docId, route);
  }

  async function renderHome(mount) {
    const esc = WikiDocs.escapeHtml;
    let docs = [];
    try { docs = await Codex.store.listDocuments(); } catch (err) { docs = []; }
    const list = docs.map(function (doc) {
      return '<p><a class="text-link" href="#/systems/' + encodeURIComponent(doc.id) + '">' + esc(doc.title || doc.id) + "</a></p>";
    }).join("");
    const create = Codex.store.canWrite()
      ? '<p><a class="btn primary" href="#/systems/create">Create new page</a></p>'
      : "";
    mount.innerHTML =
      '<section class="page-block wrap">' +
        '<div class="crumbs"><a href="#/">Directory</a><span>/</span><span>Systems</span></div>' +
        "<h1>Systems</h1>" +
        '<p class="lede">Design documents for the game. Open a page from the list on the left, or add a new one when the wiki is opened with the local server.</p>' +
        (list || '<p><a class="text-link" href="#/systems/one-page-gdd">One Page Game Design Document</a></p>') +
        create +
      "</section>";
  }

  function renderCreate(mount) {
    mount.innerHTML =
      '<section class="page-block wrap">' +
        '<div class="crumbs"><a href="#/">Directory</a><span>/</span><a href="#/systems">Systems</a><span>/</span><span>Create new page</span></div>' +
        "<h1>Create new page</h1>" +
        '<p class="lede">Adds a JSON file under data/documents/ and lists it in the Systems sidebar.</p>' +
        '<form class="doc-fields" data-doc-create>' +
          '<label>Title <input name="title" required autocomplete="off" placeholder="Combat rules"></label>' +
          '<label>Page id <input name="id" autocomplete="off" placeholder="combat-rules"><span class="hint">Lowercase letters, numbers, hyphens. Left blank, generated from the title.</span></label>' +
          '<label>Kicker <input name="kicker" autocomplete="off" placeholder="Optional eyebrow above the title"></label>' +
          '<label>Lede <textarea name="lede" rows="2" placeholder="Short intro under the title"></textarea></label>' +
        "</form>" +
        '<div class="edit-row">' +
          '<a class="btn ghost" href="#/systems">Cancel</a>' +
          '<button type="button" class="btn primary" data-create-doc>Create page</button>' +
        "</div>" +
      "</section>";
    mount.querySelector("[data-create-doc]").addEventListener("click", function () {
      finishCreate(mount.querySelector("[data-doc-create]"));
    });
  }

  async function finishCreate(form) {
    const title = (form.querySelector('[name="title"]').value || "").trim();
    if (!title) return Codex.ui.toast("Enter a page title.", "err");
    let id = (form.querySelector('[name="id"]').value || "").trim();
    if (!id) id = Codex.schema.slugify(title) || "page";
    try {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(id)) throw new Error("This id cannot be stored as a file name.");
    } catch (err) {
      return Codex.ui.toast(err.message || "That page id cannot be saved.", "err");
    }
    let docs = [];
    try { docs = await Codex.store.listDocuments(); } catch (err) { docs = []; }
    if (docs.some(function (row) { return row.id === id; })) {
      return Codex.ui.toast("A page with that id already exists.", "err");
    }
    const doc = editor.blankDoc(id, title);
    delete doc.section;
    doc.kicker = (form.querySelector('[name="kicker"]').value || "").trim();
    doc.lede = (form.querySelector('[name="lede"]').value || "").trim();
    try {
      await Codex.store.writeDocument(doc);
      Codex.ui.toast("Created " + title + ".", "ok");
      location.hash = "#/systems/" + encodeURIComponent(id);
    } catch (err) {
      Codex.ui.toast(err.message || "Could not create the page.", "err");
    }
  }

  Codex.gdd = { render: render, renderHome: renderHome, renderCreate: renderCreate };
})();
