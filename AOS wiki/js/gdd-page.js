(function () {
  const Codex = window.Codex = window.Codex || {};
  const SEED_DOC_ID = "one-page-gdd";

  const state = { mode: "view", draft: null, saved: null, mount: null, docId: "" };

  function pageHref(docId) {
    return "#/systems/" + encodeURIComponent(docId || state.docId || "");
  }

  function isPageLink(href, docId) {
    const base = pageHref(docId);
    return href === base || href.indexOf(base + "?") === 0;
  }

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

  function blankDoc(id, title) {
    return {
      id: id,
      kicker: "",
      title: title || "Untitled",
      lede: "",
      blocks: [
        block(Codex.schema.uid("b"), "title", "Section title"),
        block(Codex.schema.uid("b"), "paragraph", "Start writing here.")
      ]
    };
  }

  function bundledSeedDoc() {
    const files = window.CodexFiles;
    const key = "data/documents/" + SEED_DOC_ID + ".json";
    if (files && Object.prototype.hasOwnProperty.call(files, key)) {
      return Codex.schema.clone(files[key]);
    }
    return null;
  }

  function defaultDoc(docId) {
    if (docId !== SEED_DOC_ID) return blankDoc(docId, "Untitled");
    const seed = bundledSeedDoc();
    if (seed) return seed;
    return blankDoc(SEED_DOC_ID, "One Page Game Design Document");
  }

  function normalize(doc, docId) {
    const id = String((doc && doc.id) || docId || "");
    const src = doc || defaultDoc(id);
    return {
      id: id || String(src.id || ""),
      kicker: String(src.kicker || ""),
      title: String(src.title || "Untitled"),
      lede: String(src.lede || ""),
      blocks: (src.blocks || []).map(function (row) {
        const type = row.type === "title" || row.type === "list" || row.type === "fact" || row.type === "table" ? row.type : "paragraph";
        const next = { id: String(row.id || Codex.schema.uid("b")), type: type };
        if (type === "list") {
          next.ordered = !!row.ordered;
          next.items = (Array.isArray(row.items) ? row.items : String(row.text || "").split("\n")).map(function (item) {
            return String(item);
          });
        } else if (type === "fact") {
          next.label = String(row.label || "");
          next.text = String(row.text || "");
        } else if (type === "table") {
          next.rows = (Array.isArray(row.rows) ? row.rows : []).map(function (line) {
            return (Array.isArray(line) ? line : [line]).map(function (cell) { return String(cell == null ? "" : cell); });
          }).filter(function (line) { return line.length; });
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

  function applyInlineStyles(escaped) {
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/~~([^~]+)~~/g, '<span class="gdd-fade">$1</span>');
  }

  function formatInline(text) {
    const source = String(text || "");
    const re = /\[([^\]\n]+)\]\((@[-A-Za-z0-9]+|#\/[A-Za-z0-9_/?=&.%-]+)\)/g;
    let html = "";
    let last = 0;
    let match = re.exec(source);
    while (match) {
      html += applyInlineStyles(escapeText(source.slice(last, match.index)));
      const label = applyInlineStyles(escapeText(match[1]));
      const target = match[2];
      if (target.charAt(0) === "@") {
        html += '<a class="text-link" href="' + escapeText(pageHref(state.docId) + "?at=" + encodeURIComponent(target.slice(1))) + '">' + label + "</a>";
      } else {
        html += '<a class="text-link" href="' + escapeText(target) + '">' + label + "</a>";
      }
      last = match.index + match[0].length;
      match = re.exec(source);
    }
    html += applyInlineStyles(escapeText(source.slice(last)));
    return html;
  }

  function listHtml(blockRow, tag) {
    const items = (blockRow.items || []).filter(function (item) { return String(item).trim(); });
    if (!items.length) return "";
    return "<" + tag + ">" + items.map(function (item) {
      return "<li>" + formatInline(item) + "</li>";
    }).join("") + "</" + tag + ">";
  }

  function factCard(row, editing) {
    const esc = escapeText;
    if (!editing && !String(row.label || "").trim() && !String(row.text || "").trim()) return "";
    const shell = editing ? ' contenteditable="false"' : "";
    const field = editing ? ' contenteditable="true"' : "";
    return '<div class="gdd-fact" id="doc-' + esc(row.id) + '"' + shell + ">" +
      '<div class="gdd-fact-label"' + field + ">" + formatInline(row.label || "") + "</div>" +
      '<div class="gdd-fact-text"' + field + ">" + formatInline(row.text || "") + "</div></div>";
  }

  function viewHtml(doc, editing) {
    const esc = escapeText;
    const blocks = doc.blocks || [];
    let html = "";
    let index = 0;
    while (index < blocks.length) {
      const row = blocks[index];
      if (row.type === "fact") {
        const cards = [];
        while (index < blocks.length && blocks[index].type === "fact") {
          const card = factCard(blocks[index], editing);
          if (card) cards.push(card);
          index += 1;
        }
        if (cards.length) html += '<dl class="gdd-facts"' + (editing ? ' contenteditable="false"' : "") + ">" + cards.join("") + "</dl>";
        continue;
      }
      if (row.type === "table") {
        html += tableHtml(row, editing);
        index += 1;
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

  function tableHtml(row, editing) {
    const esc = escapeText;
    const rows = row.rows || [];
    if (!rows.length) return "";
    const field = editing ? ' contenteditable="true"' : "";
    let body = "";
    rows.forEach(function (line, lineIndex) {
      const tag = lineIndex === 0 ? "th" : "td";
      const cells = line.map(function (cell) {
        return "<" + tag + field + ">" + formatInline(cell) + "</" + tag + ">";
      }).join("");
      body += lineIndex === 0
        ? "<thead><tr>" + cells + "</tr></thead><tbody>"
        : "<tr>" + cells + "</tr>";
    });
    body += "</tbody>";
    const tools = editing
      ? '<div class="gdd-table-tools">' +
          '<button type="button" data-table-cmd="row">Add row</button>' +
          '<button type="button" data-table-cmd="col">Add column</button>' +
          '<button type="button" data-table-cmd="del-row">Delete row</button>' +
          '<button type="button" data-table-cmd="del-col">Delete column</button>' +
        "</div>"
      : "";
    return '<div class="gdd-table-wrap" id="doc-' + esc(row.id) + '"' + (editing ? ' contenteditable="false"' : "") + ">" +
      tools + '<table class="gdd-table">' + body + "</table></div>";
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
    table: icon('<rect x="4" y="5" width="16" height="14" rx="1.5" stroke="currentColor" stroke-width="1.8"/><path d="M4 10h16M4 15h16M10 5v14M15 5v14" stroke="currentColor" stroke-width="1.4"/>'),
    fade: icon('<path d="M6.5 19L12 5l5.5 14M8.8 14h6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>'),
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
      viewHtml(doc, true);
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
            toolButton("fade", "Faded text") +
            toolButton("link", "Link") +
            toolButton("bullets", "Bulleted list") +
            toolButton("numbers", "Numbered list") +
            toolButton("fact", "Highlighted Section") +
            toolButton("table", "Table") +
            toolButton("save", "Save", " primary") +
            toolButton("cancel", "Cancel", " ghost") +
          "</div>" +
          '<p class="hint">Highlight any text in the page, then choose a format.</p>' +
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
        out += child.textContent.replace(/\u200b/g, "");
        return;
      }
      if (child.nodeType !== 1) return;
      const tag = child.tagName;
      if (tag === "STRONG" || tag === "B") out += "**" + inlineToMarkup(child) + "**";
      else if (tag === "SPAN" && child.classList.contains("gdd-fade")) {
        const inner = inlineToMarkup(child);
        if (inner) out += "~~" + inner + "~~";
      }
      else if (tag === "A") {
        const href = child.getAttribute("href") || "";
        let target = "";
        const at = href.indexOf("?at=");
        if (isPageLink(href, state.docId) && at !== -1) target = "@" + decodeURIComponent(href.slice(at + 4).split("&")[0]);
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
    const doc = { id: state.docId, kicker: "", title: "", lede: "", blocks: [] };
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
        } else if (node.classList.contains("gdd-table-wrap")) {
          const table = node.querySelector("table");
          const lines = [];
          if (table) {
            Array.prototype.forEach.call(table.querySelectorAll("tr"), function (tr) {
              const cells = [];
              Array.prototype.forEach.call(tr.children, function (cell) {
                if (cell.tagName === "TH" || cell.tagName === "TD") cells.push(inlineToMarkup(cell).trim());
              });
              if (cells.length) lines.push(cells);
            });
          }
          if (lines.length) doc.blocks.push({ id: idFrom(node), type: "table", rows: lines });
        } else if (node.classList.contains("gdd-facts")) {
          Array.prototype.forEach.call(node.querySelectorAll(":scope > .gdd-fact, :scope > div"), function (card) {
            const labelNode = card.querySelector(".gdd-fact-label, dt");
            const textNode = card.querySelector(".gdd-fact-text, dd");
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
    const html = '<dl class="gdd-facts" contenteditable="false"><div class="gdd-fact" id="doc-' + id + '" contenteditable="false"><div class="gdd-fact-label" contenteditable="true">Title</div><div class="gdd-fact-text" contenteditable="true">Text</div></div></dl>';
    const sel = window.getSelection();
    const anchor = sel && sel.anchorNode;
    const host = anchor && anchor.nodeType === 1 ? anchor : (anchor && anchor.parentElement);
    const facts = host && host.closest ? host.closest(".gdd-facts") : null;
    if (facts && sheet.contains(facts)) {
      facts.insertAdjacentHTML("beforeend", '<div class="gdd-fact" id="doc-' + id + '" contenteditable="false"><div class="gdd-fact-label" contenteditable="true">Title</div><div class="gdd-fact-text" contenteditable="true">Text</div></div>');
      return;
    }
    const blockNode = host && host.closest ? host.closest("h2, p, ul, ol, .gdd-facts") : null;
    if (blockNode && sheet.contains(blockNode) && !blockNode.getAttribute("data-role")) {
      blockNode.insertAdjacentHTML("afterend", html);
      return;
    }
    sheet.insertAdjacentHTML("beforeend", html);
  }

  function placeHtml(html) {
    const sheet = state.mount.querySelector(".doc-sheet");
    if (!sheet) return;
    const sel = window.getSelection();
    const anchor = sel && sel.anchorNode;
    const host = anchor && anchor.nodeType === 1 ? anchor : (anchor && anchor.parentElement);
    const blockNode = host && host.closest ? host.closest("h2, p, ul, ol, .gdd-facts, .gdd-table-wrap") : null;
    if (blockNode && sheet.contains(blockNode) && !blockNode.getAttribute("data-role")) {
      blockNode.insertAdjacentHTML("afterend", html);
      return;
    }
    sheet.insertAdjacentHTML("beforeend", html);
  }

  function insertTable() {
    const id = Codex.schema.uid("b");
    placeHtml(tableHtml({
      id: id,
      rows: [
        ["Heading", "Heading", "Heading"],
        ["", "", ""],
        ["", "", ""]
      ]
    }, true));
  }

  function editTable(button) {
    const wrap = button.closest(".gdd-table-wrap");
    const table = wrap && wrap.querySelector("table");
    if (!table) return;
    const cmd = button.getAttribute("data-table-cmd");
    const rows = table.querySelectorAll("tr");
    if (!rows.length) return;
    const width = rows[0].children.length;
    if (cmd === "row") {
      const tr = document.createElement("tr");
      for (let i = 0; i < width; i += 1) {
        const td = document.createElement("td");
        td.setAttribute("contenteditable", "true");
        tr.appendChild(td);
      }
      const body = table.querySelector("tbody") || table;
      body.appendChild(tr);
      return;
    }
    if (cmd === "col") {
      Array.prototype.forEach.call(rows, function (tr, index) {
        const cell = document.createElement(tr.parentElement.tagName === "THEAD" || index === 0 ? "th" : "td");
        cell.setAttribute("contenteditable", "true");
        tr.appendChild(cell);
      });
      return;
    }
    if (cmd === "del-row") {
      const bodyRows = table.querySelectorAll("tbody tr");
      if (!bodyRows.length) return;
      const current = activeTableCell();
      const row = current && current.closest("tbody tr");
      (row || bodyRows[bodyRows.length - 1]).remove();
      return;
    }
    if (cmd === "del-col" && width > 1) {
      const current = activeTableCell();
      let index = width - 1;
      if (current && current.parentElement) index = Array.prototype.indexOf.call(current.parentElement.children, current);
      if (index < 0) index = width - 1;
      Array.prototype.forEach.call(rows, function (tr) {
        if (tr.children[index]) tr.children[index].remove();
      });
    }
  }

  function activeTableCell() {
    const sel = window.getSelection();
    if (!sel || !sel.anchorNode) return null;
    const el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
    return el && el.closest ? el.closest("th, td") : null;
  }

  function textNodesTouching(range) {
    const root = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    if (!root) return [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node = walker.nextNode();
    while (node) {
      const current = node;
      node = walker.nextNode();
      if (!current.textContent.replace(/\u200b/g, "")) continue;
      if (!range.intersectsNode(current)) continue;
      const parent = current.parentElement;
      if (!parent || parent.closest("button, .gdd-table-tools, .doc-tools")) continue;
      nodes.push(current);
    }
    return nodes;
  }

  function unwrapNode(node) {
    const parent = node.parentNode;
    if (!parent) return;
    while (node.firstChild) parent.insertBefore(node.firstChild, node);
    parent.removeChild(node);
  }

  function applyFaded() {
    const sheet = state.mount.querySelector(".doc-sheet");
    const sel = window.getSelection();
    if (!sheet || !sel || !sel.rangeCount || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    if (!sheet.contains(range.commonAncestorContainer)) return;
    const nodes = textNodesTouching(range);
    if (!nodes.length) return;
    const turnOff = nodes.every(function (node) {
      return node.parentElement && node.parentElement.closest(".gdd-fade");
    });
    if (turnOff) {
      const spans = [];
      nodes.forEach(function (node) {
        const span = node.parentElement.closest(".gdd-fade");
        if (span && spans.indexOf(span) < 0) spans.push(span);
      });
      spans.forEach(unwrapNode);
      return;
    }
    for (let i = nodes.length - 1; i >= 0; i -= 1) {
      const node = nodes[i];
      if (!node.isConnected || (node.parentElement && node.parentElement.closest(".gdd-fade"))) continue;
      let start = node === range.startContainer ? range.startOffset : 0;
      let end = node === range.endContainer ? range.endOffset : node.textContent.length;
      if (start < 0) start = 0;
      if (end > node.textContent.length) end = node.textContent.length;
      if (start >= end) continue;
      const sub = document.createRange();
      sub.setStart(node, start);
      sub.setEnd(node, end);
      const span = document.createElement("span");
      span.className = "gdd-fade";
      span.appendChild(sub.extractContents());
      sub.insertNode(span);
    }
  }

  function caretEdge(el, atStart) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.startContainer)) return false;
    const probe = range.cloneRange();
    probe.selectNodeContents(el);
    if (atStart) probe.setEnd(range.startContainer, range.startOffset);
    else probe.setStart(range.startContainer, range.startOffset);
    return probe.toString().length === 0;
  }

  function ensureBound() {
    if (state.boundMount === state.mount) return;
    state.boundMount = state.mount;
    state.mount.addEventListener("mousedown", function (event) {
      if (event.target.closest && (event.target.closest(".doc-tools") || event.target.closest(".gdd-table-tools"))) event.preventDefault();
    });
    state.mount.addEventListener("keydown", function (event) {
      if (state.mode !== "edit") return;
      const field = event.target.closest && event.target.closest(".gdd-fact-label, .gdd-fact-text, .gdd-table th, .gdd-table td");
      if (!field) return;
      if (event.key === "Enter" && field.closest(".gdd-table")) {
        event.preventDefault();
        return;
      }
      if (event.key === "Enter" && field.classList.contains("gdd-fact-label")) {
        event.preventDefault();
        const text = field.parentElement.querySelector(".gdd-fact-text");
        if (!text) return;
        const range = document.createRange();
        range.selectNodeContents(text);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        return;
      }
      // Keep the title and body inside this card. Backspace at the start was
      // pulling the title's typeface onto the section above.
      if (event.key === "Backspace" && caretEdge(field, true)) event.preventDefault();
      if (event.key === "Delete" && caretEdge(field, false)) event.preventDefault();
    });
    state.mount.addEventListener("click", onEditClick);
  }

  function onEditClick(event) {
    const tableCmd = event.target.closest && event.target.closest("[data-table-cmd]");
    if (tableCmd && state.mount.contains(tableCmd)) {
      event.preventDefault();
      editTable(tableCmd);
      return;
    }
    const button = event.target.closest && event.target.closest("[data-cmd]");
    if (!button || !state.mount.contains(button)) return;
    const cmd = button.getAttribute("data-cmd");
    if (cmd === "save") { saveDoc(); return; }
    if (cmd === "cancel") {
      state.draft = Codex.schema.clone(state.saved || defaultDoc(state.docId));
      state.mode = "view";
      paint();
      return;
    }
    if (cmd === "link") { openLink(); return; }
    if (cmd === "fact") { insertFact(); return; }
    if (cmd === "table") { insertTable(); return; }
    focusSheet();
    if (cmd === "fade") { applyFaded(); return; }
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
        const labelNode = el.tagName === "H2" ? el : el.querySelector(".gdd-fact-label, dt");
        const label = labelNode ? labelNode.textContent.trim() : "";
        const id = idFrom(el);
        if (label) sections.push({ id: id, label: label });
        if (!el.getAttribute("id")) el.setAttribute("id", "doc-" + id);
      });
    }
    let pages = [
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
    } catch (err) { /* keep wiki links */ }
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
      const target = section ? pageHref(state.docId) + "?at=" + encodeURIComponent(section) : page;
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
    const clean = normalize(sheet ? readSheet(sheet) : state.draft, state.docId);
    clean.id = state.docId;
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
    const docId = route && route.docId;
    if (!docId) {
      mount.innerHTML = '<section class="page-block wrap"><div class="empty-state"><h2>No page selected</h2><p>Pick a document from the list on the left.</p><a class="btn" href="#/systems">Back to Systems</a></div></section>';
      return;
    }
    state.mount = mount;
    state.mode = "view";
    state.docId = docId;
    let stored = null;
    try { stored = await Codex.store.readDocument(docId); } catch (err) { stored = null; }
    if (!stored && docId !== SEED_DOC_ID) {
      mount.innerHTML =
        '<section class="page-block wrap"><div class="empty-state"><h2>Page not found</h2>' +
        '<p>There is no file for this id in the data folder.</p>' +
        '<a class="btn" href="#/systems">Back to Systems</a></div></section>';
      return;
    }
    state.draft = normalize(stored || defaultDoc(docId), docId);
    document.title = (state.draft.title || "Document") + " — Allure of the Supernal Codex";
    paint(route || { query: {} });
  }

  async function renderHome(mount) {
    const esc = escapeText;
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
    const esc = escapeText;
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
    const form = mount.querySelector("[data-doc-create]");
    const btn = mount.querySelector("[data-create-doc]");
    if (btn) btn.addEventListener("click", function () { finishCreate(form); });
  }

  async function finishCreate(form) {
    if (!form) return;
    const title = (form.querySelector('[name="title"]') && form.querySelector('[name="title"]').value || "").trim();
    if (!title) return Codex.ui.toast("Enter a page title.", "err");
    let id = (form.querySelector('[name="id"]') && form.querySelector('[name="id"]').value || "").trim();
    if (!id) id = Codex.schema.slugify(title) || "page";
    try { Codex.store && safeIdCheck(id); } catch (err) {
      return Codex.ui.toast(err.message || "That page id cannot be saved.", "err");
    }
    let docs = [];
    try { docs = await Codex.store.listDocuments(); } catch (err) { docs = []; }
    if (docs.some(function (row) { return row.id === id; })) {
      return Codex.ui.toast("A page with that id already exists.", "err");
    }
    const kicker = (form.querySelector('[name="kicker"]') && form.querySelector('[name="kicker"]').value || "").trim();
    const lede = (form.querySelector('[name="lede"]') && form.querySelector('[name="lede"]').value || "").trim();
    const doc = blankDoc(id, title);
    doc.kicker = kicker;
    doc.lede = lede;
    try {
      await Codex.store.writeDocument(doc);
      Codex.ui.toast("Created " + title + ".", "ok");
      location.hash = "#/systems/" + encodeURIComponent(id);
    } catch (err) {
      Codex.ui.toast(err.message || "Could not create the page.", "err");
    }
  }

  function safeIdCheck(id) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(String(id || ""))) {
      throw new Error("This id cannot be stored as a file name.");
    }
  }

  Codex.gdd = { render: render, renderHome: renderHome, renderCreate: renderCreate };
})();
