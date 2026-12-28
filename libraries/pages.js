// Adds a top-bar link for every name.md + name.html pair in the main folder.
// "Blog" is always the first of these, right after the divider; the rest follow
// oldest first, so the latest one added is furthest right.
function addPageLinks(bar) {
  var REPO = 'https://api.github.com/repos/woodjmichael/woodjmichael.github.io/';
  var API = REPO + 'contents/';
  var KEY = 'page-names';
  var PLAIN = ['data', 'forecast'];

  // Names that have both files, according to GitHub (pushed files only).
  // Asked on every visit so a new pair shows at once; the last answer is kept
  // in case GitHub does not reply (it limits how often we may ask).
  function listed() {
    return fetch(API)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (files) {
        var have = {};
        files.forEach(function (f) { if (f.type === 'file') have[f.name] = true; });
        var names = Object.keys(have)
          .filter(function (n) { return /\.md$/.test(n) && have[n.slice(0, -3) + '.html']; })
          .map(function (n) { return n.slice(0, -3); });
        try { localStorage.setItem(KEY, JSON.stringify(names)); } catch (e) {}
        return names;
      })
      .catch(function () {
        try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
      });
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
    names = names.filter(function (n) { return n !== 'index' && PLAIN.indexOf(n) < 0; }).concat(PLAIN);
    // Keep only pages that this server really has.
    return Promise.all(names.map(function (n) {
      return Promise.all([PLAIN.indexOf(n) >= 0 || exists(n + '.md'), exists(n + '.html')])
        .then(function (ok) {
          return ok[0] && ok[1] ? added(n).then(function (time) { return { name: n, time: time }; }) : null;
        });
    }));
  }).then(function (pages) {
    var names = pages.filter(Boolean).sort(function (a, b) {
      return a.time === b.time ? a.name.localeCompare(b.name) : a.time < b.time ? -1 : 1;
    }).map(function (p) { return p.name; });
    names.sort(function (a, b) { return (b === 'blog') - (a === 'blog'); });   // Blog first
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

// The whole top bar (home page sections, then pages) for pages other than the
// home page. Without an argument it adds its own bar at the top of the page.
function siteBar(bar) {
  if (!bar) {
    var style = document.createElement('style');
    style.textContent =
      '.site-bar{border-bottom:1px solid rgba(128,128,128,.3);font:.72rem/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.12em;text-transform:uppercase}' +
      '.site-bar div{max-width:80rem;margin:0 auto;padding:0 1.5rem;display:flex;align-items:center;gap:1.3rem;overflow-x:auto;white-space:nowrap}' +
      '.site-bar a{color:inherit;opacity:.65;text-decoration:none;padding:1.15rem 0 1.05rem;border-bottom:1px solid transparent}' +
      '.site-bar a:hover,.site-bar a.on{opacity:1}.site-bar a.on{border-bottom-color:#b87d00}' +
      '.site-bar .sep{width:1px;height:1rem;background:rgba(128,128,128,.4);flex:none}';
    document.head.appendChild(style);
    var nav = document.createElement('nav');
    nav.className = 'site-bar';
    bar = nav.appendChild(document.createElement('div'));
    document.body.insertBefore(nav, document.body.firstChild);
    var pad = getComputedStyle(document.body);   // reach the edges despite the page's own margins
    nav.style.margin = '-' + pad.marginTop + ' -' + pad.marginRight + ' 0 -' + pad.marginLeft;
  }
  return fetch('content.md', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .catch(function () { return ''; })
    .then(function (src) {
      var used = { top: true, story: true };
      src.replace(/```[\s\S]*?```|<!--[\s\S]*?-->/g, '').split(/\r?\n/).forEach(function (line) {
        var m = /^##[ \t]+(.*?)[ \t#]*$/.exec(line);
        if (!m) return;
        var base = m[1].toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
        var id = base, n = 2;
        while (used[id]) id = base + '-' + n++;
        used[id] = true;
        var a = document.createElement('a');
        a.href = 'index.html#' + id;
        a.textContent = m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]|==/g, '');
        bar.appendChild(a);
      });
      return addPageLinks(bar);
    })
    .then(function () {
      var on = bar.querySelector('a.on');   // keep this page's link in view on narrow screens
      if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2;
    });
}

// ==highlighted text== in any markdown file is shown in the accent colour.
if (window.marked) marked.use({ extensions: [{
  name: 'highlight',
  level: 'inline',
  start: function (s) { var i = s.indexOf('=='); return i < 0 ? undefined : i; },
  tokenizer: function (s) {
    var m = /^==(?=[^\s=])([\s\S]*?[^\s=])==(?!=)/.exec(s);
    if (m) return { type: 'highlight', raw: m[0], tokens: this.lexer.inlineTokens(m[1]) };
  },
  renderer: function (t) { return '<mark>' + this.parser.parseInline(t.tokens) + '</mark>'; }
}] });
