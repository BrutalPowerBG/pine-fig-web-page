(function () {
  const Codex = window.Codex = window.Codex || {};
  const DOC_ID = "one-page-gdd";
  const PAGE_HREF = "#/systems/one-page-gdd";

  const state = { mode: "view", draft: null, saved: null, mount: null };

  function block(id, type, text, extra) {
    const row = { id: id, type: type };
    if (type === "list") {
      row.ordered = !!(extra && extra.ordered);
      row.items = extra && extra.items ? extra.items.slice() : [];
    } else if (type === "fact") {
      row.label = (extra && extra.label) || "";
      row.text = text || "";
    } else {
      row.text = text || "";
    }
    return row;
  }

  function defaultDoc() {
    return {
      id: DOC_ID,
      kicker: "A Total War Saga: Pharaoh",
      title: "One Page Game Design Document",
      lede: "Project overview.",
      blocks: [
        block("b-platform", "fact", "PC, Mac, Steam and Epic", { label: "Platform" }),
        block("b-age", "fact", "???", { label: "Target Age of Players" }),
        block("b-rating", "fact", "16, Teen", { label: "Intended Entertainment Software Rating Board" }),
        block("b-summary", "title", "Game Summary"),
        block("b-summary-1", "paragraph", "A Total War game set in a Bronze Age that is about to collapse. A variety of factions in the New Kingdom of Egypt are prepared to do all it takes to gain the title of Pharaoh. To the north, the Hittite Empire is shaken by internal strife and foreign raiders. From distant shores the fleets of the Sea Peoples set sail to drown the civilised world in an ocean of fire and death."),
        block("b-summary-2", "paragraph", "Meanwhile, far to the north-west, Achaean hosts encroach the mighty walls of Troy and the city of Priam prepares to meet its darkest hour..."),
        block("b-outline", "title", "Game Outline"),
        block("b-outline-1", "paragraph", "This is a classic Total War game that covers a different place in the world at the time of the Trojan War. Players will upgrade cities, recruit armies and fight bloody battles in sandy deserts, rocky wastelands and the verdant delta of the Nile. To excel at that, they need to manage several vital resources, demonstrate piety and devotion for the gods and employ their cunning in the political court of their culture. Knowledge of military strategy and tactics is a must."),
        block("b-outline-2", "paragraph", "Choose to play as an Egyptian and gain Legitimacy to earn the Pharaoh's Crown. Should you manage to gain this ultimate prize, be prepared to apply military strength or political guile to keep it in your hands. Fulfill the sacred duty of guarding the Maat in the land of Egypt!"),
        block("b-outline-3", "paragraph", "Choose to play as a Hittite and change the history of a doomed ancient empire."),
        block("b-outline-4", "paragraph", "Choose to play as a Canaanite and either infiltrate the politics of the two great empires or carve an independent kingdom for yourself."),
        block("b-outline-5", "paragraph", "Remember — only a united kingdom can withstand the onslaught of the Sea Peoples."),
        block("b-usp", "title", "USP"),
        block("b-usp-note", "paragraph", "Unique Selling Points"),
        block("b-usp-list", "list", "", { ordered: false, items: [
          "The Definitive Total War about Ancient Egypt",
          "Bronze Age Collapse Representation",
          "Pharaoh's Crown System",
          "Dynamic Battle Weather & Terrain",
          "Nile Flooding",
          "Construction on the Campaign Map",
          "Royal Court",
          "Improved Multiple Resource Economy",
          "Local Deities",
          "Modular Difficulty",
          "Pillars of Civilisation (Bronze Age Collapse representation)",
          "Matched Combat Animations",
          "Fires in Battle"
        ] }),
        block("b-competitors", "title", "Competitive Products"),
        block("b-competitors-list", "list", "", { ordered: false, items: [
          "Age of Empires 4",
          "Civilisation Series",
          "Humankind",
          "Imperator: Rome",
          "Terra Invicta",
          "Crusader Kings III",
          "Total War Warhammer (I, II, III)",
          "Total War Three Kingdoms",
          "Any other Total War title",
          "Old World",
          "Kingdom Wars: The Plague"
        ] })
      ]
    };
  }

  function normalize(doc) {
    const src = doc || defaultDoc();
    return {
      id: DOC_ID,
      kicker: String(src.kicker || ""),
      title: String(src.title || "Untitled"),
      lede: String(src.lede || ""),
      blocks: (src.blocks || []).map(function (row) {
        const type = row.type === "title" || row.type === "list" || row.type === "fact" ? row.type : "paragraph";
        const next = { id: String(row.id || Codex.schema.uid("b")), type: type };
        if (type === "list") {
          next.ordered = !!row.ordered;
          next.items = (Array.isArray(row.items) ? row.items : String(row.text || "").split("\n")).map(function (item) {
            return String(item);
          });
        } else if (type === "fact") {
          next.label = String(row.label || "");
          next.text = String(row.text || "");
        } else {
          next.text = String(row.text || "");
        }
        return next;
      })
    };
  }

  function escapeText(value) {
    return Codex.schema.escapeHtml(value);
  }

  function applyBold(escaped) {
    return escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function formatInline(text) {
    const source = String(text || "");
    const re = /\[([^\]\n]+)\]\((@[-A-Za-z0-9]+|#\/[A-Za-z0-9_/?=&.%-]+)\)/g;
    let html = "";
    let last = 0;
    let match = re.exec(source);
    while (match) {
      html += applyBold(escapeText(source.slice(last, match.index)));
      const label = applyBold(escapeText(match[1]));
      const target = match[2];
      if (target.charAt(0) === "@") {
        html += '<a class="text-link" href="' + escapeText(PAGE_HREF + "?at=" + encodeURIComponent(target.slice(1))) + '">' + label + "</a>";
      } else {
        html += '<a class="text-link" href="' + escapeText(target) + '">' + label + "</a>";
      }
      last = match.index + match[0].length;
      match = re.exec(source);
    }
    html += applyBold(escapeText(source.slice(last)));
    return html;
  }

  function listHtml(blockRow, tag) {
    const items = (blockRow.items || []).filter(function (item) { return String(item).trim(); });
    if (!items.length) return "";
    return "<" + tag + ">" + items.map(function (item) {
      return "<li>" + formatInline(item) + "</li>";
    }).join("") + "</" + tag + ">";
  }

  function factCard(row) {
    const esc = escapeText;
    if (!String(row.label || "").trim() && !String(row.text || "").trim()) return "";
    return '<div id="doc-' + esc(row.id) + '"><dt>' + formatInline(row.label || "") + "</dt><dd>" + formatInline(row.text || "") + "</dd></div>";
  }

  function viewHtml(doc) {
    const esc = escapeText;
    const blocks = doc.blocks || [];
    let html = "";
    let index = 0;
    while (index < blocks.length) {
      const row = blocks[index];
      if (row.type === "fact") {
        const cards = [];
        while (index < blocks.length && blocks[index].type === "fact") {
          const card = factCard(blocks[index]);
          if (card) cards.push(card);
          index += 1;
        }
        if (cards.length) html += '<dl class="gdd-facts">' + cards.join("") + "</dl>";
        continue;
      }
      if (row.type === "title") {
        if (String(row.text || "").trim()) html += '<h2 id="doc-' + esc(row.id) + '">' + formatInline(row.text) + "</h2>";
      } else if (row.type === "list") {
        html += listHtml(row, row.ordered ? "ol" : "ul");
      } else if (String(row.text || "").trim()) {
        html += "<p>" + formatInline(row.text) + "</p>";
      }
      index += 1;
    }
    return html;
  }

  function icon(paths) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none">' + paths + "</svg>";
  }

  const ICONS = {
    title: icon('<path d="M5 6h14M8 6v12M16 6v12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    paragraph: icon('<path d="M5 7h14M5 12h14M5 17h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    bold: icon('<path d="M7 5h6.2a3.4 3.4 0 0 1 0 6.8H7V5zM7 11.8h7.2a3.5 3.5 0 0 1 0 7H7v-7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    link: icon('<path d="M10 13.5l4-4M9 15.2l-1.2 1.2a3.2 3.2 0 0 1-4.5-4.5L5.5 9.7M15 8.8l1.2-1.2a3.2 3.2 0 0 1 4.5 4.5L18.5 14.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    bullets: icon('<path d="M10 7h9M10 12h9M10 17h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="6" cy="7" r="1.3" fill="currentColor"/><circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="6" cy="17" r="1.3" fill="currentColor"/>'),
    numbers: icon('<path d="M11 7h8M11 12h8M11 17h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 8.2V5.2l-1 .6M4 12h2.4M4.2 14.6L6.4 12M4 17.2h2.4l-2.2 2.4H6.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'),
    fact: icon('<rect x="4" y="5" width="16" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    save: icon('<path d="M6 5h10l3 3v11H6V5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 5v5h7V5M8 19v-5h8v5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    cancel: icon('<path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    edit: icon('<path d="M4 16.5V20h3.5L18 9.5 14.5 6 4 16.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7.5l3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')
  };

  function toolButton(cmd, label, extra) {
    return '<button type="button" class="btn' + (extra || "") + '" data-cmd="' + cmd + '">' + (ICONS[cmd] || "") + "<span>" + label + "</span></button>";
  }

  function sheetHtml(doc) {
    const esc = escapeText;
    return '<p class="kicker-plain" data-role="kicker">' + esc(doc.kicker || "") + "</p>" +
      '<h1 data-role="title">' + esc(doc.title || "") + "</h1>" +
      '<p class="lede" data-role="lede">' + formatInline(doc.lede || "") + "</p>" +
      viewHtml(doc);
  }

  function paint(route) {
    const mount = state.mount;
    const doc = state.draft;
    const esc = escapeText;
    if (!mount || !doc) return;
    if (state.mode === "edit") {
      mount.innerHTML =
        '<section class="page-block wrap gdd is-editing">' +
          '<div class="crumbs"><a href="#/systems">Systems</a><span>/</span><span>Editing</span></div>' +
          '<div class="doc-tools">' +
            toolButton("title", "Title") +
            toolButton("paragraph", "Paragraph") +
            toolButton("bold", "Bold") +
            toolButton("link", "Link") +
            toolButton("bullets", "Bulleted list") +
            toolButton("numbers", "Numbered list") +
            toolButton("fact", "Highlighted row") +
            toolButton("save", "Save", " primary") +
            toolButton("cancel", "Cancel", " ghost") +
          "</div>" +
          '<p class="hint">Highlight any text in the page, then choose a format. The whole document stays on one page.</p>' +
          '<div class="doc-sheet" contenteditable="true" spellcheck="true">' + sheetHtml(doc) + "</div>" +
        "</section>";
      ensureBound();
      return;
    }
    mount.innerHTML =
      '<section class="page-block wrap gdd">' +
        '<div class="crumbs"><a href="#/systems">Systems</a><span>/</span><span>' + esc(doc.title) + "</span></div>" +
        '<div class="doc-tools"><button type="button" class="btn" data-edit>' + ICONS.edit + "<span>Edit</span></button></div>" +
        (doc.kicker ? '<p class="kicker-plain">' + esc(doc.kicker) + "</p>" : "") +
        "<h1>" + esc(doc.title) + "</h1>" +
        (doc.lede ? '<p class="lede">' + formatInline(doc.lede) + "</p>" : "") +
        viewHtml(doc) +
      "</section>";
    const edit = mount.querySelector("[data-edit]");
    if (edit) edit.addEventListener("click", function () {
      state.saved = Codex.schema.clone(doc);
      state.mode = "edit";
      paint(route);
    });
    if (route && route.query && route.query.at) {
      const target = document.getElementById("doc-" + route.query.at);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function inlineToMarkup(node) {
    let out = "";
    node.childNodes.forEach(function (child) {
      if (child.nodeType === 3) {
        out += child.textContent;
        return;
      }
      if (child.nodeType !== 1) return;
      const tag = child.tagName;
      if (tag === "STRONG" || tag === "B") out += "**" + inlineToMarkup(child) + "**";
      else if (tag === "A") {
        const href = child.getAttribute("href") || "";
        let target = "";
        const at = href.indexOf("?at=");
        if (href.indexOf(PAGE_HREF) === 0 && at !== -1) target = "@" + decodeURIComponent(href.slice(at + 4).split("&")[0]);
        else if (href.indexOf("#/") === 0) target = href;
        const label = inlineToMarkup(child).replace(/[\[\]]/g, "");
        out += target ? "[" + label + "](" + target + ")" : label;
      } else if (tag === "BR") out += "\n";
      else out += inlineToMarkup(child);
    });
    return out;
  }

  function idFrom(el) {
    const id = (el.getAttribute && el.getAttribute("id")) || "";
    if (id.indexOf("doc-") === 0 && id !== "doc-preview") return id.slice(4);
    return Codex.schema.uid("b");
  }

  function readSheet(sheet) {
    const doc = { id: DOC_ID, kicker: "", title: "", lede: "", blocks: [] };
    function walk(parent) {
      Array.prototype.forEach.call(parent.childNodes, function (node) {
        if (node.nodeType === 3) {
          if (node.textContent.trim()) doc.blocks.push({ id: Codex.schema.uid("b"), type: "paragraph", text: node.textContent.trim() });
          return;
        }
        if (node.nodeType !== 1) return;
        const role = node.getAttribute("data-role");
        if (role === "kicker") { doc.kicker = node.textContent.trim(); return; }
        if (role === "title") { doc.title = node.textContent.trim(); return; }
        if (role === "lede") { doc.lede = inlineToMarkup(node).trim(); return; }
        const tag = node.tagName;
        if (tag === "H2") {
          const text = inlineToMarkup(node).trim();
          if (text) doc.blocks.push({ id: idFrom(node), type: "title", text: text });
        } else if (tag === "P") {
          const text = inlineToMarkup(node).trim();
          if (text) doc.blocks.push({ id: Codex.schema.uid("b"), type: "paragraph", text: text });
        } else if (tag === "UL" || tag === "OL") {
          const items = Array.prototype.map.call(node.querySelectorAll(":scope > li"), function (li) {
            return inlineToMarkup(li).trim();
          }).filter(Boolean);
          if (items.length) doc.blocks.push({ id: Codex.schema.uid("b"), type: "list", ordered: tag === "OL", items: items });
        } else if (node.classList.contains("gdd-facts")) {
          Array.prototype.forEach.call(node.querySelectorAll(":scope > div"), function (card) {
            const labelNode = card.querySelector("dt");
            const textNode = card.querySelector("dd");
            doc.blocks.push({
              id: idFrom(card),
              type: "fact",
              label: labelNode ? inlineToMarkup(labelNode).trim() : "",
              text: textNode ? inlineToMarkup(textNode).trim() : ""
            });
          });
        } else walk(node);
      });
    }
    walk(sheet);
    return doc;
  }

  function focusSheet() {
    const sheet = state.mount && state.mount.querySelector(".doc-sheet");
    if (sheet) sheet.focus();
  }

  function insertFact() {
    const sheet = state.mount.querySelector(".doc-sheet");
    if (!sheet) return;
    const id = Codex.schema.uid("b");
    const html = '<dl class="gdd-facts"><div id="doc-' + id + '"><dt>Title</dt><dd>Text</dd></div></dl>';
    const sel = window.getSelection();
    const anchor = sel && sel.anchorNode;
    const host = anchor && anchor.nodeType === 1 ? anchor : (anchor && anchor.parentElement);
    const facts = host && host.closest ? host.closest(".gdd-facts") : null;
    if (facts && sheet.contains(facts)) {
      facts.insertAdjacentHTML("beforeend", '<div id="doc-' + id + '"><dt>Title</dt><dd>Text</dd></div>');
      return;
    }
    const blockNode = host && host.closest ? host.closest("h2, p, ul, ol, .gdd-facts") : null;
    if (blockNode && sheet.contains(blockNode) && !blockNode.getAttribute("data-role")) {
      blockNode.insertAdjacentHTML("afterend", html);
      return;
    }
    sheet.insertAdjacentHTML("beforeend", html);
  }

  function ensureBound() {
    if (state.boundMount === state.mount) return;
    state.boundMount = state.mount;
    state.mount.addEventListener("mousedown", function (event) {
      if (event.target.closest && event.target.closest(".doc-tools")) event.preventDefault();
    });
    state.mount.addEventListener("click", onEditClick);
  }

  function onEditClick(event) {
    const button = event.target.closest && event.target.closest("[data-cmd]");
    if (!button || !state.mount.contains(button)) return;
    const cmd = button.getAttribute("data-cmd");
    if (cmd === "save") { saveDoc(); return; }
    if (cmd === "cancel") {
      state.draft = Codex.schema.clone(state.saved || defaultDoc());
      state.mode = "view";
      paint();
      return;
    }
    if (cmd === "link") { openLink(); return; }
    if (cmd === "fact") { insertFact(); return; }
    focusSheet();
    if (cmd === "bold") document.execCommand("bold");
    if (cmd === "title") document.execCommand("formatBlock", false, "h2");
    if (cmd === "paragraph") document.execCommand("formatBlock", false, "p");
    if (cmd === "bullets") document.execCommand("insertUnorderedList");
    if (cmd === "numbers") document.execCommand("insertOrderedList");
  }

  async function openLink() {
    const sheet = state.mount.querySelector(".doc-sheet");
    const sel = window.getSelection();
    state.savedRange = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    const selected = state.savedRange && !state.savedRange.collapsed ? state.savedRange.toString() : "";
    const sections = [];
    if (sheet) {
      sheet.querySelectorAll("h2, .gdd-facts > div").forEach(function (el) {
        const label = el.tagName === "H2" ? el.textContent.trim() : (el.querySelector("dt") ? el.querySelector("dt").textContent.trim() : "");
        const id = idFrom(el);
        if (label) sections.push({ id: id, label: label });
        if (!el.getAttribute("id")) el.setAttribute("id", "doc-" + id);
      });
    }
    let pages = [
      { href: "#/", label: "Heroes" },
      { href: "#/taxonomy", label: "Tags" },
      { href: "#/setup", label: "Setup" },
      { href: "#/systems", label: "Systems" },
      { href: PAGE_HREF, label: "One Page Game Design Document" }
    ];
    try {
      const heroes = await Codex.store.listHeroes();
      heroes.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || "")); });
      heroes.forEach(function (hero) {
        pages.push({ href: "#/hero/" + encodeURIComponent(hero.id), label: hero.name || "Untitled hero" });
      });
    } catch (err) { pages = pages.slice(); }
    const esc = escapeText;
    const box = Codex.ui.modal(
      "<h3>Add a link</h3>" +
      '<label>Words that are linked <input data-link-label value="' + esc(selected) + '"></label>' +
      "<p class=\"hint\">Choose a title on this page, or another page in the wiki.</p>" +
      '<label>Section on this page <select data-link-section><option value="">None</option>' +
        sections.map(function (row) {
          return '<option value="' + esc(row.id) + '">' + esc(row.label) + "</option>";
        }).join("") +
      "</select></label>" +
      '<label>Wiki page <select data-link-page><option value="">None</option>' +
        pages.map(function (page) {
          return '<option value="' + esc(page.href) + '">' + esc(page.label) + "</option>";
        }).join("") +
      "</select></label>" +
      '<div class="modal-actions"><button type="button" class="btn ghost" data-dismiss>Cancel</button><button type="button" class="btn primary" data-insert-link>Insert</button></div>'
    );
    box.el.querySelector("[data-insert-link]").addEventListener("click", function () {
      const label = box.el.querySelector("[data-link-label]").value.trim() || "link";
      const section = box.el.querySelector("[data-link-section]").value;
      const page = box.el.querySelector("[data-link-page]").value;
      const target = section ? PAGE_HREF + "?at=" + encodeURIComponent(section) : page;
      if (!section && !page) {
        Codex.ui.toast("Choose a section or a wiki page.", "err");
        return;
      }
      const range = state.savedRange;
      if (range) {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const anchor = document.createElement("a");
        anchor.className = "text-link";
        anchor.setAttribute("href", target);
        if (range.collapsed) anchor.textContent = label;
        else {
          anchor.textContent = label;
          range.deleteContents();
        }
        range.insertNode(anchor);
      }
      box.close();
    });
  }

  async function saveDoc() {
    const sheet = state.mount.querySelector(".doc-sheet");
    const clean = normalize(sheet ? readSheet(sheet) : state.draft);
    try {
      await Codex.store.writeDocument(clean);
      state.draft = clean;
      state.saved = Codex.schema.clone(clean);
      state.mode = "view";
      paint();
      Codex.ui.toast("Document saved.", "ok");
    } catch (err) {
      Codex.ui.toast(err.message || "Could not save the document.", "err");
    }
  }

  async function render(mount, route) {
    state.mount = mount;
    state.mode = "view";
    let stored = null;
    try { stored = await Codex.store.readDocument(DOC_ID); } catch (err) { stored = null; }
    state.draft = normalize(stored || defaultDoc());
    paint(route || { query: {} });
  }

  function renderHome(mount) {
    mount.innerHTML =
      '<section class="page-block wrap">' +
        '<div class="crumbs"><a href="#/">Heroes</a><span>/</span><span>Systems</span></div>' +
        "<h1>Systems</h1>" +
        '<p class="lede">Design documents for the game. Open a page from the list on the left. Each document can be edited from its Edit button.</p>' +
        '<p><a class="text-link" href="#/systems/one-page-gdd">One Page Game Design Document</a></p>' +
      "</section>";
  }

  Codex.gdd = { render: render, renderHome: renderHome };
})();
