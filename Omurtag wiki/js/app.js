(function () {
  var sections = window.IKA.sections;
  var pages = window.IKA.pages;
  Object.keys(pages).forEach(function (id) { pages[id].id = id; });

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inline(text) {
    var source = String(text || "");
    var re = /\[([^\]\n]+)\]\((#\/[A-Za-z0-9_/-]+)\)/g;
    var html = "";
    var last = 0;
    var match = re.exec(source);
    while (match) {
      html += bold(esc(source.slice(last, match.index)));
      html += '<a class="text-link" href="' + esc(match[2]) + '">' + bold(esc(match[1])) + "</a>";
      last = match.index + match[0].length;
      match = re.exec(source);
    }
    html += bold(esc(source.slice(last)));
    return html;
  }

  function bold(escaped) {
    return escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function sectionById(id) {
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === id) return sections[i];
    }
    return sections[0];
  }

  function pageById(id) {
    return pages[id] || null;
  }

  function defaultPage(section) {
    return pageById(section.pages[0]);
  }

  function current() {
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!parts.length) return defaultPage(sections[0]);
    var section = sectionById(parts[0]);
    if (parts.length === 1 || parts[0] !== section.id) {
      if (parts.length === 1 && section.id === parts[0]) return defaultPage(section);
    }
    var page = pageById(parts[1]);
    if (page && page.section === parts[0]) return page;
    if (section.id === parts[0]) return defaultPage(section);
    return defaultPage(sections[0]);
  }

  function href(page) {
    return "#/" + page.section + "/" + page.id;
  }

  function paintNav(page) {
    var links = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-nav") === page.section) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }

  function paintTree(page) {
    var section = sectionById(page.section);
    var html = '<p class="page-tree-label">' + esc(section.label) + "</p><ul class=\"page-tree-list\">";
    section.pages.forEach(function (id, index) {
      var item = pageById(id);
      var cls = index === 0 ? "is-root" : "is-child";
      var currentAttr = item.id === page.id ? ' aria-current="page"' : "";
      html += '<li class="' + cls + '"><a href="' + href(item) + '"' + currentAttr + ">" + esc(item.title) + "</a></li>";
    });
    html += "</ul>";
    document.querySelector("[data-page-tree]").innerHTML = html;
  }

  function blockHtml(block) {
    if (block.type === "title") return "<h2>" + inline(block.text) + "</h2>";
    if (block.type === "note") return '<p class="gdd-fade">' + inline(block.text) + "</p>";
    if (block.type === "list") {
      var tag = block.ordered ? "ol" : "ul";
      return "<" + tag + ">" + (block.items || []).map(function (item) {
        return "<li>" + inline(item) + "</li>";
      }).join("") + "</" + tag + ">";
    }
    if (block.type === "facts") {
      return '<div class="gdd-facts">' + (block.items || []).map(function (fact) {
        return '<article class="gdd-fact"><p class="gdd-fact-label">' + esc(fact.label) + '</p><p class="gdd-fact-text">' + esc(fact.text) + "</p></article>";
      }).join("") + "</div>";
    }
    if (block.type === "table") {
      var rows = block.rows || [];
      var body = rows.map(function (row, index) {
        var tag = index === 0 ? "th" : "td";
        var cells = row.map(function (cell) {
          return "<" + tag + ">" + inline(cell) + "</" + tag + ">";
        }).join("");
        return index === 0 ? "<thead><tr>" + cells + "</tr></thead><tbody>" : "<tr>" + cells + "</tr>";
      }).join("");
      return '<div class="gdd-table-wrap"><table class="gdd-table">' + body + "</tbody></table></div>";
    }
    return "<p>" + inline(block.text) + "</p>";
  }

  function paint() {
    var page = current();
    var section = sectionById(page.section);
    document.title = page.title + " — Omurtag";
    paintNav(page);
    paintTree(page);
    var html = '<article class="gdd">';
    html += '<div class="crumbs"><a href="' + href(defaultPage(section)) + '">' + esc(section.label) + "</a><span>/</span><span>" + esc(page.title) + "</span></div>";
    if (page.kicker) html += '<p class="kicker-plain">' + esc(page.kicker) + "</p>";
    html += "<h1>" + esc(page.title) + "</h1>";
    if (page.lede) html += '<p class="lede">' + inline(page.lede) + "</p>";
    (page.blocks || []).forEach(function (block) { html += blockHtml(block); });
    html += "</article>";
    document.getElementById("view").innerHTML = html;
  }

  function pagePlain(page) {
    var bits = [page.title, page.lede];
    (page.blocks || []).forEach(function (block) {
      if (block.text) bits.push(block.text);
      (block.items || []).forEach(function (item) {
        bits.push(item.text || item);
      });
      (block.rows || []).forEach(function (row) { bits.push(row.join(" ")); });
    });
    return bits.join(" ").toLowerCase();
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
    Object.keys(pages).forEach(function (id) {
      var page = pages[id];
      if (pagePlain(page).indexOf(q) !== -1) hits.push(page);
    });
    hits = hits.slice(0, 8);
    if (!hits.length) {
      box.innerHTML = '<a href="#/world/overview">No matching page</a>';
    } else {
      box.innerHTML = hits.map(function (page) {
        return '<a href="' + href(page) + '"><small>' + esc(sectionById(page.section).label) + "</small>" + esc(page.title) + "</a>";
      }).join("");
    }
    box.classList.add("open");
  }

  document.querySelector("[data-search]").addEventListener("input", function (event) {
    search(event.target.value);
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search")) {
      document.querySelector("[data-results]").classList.remove("open");
    }
  });

  window.addEventListener("hashchange", function () {
    paint();
    window.scrollTo(0, 0);
  });
  paint();
})();
