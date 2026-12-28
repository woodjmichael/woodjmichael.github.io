// Adds a top-bar link for every name.md + name.html pair in the main folder,
// oldest first, so the latest one added is furthest right.
function addPageLinks(bar) {
  var REPO = 'https://api.github.com/repos/woodjmichael/woodjmichael.github.io/';
  var API = REPO + 'contents/';
  var KEY = 'page-names';

  // Names that have both files, according to GitHub (pushed files only).
  // Remembered for 10 minutes because GitHub limits how often we may ask.
  function listed() {
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY));
      if (c && Date.now() - c.at < 600000) return Promise.resolve(c.names);
    } catch (e) {}
    return fetch(API)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (files) {
        var have = {};
        files.forEach(function (f) { if (f.type === 'file') have[f.name] = true; });
        var names = Object.keys(have)
          .filter(function (n) { return /\.md$/.test(n) && have[n.slice(0, -3) + '.html']; })
          .map(function (n) { return n.slice(0, -3); });
        try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), names: names })); } catch (e) {}
        return names;
      })
      .catch(function () { return []; });
  }

  // When name.html was first committed. This never changes, so it is remembered.
  // A pair that is not on GitHub yet counts as the newest.
  function added(name) {
    var key = 'page-added:' + name;
    try { var saved = +localStorage.getItem(key); if (saved) return Promise.resolve(saved); } catch (e) {}
    function get(url) {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r; });
    }
    // GitHub lists commits newest first, so the first commit is on the last page.
    return get(REPO + 'commits?per_page=100&path=' + encodeURIComponent(name + '.html'))
      .then(function (r) {
        var last = /<([^>]+)>;\s*rel="last"/.exec(r.headers.get('link') || '');
        return last ? get(last[1]) : r;
      })
      .then(function (r) { return r.json(); })
      .then(function (commits) {
        if (!commits.length) return Infinity;
        var time = Date.parse(commits[commits.length - 1].commit.committer.date);
        try { localStorage.setItem(key, time); } catch (e) {}
        return time;
      })
      .catch(function () { return Infinity; });
  }

  function exists(file) {
    return fetch(file, { method: 'HEAD', cache: 'no-cache' })
      .then(function (r) { return r.ok; }, function () { return false; });
  }

  return listed().then(function (names) {
    // Always try "blog", so it shows in local preview and if GitHub does not answer.
    if (names.indexOf('blog') < 0) names = names.concat('blog');
    names = names.filter(function (n) { return n !== 'index'; });
    // Keep only pairs that this server really has.
    return Promise.all(names.map(function (n) {
      return Promise.all([exists(n + '.md'), exists(n + '.html')])
        .then(function (ok) {
          return ok[0] && ok[1] ? added(n).then(function (time) { return { name: n, time: time }; }) : null;
        });
    }));
  }).then(function (pages) {
    var names = pages.filter(Boolean).sort(function (a, b) {
      return a.time === b.time ? a.name.localeCompare(b.name) : a.time < b.time ? -1 : 1;
    }).map(function (p) { return p.name; });
    if (names.length && bar.children.length) {
      var sep = document.createElement('span');
      sep.className = 'sep';
      sep.setAttribute('aria-hidden', 'true');
      bar.appendChild(sep);
    }
    var here = location.pathname.split('/').pop().replace(/\.html$/, '');
    names.forEach(function (n) {
      var a = document.createElement('a'), label = n.replace(/[-_]+/g, ' ');
      a.href = n + '.html';
      a.textContent = label.charAt(0).toUpperCase() + label.slice(1);
      if (n === here) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
      bar.appendChild(a);
    });
  });
}
