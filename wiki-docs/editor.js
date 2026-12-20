/* Universal design-document editor. Each wiki supplies load, save, and links. */
(function () {
  function uid(prefix) {
    return (prefix ? prefix + "-" : "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
  }

  function create(options) {
    options = options || {};
    const state = { mode: "view", draft: null, saved: null, mount: null, docId: "", section: "" };
    const newId = options.uid || uid;

    function pageHref(docId) {
      if (options.pageHref) return options.pageHref(docId || state.docId);
      return "#/" + encodeURIComponent(docId || state.docId || "");
    }

    function isPageLink(href, docId) {
      const base = pageHref(docId);
      return href === base || href.indexOf(base + "?") === 0;
    }

    function blankDoc(id, title) {
      return {
        id: id,
        section: state.section || "",
        kicker: "",
        title: title || "Untitled",
        lede: "",
        blocks: [
          { id: newId("b"), type: "title", text: "Section title" },
          { id: newId("b"), type: "paragraph", text: "Start writing here." }
        ]
      };
    }

    function normalize(doc, docId) {
      const src = doc || blankDoc(docId, "Untitled");
      const id = String((doc && doc.id) || docId || src.id || "");
      return {
        id: id,
        section: String(src.section || state.section || ""),
        kicker: String(src.kicker || ""),
        title: String(src.title || "Untitled"),
        lede: String(src.lede || ""),
        blocks: flattenBlocks(src.blocks || [])
      };
    }

    function flattenBlocks(blocks) {
      const out = [];
      (blocks || []).forEach(function (row) {
        if (row.type === "facts") {
          (row.items || []).forEach(function (item) {
            out.push({
              id: String((item && item.id) || newId("b")),
              type: "fact",
              label: String((item && item.label) || ""),
              text: String((item && item.text) || "")
            });
          });
          return;
        }
        const type = row.type === "title" || row.type === "list" || row.type === "fact" || row.type === "table" || row.type === "note"
          ? row.type
          : "paragraph";
        const next = { id: String(row.id || newId("b")), type: type };
        if (type === "list") {
          next.ordered = !!row.ordered;
          next.items = (Array.isArray(row.items) ? row.items : String(row.text || "").split("\n")).map(String);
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
        out.push(next);
      });
      return out;
    }

    function applyInlineStyles(escaped) {
      return escaped
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/~~([^~]+)~~/g, '<span class="gdd-fade">$1</span>');
    }

    function formatInline(text) {
      const source = String(text || "");
      const re = /\[([^\]\n]+)\]\((@[-A-Za-z0-9]+|#\/[A-Za-z0-9_/?=&.%-]+|https?:\/\/[^\s)]+)\)/g;
      let html = "";
      let last = 0;
      let match = re.exec(source);
      while (match) {
        html += applyInlineStyles(escapeHtml(source.slice(last, match.index)));
        const label = applyInlineStyles(escapeHtml(match[1]));
        const target = match[2];
        if (target.charAt(0) === "@") {
          html += '<a class="text-link" href="' + escapeHtml(pageHref(state.docId) + "?at=" + encodeURIComponent(target.slice(1))) + '">' + label + "</a>";
        } else if (/^https?:\/\//.test(target)) {
          html += '<a class="text-link" href="' + escapeHtml(target) + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
        } else {
          html += '<a class="text-link" href="' + escapeHtml(target) + '">' + label + "</a>";
        }
        last = match.index + match[0].length;
        match = re.exec(source);
      }
      html += applyInlineStyles(escapeHtml(source.slice(last)));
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
      if (!editing && !String(row.label || "").trim() && !String(row.text || "").trim()) return "";
      const shell = editing ? ' contenteditable="false"' : "";
      const field = editing ? ' contenteditable="true"' : "";
      return '<div class="gdd-fact" id="doc-' + escapeHtml(row.id) + '"' + shell + ">" +
        '<div class="gdd-fact-label"' + field + ">" + formatInline(row.label || "") + "</div>" +
        '<div class="gdd-fact-text"' + field + ">" + formatInline(row.text || "") + "</div></div>";
    }

    function tableHtml(row, editing) {
      const rows = row.rows || [];
      if (!rows.length) return "";
      const field = editing ? ' contenteditable="true"' : "";
      let body = "";
      rows.forEach(function (line, lineIndex) {
        const tag = lineIndex === 0 ? "th" : "td";
        const cells = line.map(function (cell) {
          return "<" + tag + field + ">" + formatInline(cell) + "</" + tag + ">";
        }).join("");
        body += lineIndex === 0 ? "<thead><tr>" + cells + "</tr></thead><tbody>" : "<tr>" + cells + "</tr>";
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
      return '<div class="gdd-table-wrap" id="doc-' + escapeHtml(row.id) + '"' + (editing ? ' contenteditable="false"' : "") + ">" +
        tools + '<table class="gdd-table">' + body + "</table></div>";
    }

    function viewHtml(doc, editing) {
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
          if (cards.length) html += '<div class="gdd-facts"' + (editing ? ' contenteditable="false"' : "") + ">" + cards.join("") + "</div>";
          continue;
        }
        if (row.type === "table") html += tableHtml(row, editing);
        else if (row.type === "title") {
          if (String(row.text || "").trim() || editing) html += '<h2 id="doc-' + escapeHtml(row.id) + '">' + formatInline(row.text) + "</h2>";
        } else if (row.type === "list") html += listHtml(row, row.ordered ? "ol" : "ul");
        else if (row.type === "note") {
          if (String(row.text || "").trim() || editing) {
            html += '<p class="gdd-fade gdd-note" id="doc-' + escapeHtml(row.id) + '">' + formatInline(row.text) + "</p>";
          }
        } else if (String(row.text || "").trim() || editing) {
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
      table: icon('<rect x="4" y="5" width="16" height="14" rx="1.5" stroke="currentColor" stroke-width="1.8"/><path d="M4 10h16M4 15h16M10 5v14M15 5v14" stroke="currentColor" stroke-width="1.4"/>'),
      note: icon('<path d="M6.5 19L12 5l5.5 14M8.8 14h6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>'),
      fade: icon('<path d="M6.5 19L12 5l5.5 14M8.8 14h6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>'),
      save: icon('<path d="M6 5h10l3 3v11H6V5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 5v5h7V5M8 19v-5h8v5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
      cancel: icon('<path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
      edit: icon('<path d="M4 16.5V20h3.5L18 9.5 14.5 6 4 16.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 7.5l3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')
    };

    function toolButton(cmd, label, extra) {
      return '<button type="button" class="btn' + (extra || "") + '" data-cmd="' + cmd + '">' + (ICONS[cmd] || "") + "<span>" + label + "</span></button>";
    }

    function toast(message, kind) {
      if (options.toast) return options.toast(message, kind);
      var root = document.getElementById("toast-root");
      if (!root) return;
      var el = document.createElement("div");
      el.className = "toast" + (kind ? " toast-" + kind : "");
      el.textContent = message;
      root.appendChild(el);
      window.setTimeout(function () {
        el.classList.add("is-out");
        window.setTimeout(function () { el.remove(); }, 280);
      }, 3200);
    }

    function modal(html) {
      if (options.modal) return options.modal(html);
      var root = document.getElementById("modal-root");
      if (!root) return { el: document.createElement("div"), close: function () {} };
      root.innerHTML = '<div class="modal-backdrop" data-close-modal></div><div class="modal" role="dialog" aria-modal="true">' + html + "</div>";
      root.classList.add("open");
      var close = function () { root.classList.remove("open"); root.innerHTML = ""; };
      root.querySelector("[data-close-modal]").addEventListener("click", close);
      root.querySelectorAll("[data-dismiss]").forEach(function (btn) { btn.addEventListener("click", close); });
      return { close: close, el: root.querySelector(".modal") };
    }

    function frameClass(editing) {
      return (options.frameClass || "gdd") + (editing ? " is-editing" : "");
    }

    function crumbs(doc, mode) {
      if (options.crumbsHtml) return options.crumbsHtml(doc, mode);
      return "";
    }

    function sheetHtml(doc) {
      return '<p class="kicker-plain" data-role="kicker">' + escapeHtml(doc.kicker || "") + "</p>" +
        '<h1 data-role="title">' + escapeHtml(doc.title || "") + "</h1>" +
        '<p class="lede" data-role="lede">' + formatInline(doc.lede || "") + "</p>" +
        viewHtml(doc, true);
    }

    function paint(route) {
      const mount = state.mount;
      const doc = state.draft;
      if (!mount || !doc) return;
      const writable = !options.canWrite || options.canWrite();
      if (state.mode === "edit") {
        mount.innerHTML =
          '<article class="' + frameClass(true) + '">' +
            crumbs(doc, "edit") +
            '<div class="doc-tools">' +
              toolButton("title", "Title") +
              toolButton("paragraph", "Paragraph") +
              toolButton("bold", "Bold") +
              toolButton("fade", "Faded text") +
              toolButton("note", "Note") +
              toolButton("link", "Link") +
              toolButton("bullets", "Bulleted list") +
              toolButton("numbers", "Numbered list") +
              toolButton("fact", "Highlighted Section") +
              toolButton("table", "Table") +
              toolButton("save", "Save", " primary") +
              toolButton("cancel", "Cancel", " ghost") +
            "</div>" +
            '<p class="hint">Highlight any text in the page, then choose a format. Saving writes the JSON file for this page.</p>' +
            '<div class="doc-sheet" contenteditable="true" spellcheck="true">' + sheetHtml(doc) + "</div>" +
          "</article>";
        ensureBound();
        return;
      }
      mount.innerHTML =
        '<article class="' + frameClass(false) + '">' +
          crumbs(doc, "view") +
          (writable ? '<div class="doc-tools"><button type="button" class="btn" data-edit>' + ICONS.edit + "<span>Edit</span></button></div>" : "") +
          (doc.kicker ? '<p class="kicker-plain">' + escapeHtml(doc.kicker) + "</p>" : "") +
          "<h1>" + escapeHtml(doc.title) + "</h1>" +
          (doc.lede ? '<p class="lede">' + formatInline(doc.lede) + "</p>" : "") +
          viewHtml(doc, false) +
        "</article>";
      const edit = mount.querySelector("[data-edit]");
      if (edit) edit.addEventListener("click", function () {
        state.saved = clone(doc);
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
        } else if (tag === "A") {
          const href = child.getAttribute("href") || "";
          let target = "";
          const at = href.indexOf("?at=");
          if (isPageLink(href, state.docId) && at !== -1) target = "@" + decodeURIComponent(href.slice(at + 4).split("&")[0]);
          else if (href.indexOf("#/") === 0 || /^https?:\/\//.test(href)) target = href;
          const label = inlineToMarkup(child).replace(/[\[\]]/g, "");
          out += target ? "[" + label + "](" + target + ")" : label;
        } else if (tag === "BR") out += "\n";
        else out += inlineToMarkup(child);
      });
      return out;
    }

    function idFrom(el) {
      const id = (el.getAttribute && el.getAttribute("id")) || "";
      if (id.indexOf("doc-") === 0) return id.slice(4);
      return newId("b");
    }

    function readSheet(sheet) {
      const doc = { id: state.docId, section: state.section, kicker: "", title: "", lede: "", blocks: [] };
      function walk(parent) {
        Array.prototype.forEach.call(parent.childNodes, function (node) {
          if (node.nodeType === 3) {
            if (node.textContent.trim()) doc.blocks.push({ id: newId("b"), type: "paragraph", text: node.textContent.trim() });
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
            if (!text) return;
            const type = node.classList.contains("gdd-note") ? "note" : "paragraph";
            doc.blocks.push({ id: node.id ? idFrom(node) : newId("b"), type: type, text: text });
          } else if (tag === "UL" || tag === "OL") {
            const items = Array.prototype.map.call(node.querySelectorAll(":scope > li"), function (li) {
              return inlineToMarkup(li).trim();
            }).filter(Boolean);
            if (items.length) doc.blocks.push({ id: newId("b"), type: "list", ordered: tag === "OL", items: items });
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
            Array.prototype.forEach.call(node.querySelectorAll(":scope > .gdd-fact"), function (card) {
              const labelNode = card.querySelector(".gdd-fact-label");
              const textNode = card.querySelector(".gdd-fact-text");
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

    function placeHtml(html, extraSelector) {
      const sheet = state.mount.querySelector(".doc-sheet");
      if (!sheet) return;
      const sel = window.getSelection();
      const anchor = sel && sel.anchorNode;
      const host = anchor && anchor.nodeType === 1 ? anchor : (anchor && anchor.parentElement);
      const blockNode = host && host.closest ? host.closest("h2, p, ul, ol, .gdd-facts, .gdd-table-wrap" + (extraSelector || "")) : null;
      if (blockNode && sheet.contains(blockNode) && !blockNode.getAttribute("data-role")) {
        blockNode.insertAdjacentHTML("afterend", html);
        return;
      }
      sheet.insertAdjacentHTML("beforeend", html);
    }

    function insertFact() {
      const sheet = state.mount.querySelector(".doc-sheet");
      if (!sheet) return;
      const id = newId("b");
      const card = '<div class="gdd-fact" id="doc-' + id + '" contenteditable="false"><div class="gdd-fact-label" contenteditable="true">Title</div><div class="gdd-fact-text" contenteditable="true">Text</div></div>';
      const sel = window.getSelection();
      const anchor = sel && sel.anchorNode;
      const host = anchor && anchor.nodeType === 1 ? anchor : (anchor && anchor.parentElement);
      const facts = host && host.closest ? host.closest(".gdd-facts") : null;
      if (facts && sheet.contains(facts)) {
        facts.insertAdjacentHTML("beforeend", card);
        return;
      }
      placeHtml('<div class="gdd-facts" contenteditable="false">' + card + "</div>");
    }

    function insertTable() {
      placeHtml(tableHtml({
        id: newId("b"),
        rows: [["Heading", "Heading", "Heading"], ["", "", ""], ["", "", ""]]
      }, true));
    }

    function insertNote() {
      placeHtml('<p class="gdd-fade gdd-note" id="doc-' + newId("b") + '">Faded note</p>');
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
        (table.querySelector("tbody") || table).appendChild(tr);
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
          if (span && span.tagName === "SPAN" && spans.indexOf(span) < 0) spans.push(span);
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
        state.draft = clone(state.saved || blankDoc(state.docId, "Untitled"));
        state.mode = "view";
        paint();
        return;
      }
      if (cmd === "link") { openLink(); return; }
      if (cmd === "fact") { insertFact(); return; }
      if (cmd === "table") { insertTable(); return; }
      if (cmd === "note") { insertNote(); return; }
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
        sheet.querySelectorAll("h2, .gdd-facts > .gdd-fact").forEach(function (el) {
          const labelNode = el.tagName === "H2" ? el : el.querySelector(".gdd-fact-label");
          const label = labelNode ? labelNode.textContent.trim() : "";
          const id = idFrom(el);
          if (label) sections.push({ id: id, label: label });
          if (!el.getAttribute("id")) el.setAttribute("id", "doc-" + id);
        });
      }
      let pages = [];
      try {
        pages = options.listPages ? await options.listPages() : [];
      } catch (err) { pages = []; }
      const box = modal(
        "<h3>Add a link</h3>" +
        '<label>Words that are linked <input data-link-label value="' + escapeHtml(selected) + '"></label>' +
        "<p class=\"hint\">Choose a title on this page, or another page in the wiki.</p>" +
        '<label>Section on this page <select data-link-section><option value="">None</option>' +
          sections.map(function (row) {
            return '<option value="' + escapeHtml(row.id) + '">' + escapeHtml(row.label) + "</option>";
          }).join("") +
        "</select></label>" +
        '<label>Wiki page <select data-link-page><option value="">None</option>' +
          pages.map(function (page) {
            return '<option value="' + escapeHtml(page.href) + '">' + escapeHtml(page.label) + "</option>";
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
          toast("Choose a section or a wiki page.", "err");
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
          anchor.textContent = label;
          if (!range.collapsed) range.deleteContents();
          range.insertNode(anchor);
        }
        box.close();
      });
    }

    async function saveDoc() {
      const sheet = state.mount.querySelector(".doc-sheet");
      const clean = normalize(sheet ? readSheet(sheet) : state.draft, state.docId);
      clean.id = state.docId;
      if (state.section) clean.section = state.section;
      else delete clean.section;
      try {
        if (!options.save) throw new Error("This wiki has no save path.");
        await options.save(clean);
        state.draft = clean;
        state.saved = clone(clean);
        state.mode = "view";
        paint();
        toast("Document saved.", "ok");
        if (options.onSaved) options.onSaved(clean);
      } catch (err) {
        toast(err.message || "Could not save the document.", "err");
      }
    }

    async function render(mount, docId, route) {
      if (!docId) {
        mount.innerHTML = '<article class="gdd"><h1>No page selected</h1><p>Pick a document from the list.</p></article>';
        return;
      }
      state.mount = mount;
      state.mode = "view";
      state.docId = docId;
      let stored = null;
      try { stored = options.load ? await options.load(docId) : null; } catch (err) { stored = null; }
      if (!stored && options.seed) stored = options.seed(docId);
      if (!stored) {
        mount.innerHTML = '<article class="gdd"><h1>Page not found</h1><p>There is no document file for this id.</p></article>';
        return;
      }
      state.draft = normalize(stored, docId);
      state.section = state.draft.section || "";
      if (options.titleSuffix) document.title = (state.draft.title || "Document") + " — " + options.titleSuffix;
      paint(route || { query: {} });
    }

    function renderCreate(mount, sectionId, cancelHref) {
      state.section = sectionId || "";
      mount.innerHTML =
        '<article class="gdd">' +
          (options.crumbsHtml ? options.crumbsHtml({ title: "New page", section: sectionId }, "create") : "") +
          "<h1>New page</h1>" +
          '<p class="lede">Adds a JSON document in this wiki and lists it in the section you are in.</p>' +
          '<form class="doc-fields" data-doc-create>' +
            '<label>Title <input name="title" required autocomplete="off" placeholder="Page title"></label>' +
            '<label>Page id <input name="id" autocomplete="off" placeholder="page-id"><span class="hint">Lowercase letters, numbers, hyphens. Left blank, taken from the title.</span></label>' +
            '<label>Kicker <input name="kicker" autocomplete="off" placeholder="Optional eyebrow"></label>' +
            '<label>Lede <textarea name="lede" rows="2" placeholder="Short intro"></textarea></label>' +
          "</form>" +
          '<div class="edit-row">' +
            '<a class="btn ghost" href="' + escapeHtml(cancelHref || "#/") + '">Cancel</a>' +
            '<button type="button" class="btn primary" data-create-doc>Create page</button>' +
          "</div>" +
        "</article>";
      mount.querySelector("[data-create-doc]").addEventListener("click", function () {
        finishCreate(mount.querySelector("[data-doc-create]"), sectionId);
      });
    }

    async function finishCreate(form, sectionId) {
      const title = (form.querySelector('[name="title"]').value || "").trim();
      if (!title) return toast("Enter a page title.", "err");
      let id = (form.querySelector('[name="id"]').value || "").trim();
      if (!id) id = (options.slugify || slugify)(title) || "page";
      try {
        if (options.safeId) options.safeId(id);
        else if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(id)) throw new Error("That page id cannot be saved.");
      } catch (err) {
        return toast(err.message || "That page id cannot be saved.", "err");
      }
      const doc = blankDoc(id, title);
      doc.section = sectionId || "";
      doc.kicker = (form.querySelector('[name="kicker"]').value || "").trim();
      doc.lede = (form.querySelector('[name="lede"]').value || "").trim();
      try {
        if (options.create) await options.create(doc);
        else if (options.save) await options.save(doc);
        else throw new Error("This wiki cannot create pages.");
        toast("Created " + title + ".", "ok");
        if (options.onCreated) options.onCreated(doc);
        else location.hash = pageHref(id);
      } catch (err) {
        toast(err.message || "Could not create the page.", "err");
      }
    }

    return {
      render: render,
      renderCreate: renderCreate,
      blankDoc: blankDoc,
      normalize: normalize,
      escapeHtml: escapeHtml
    };
  }

  window.WikiDocs = {
    create: create,
    escapeHtml: escapeHtml,
    slugify: slugify,
    uid: uid
  };
})();
