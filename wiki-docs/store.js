/* Saves design documents for any game wiki. The local wiki-docs server must be running. */
(function () {
  function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function safeId(id) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(String(id || ""))) {
      throw new Error("This id cannot be stored as a file name.");
    }
    return String(id);
  }

  function create(options) {
    var wiki = options.wiki;
    var state = { writable: false, ready: false, outline: null, docs: {} };

    function files() {
      return window.WikiDocsFiles || {};
    }

    function bundled(path) {
      var data = files()[path];
      return data === undefined ? null : clone(data);
    }

    async function readJson(path) {
      if (location.protocol !== "file:") {
        try {
          var res = await fetch(path + "?t=" + Date.now(), { cache: "no-store" });
          if (res.ok) return await res.json();
        } catch (err) { /* fall through to the snapshot */ }
      }
      return bundled(path);
    }

    async function commit(payload) {
      if (!state.writable) {
        throw new Error("This copy is read-only. From the Pine Fig folder, run python wiki-docs/server.py and open the wiki from that address.");
      }
      var res = await fetch("/__wikidocs/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wiki: wiki, files: payload.files || [] })
      });
      var body = {};
      try { body = await res.json(); } catch (err) { body = {}; }
      if (!res.ok || !body.ok) throw new Error(body.error || "Could not write the data folder.");
      (payload.files || []).forEach(function (file) {
        if (files() && file.path) files()[file.path] = clone(file.json);
      });
      return body;
    }

    async function open() {
      if (state.ready) return state;
      state.writable = false;
      if (location.protocol !== "file:") {
        try {
          var res = await fetch("/__wikidocs/status", { cache: "no-store" });
          var body = await res.json();
          state.writable = !!(res.ok && body.ok);
        } catch (err) {
          state.writable = false;
        }
      }
      state.outline = await readJson("data/outline.json");
      state.ready = true;
      return state;
    }

    async function readOutline() {
      await open();
      if (!state.outline) state.outline = await readJson("data/outline.json");
      return clone(state.outline || { sections: [] });
    }

    async function readDocument(id) {
      safeId(id);
      await open();
      if (!state.docs[id]) {
        var data = await readJson("data/documents/" + id + ".json");
        if (data) state.docs[id] = data;
      }
      return state.docs[id] ? clone(state.docs[id]) : null;
    }

    async function writeDocument(doc) {
      safeId(doc.id);
      await commit({ files: [{ path: "data/documents/" + doc.id + ".json", json: doc }] });
      state.docs[doc.id] = clone(doc);
      return clone(doc);
    }

    async function writeOutline(outline) {
      await commit({ files: [{ path: "data/outline.json", json: outline }] });
      state.outline = clone(outline);
      return clone(outline);
    }

    return {
      open: open,
      canWrite: function () { return state.writable; },
      readOutline: readOutline,
      writeOutline: writeOutline,
      readDocument: readDocument,
      writeDocument: writeDocument,
      safeId: safeId
    };
  }

  window.WikiDocsStore = { create: create };
})();
