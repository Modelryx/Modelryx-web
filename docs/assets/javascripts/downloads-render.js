// Renders the worker packages listed in downloads.js into #worker-downloads.
// Runs on every page view, including MkDocs Material instant navigation.
(function () {
  "use strict";

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderWorker(worker) {
    var available = (worker.packages || []).some(function (p) { return p.url; });
    var card = el("article", { "class": "dl-card", id: worker.id });
    var header = el("header");
    header.appendChild(el("h3", {}, worker.name));
    header.appendChild(el("span", { "class": "dl-status " + (available ? "available" : "pending") },
      available ? "Version " + worker.version : "Package not yet published"));
    card.appendChild(header);
    if (worker.summary) card.appendChild(el("p", {}, worker.summary));

    var dl = el("dl");
    [["CAD system ID", worker.cadSystem], ["Formats", (worker.formats || []).join(", ")],
     ["Default port", worker.port], ["Runs on", worker.platform], ["Requires", worker.requires]]
      .forEach(function (row) {
        if (!row[1]) return;
        dl.appendChild(el("dt", {}, row[0]));
        dl.appendChild(el("dd", {}, String(row[1])));
      });
    card.appendChild(dl);

    var actions = el("div", { "class": "dl-actions" });
    (worker.packages || []).forEach(function (pkg) {
      var link = el("a", { "class": "md-button md-button--primary" }, pkg.label);
      if (pkg.url) {
        link.href = pkg.url;
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.className = "md-button dl-disabled";
        link.textContent = pkg.label + " (coming soon)";
      }
      actions.appendChild(link);
      if (pkg.url && pkg.sha256) actions.appendChild(el("div", { "class": "dl-hash" }, "SHA-256: " + pkg.sha256));
    });
    if (worker.releaseNotes) {
      actions.appendChild(el("a", { "class": "md-button", href: worker.releaseNotes }, "Release notes"));
    }
    card.appendChild(actions);
    return card;
  }

  function render() {
    var target = document.getElementById("worker-downloads");
    var data = window.MODELRYX_DOWNLOADS;
    if (!target || !data || !Array.isArray(data.workers)) return;
    target.innerHTML = "";
    data.workers.forEach(function (worker) { target.appendChild(renderWorker(worker)); });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(render);
  } else {
    document.addEventListener("DOMContentLoaded", render);
  }
})();
