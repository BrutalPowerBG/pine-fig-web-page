(function () {
  var store = WikiDocsStore.create({ wiki: "omurtag" });
  var outline = { sections: [] };
  var cache = {};

  function esc(value) {
    return WikiDocs.escapeHtml(value);
  }

  function sectionById(id) {
    var sections = outline.sections || [];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === id) return sections[i];
    }
    return sections[0] || { id: "", label: "", pages: [] };
  }

  function findPage(id) {
    var sections = outline.sections || [];
    for (var i = 0; i < sections.length; i++) {
      if ((sections[i].pages || []).indexOf(id) !== -1) return { section: sections[i], id: id };
    }
    return null;
  }

  function href(sectionId, pageId) {
    return "#/" + sectionId + "/" + pageId;
  }

  function parseHash() {
    var raw = location.hash.replace(/^#/, "");
    var query = {};
    var q = raw.indexOf("?");
    var path = q === -1 ? raw : raw.slice(0, q);
    if (q !== -1) {
      var params = new URLSearchParams(raw.slice(q + 1));
      params.forEach(function (value, key) { query[key] = value; });
    }
    var parts = path.replace(/^\/?/, "").split("/").filter(Boolean);
    return { parts: parts, query: query };
  }

  function currentRoute() {
    var parsed = parseHash();
    var parts = parsed.parts;
    if (!parts.length) {
      var first = (outline.sections || [])[0];
      var pageId = first && first.pages && first.pages[0];
      return { section: first, pageId: pageId, query: parsed.query, create: false };
    }
    var section = sectionById(parts[0]);
    if (parts[1] === "new") return { section: section, pageId: "", query: parsed.query, create: true };
    var pageId = parts[1] && findPage(parts[1]) ? parts[1] : (section.pages || [])[0];
    return { section: section, pageId: pageId, query: parsed.query, create: false };
  }

  var editor = WikiDocs.create({
    titleSuffix: "Omurtag",
    frameClass: "gdd",
    pageHref: function (id) {
      var found = findPage(id);
      var sectionId = found ? found.section.id : (currentRoute().section || {}).id;
      return href(sectionId || "core", id);
    },
    canWrite: function () { return store.canWrite(); },
    load: function (id) { return store.readDocument(id); },
    save: function (doc) { return store.writeDocument(doc); },
    safeId: function (id) { return store.safeId(id); },
    crumbsHtml: function (doc, mode) {
      var section = sectionById(doc.section) || currentRoute().section;
      var root = (section.pages || [])[0];
      var home = root ? href(section.id, root) : "#/";
      if (mode === "edit") {
        return '<div class="crumbs"><a href="' + home + '">' + esc(section.label) + '</a><span>/</span><span>Editing</span></div>';
      }
      if (mode === "create") {
        return '<div class="crumbs"><a href="' + home + '">' + esc(section.label) + '</a><span>/</span><span>New page</span></div>';
      }
      return '<div class="crumbs"><a href="' + home + '">' + esc(section.label) + '</a><span>/</span><span>' + esc(doc.title || "") + "</span></div>";
    },
    listPages: async function () {
      var pages = [];
      var sections = outline.sections || [];
      for (var i = 0; i < sections.length; i++) {
        var section = sections[i];
        for (var j = 0; j < (section.pages || []).length; j++) {
          var id = section.pages[j];
          var doc = cache[id] || await store.readDocument(id);
          if (doc) cache[id] = doc;
          pages.push({
            href: href(section.id, id),
            label: (section.label ? section.label + " — " : "") + ((doc && doc.title) || id)
          });
        }
      }
      return pages;
    },
    create: async function (doc) {
      store.safeId(doc.id);
      if (findPage(doc.id)) throw new Error("A page with that id already exists.");
      var section = sectionById(doc.section);
      if (!section || !section.id) throw new Error("Pick a section for the new page.");
      var next = JSON.parse(JSON.stringify(outline));
      var target = null;
      (next.sections || []).forEach(function (row) {
        if (row.id === section.id) target = row;
      });
      if (!target) throw new Error("That section is not in the outline.");
      target.pages = target.pages || [];
      target.pages.push(doc.id);
      doc.section = section.id;
      await store.writeDocument(doc);
      await store.writeOutline(next);
      outline = next;
      cache[doc.id] = doc;
    },
    onCreated: function (doc) {
      location.hash = href(doc.section, doc.id);
    },
    onSaved: function (doc) {
      cache[doc.id] = doc;
      paintChrome(currentRoute());
    }
  });

  function paintNav(section) {
    var links = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-nav") === section.id) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function paintTree(route) {
    var section = route.section;
    var html = '<p class="page-tree-label">' + esc(section.label) + '</p><ul class="page-tree-list">';
    (section.pages || []).forEach(function (id, index) {
      var doc = cache[id];
      var title = (doc && doc.title) || id;
      var cls = index === 0 ? "is-root" : "is-child";
      var current = !route.create && id === route.pageId ? ' aria-current="page"' : "";
      html += '<li class="' + cls + '"><a href="' + href(section.id, id) + '"' + current + ">" + esc(title) + "</a></li>";
    });
    if (store.canWrite()) {
      var creating = route.create ? ' aria-current="page"' : "";
      html += '<li class="is-child"><a href="' + href(section.id, "new") + '"' + creating + ">New page</a></li>";
    }
    html += "</ul>";
    document.querySelector("[data-page-tree]").innerHTML = html;
  }

  function paintChrome(route) {
    paintNav(route.section);
    paintTree(route);
    var banner = document.querySelector("[data-readonly-banner]");
    if (banner) banner.hidden = store.canWrite();
  }

  function pagePlain(doc) {
    var bits = [doc.title, doc.lede, doc.kicker];
    (doc.blocks || []).forEach(function (block) {
      if (block.text) bits.push(block.text);
      if (block.label) bits.push(block.label);
      (block.items || []).forEach(function (item) { bits.push(item); });
      (block.rows || []).forEach(function (row) { bits.push(row.join(" ")); });
    });
    return bits.join(" ").toLowerCase();
  }

  async function ensureCache() {
    var sections = outline.sections || [];
    for (var i = 0; i < sections.length; i++) {
      var pages = sections[i].pages || [];
      for (var j = 0; j < pages.length; j++) {
        if (!cache[pages[j]]) cache[pages[j]] = await store.readDocument(pages[j]);
      }
    }
  }

  function search(query) {
    var box = document.querySelector("[data-results]");
    var q = query.trim().toLowerCase();
    if (!q) {
      box.classList.remove("open");
      box.innerHTML = "";
      return;
    }
    var hits = [];
    Object.keys(cache).forEach(function (id) {
      var doc = cache[id];
      if (doc && pagePlain(doc).indexOf(q) !== -1) hits.push(doc);
    });
    hits = hits.slice(0, 8);
    if (!hits.length) box.innerHTML = "<span>No matching page</span>";
    else {
      box.innerHTML = hits.map(function (doc) {
        var found = findPage(doc.id);
        var section = found ? found.section : sectionById(doc.section);
        return '<a href="' + href(section.id, doc.id) + '"><small>' + esc(section.label) + "</small>" + esc(doc.title) + "</a>";
      }).join("");
    }
    box.classList.add("open");
  }

  async function paint() {
    var route = currentRoute();
    paintChrome(route);
    var view = document.getElementById("view");
    if (route.create) {
      document.title = "New page — Omurtag";
      editor.renderCreate(view, route.section.id, href(route.section.id, (route.section.pages || [])[0] || ""));
      return;
    }
    var doc = cache[route.pageId] || await store.readDocument(route.pageId);
    if (doc) {
      doc.section = route.section.id;
      cache[route.pageId] = doc;
    }
    await editor.render(view, route.pageId, route);
  }

  document.querySelector("[data-search]").addEventListener("input", function (event) {
    search(event.target.value);
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search")) document.querySelector("[data-results]").classList.remove("open");
  });
  window.addEventListener("hashchange", function () {
    paint();
    window.scrollTo(0, 0);
  });

  store.open().then(async function () {
    outline = await store.readOutline();
    await ensureCache();
    await paint();
  }).catch(function (err) {
    document.getElementById("view").innerHTML = "<article class=\"gdd\"><h1>Could not open the wiki</h1><p>" + esc(err.message || err) + "</p></article>";
  });
})();
