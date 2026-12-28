// Builds every name.html page from name.md: each "# Heading" is a post, and the
// outline on the left is made from the headings.
(function () {
  document.body.insertAdjacentHTML('afterbegin',
    '<nav class="bar" aria-label="Sections"><div class="bar-inner" id="bar"></div></nav>' +
    '<div class="layout"><aside class="side"><div class="side-inner">' +
    '<div class="side-head"><p class="side-label">Outline</p><button type="button" class="side-toggle"></button></div>' +
    '<nav id="outline" aria-label="Outline"></nav></div></aside>' +
    '<main><article id="post" aria-live="polite"></article></main></div>');
  var bar = document.getElementById('bar'), list = document.getElementById('outline'), article = document.getElementById('post');
  var side = document.querySelector('.side'), posts = [], shown = null, spy = [];
  // name.html reads name.md.
  var source = (location.pathname.split('/').pop().replace(/\.html$/, '') || 'blog') + '.md';
  // Show / hide the outline. On a wide screen it is a left bar that stays hidden
  // until shown again (remembered); on a narrow one it folds open above the text.
  var toggle = document.querySelector('.side-toggle'), layout = document.querySelector('.layout');
  var narrow = matchMedia('(max-width: 52rem)');
  try { layout.classList.toggle('no-side', localStorage.getItem('outline') === 'hidden'); } catch (e) {}
  function label() {
    var open = narrow.matches ? side.classList.contains('open') : !layout.classList.contains('no-side');
    var text = open ? 'Hide outline' : 'Show outline';
    toggle.innerHTML = narrow.matches ? '&#9776; Outline' : open ? '&#171;' : '&#9776;';
    toggle.title = text;
    toggle.setAttribute('aria-label', text);
    toggle.setAttribute('aria-expanded', open);
  }
  toggle.addEventListener('click', function () {
    if (narrow.matches) side.classList.toggle('open');
    else {
      var hidden = layout.classList.toggle('no-side');
      try { localStorage.setItem('outline', hidden ? 'hidden' : 'shown'); } catch (e) {}
    }
    label();
    follow();
  });
  narrow.addEventListener('change', label);
  label();

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  function slug(text, used) {
    var s = text.toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    var out = s, n = 2;
    while (used[out]) out = s + '-' + n++;
    used[out] = true;
    return out;
  }

  // ---- Math: $inline$ and $$display$$, rendered with KaTeX ----
  // The math is lifted out before the markdown is read (so * and _ inside it
  // are left alone) and put back afterwards. \$ is a plain dollar sign.
  var math = [];
  function liftMath(src) {
    return src.replace(/(```[\s\S]*?```|`[^`\n]+`)|\\\$|\$\$([\s\S]+?)\$\$|\$(?=\S)((?:\\.|[^$\\\n])*?(?:\\.|[^\s\\$]))\$(?!\d)/g,
      function (all, code, display, inline) {
        if (code || (display == null && inline == null)) return all;
        math.push({ tex: display != null ? display : inline, display: display != null });
        return 'KATEXMATH' + (math.length - 1) + 'X';
      });
  }
  function dropMath(html) {
    return html.replace(/KATEXMATH(\d+)X/g, function (all, i) {
      var m = math[+i];
      try { return katex.renderToString(m.tex, { displayMode: m.display, throwOnError: false }); }
      catch (e) { return m.tex; }
    });
  }

  // ---- Endnotes: [^name] in the text, "[^name]: the note" on its own line ----
  // They are numbered in the order they appear in each post, listed at the end of
  // the post, and shown in a bubble when the mouse is on the number.
  var notes = {}, tip = el('div', { 'class': 'note-tip', role: 'tooltip', id: 'note-tip' }), tipFor = null, tipTimer;
  tip.hidden = true;
  document.body.appendChild(tip);
  marked.use({ extensions: [{
    name: 'note',
    level: 'inline',
    start: function (s) { var i = s.indexOf('[^'); return i < 0 ? undefined : i; },
    tokenizer: function (s) {
      var m = /^\[\^([^\]\s]+)\]/.exec(s);
      if (m && Object.prototype.hasOwnProperty.call(notes, m[1])) return { type: 'note', raw: m[0], name: m[1] };
    },
    renderer: function (t) { return '<a class="note-ref" data-note="' + t.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"></a>'; }
  }] });

  function liftNotes(src) {
    return src.replace(/(```[\s\S]*?```)|^\[\^([^\]\s]+)\]:[ \t]*(.*(?:\n(?: {4}|\t).*)*)\n?/gm,
      function (all, code, name, text) {
        if (code) return all;
        notes[name] = text.replace(/\n\s+/g, ' ');
        return '';
      });
  }

  function endnotes(p) {
    var refs = [].slice.call(article.querySelectorAll('a.note-ref'));
    if (!refs.length) return;
    var order = [], items = [];
    var ol = el('ol', { 'class': 'notes' });
    refs.forEach(function (a) {
      var name = a.getAttribute('data-note'), n = order.indexOf(name) + 1;
      if (!n) {
        n = order.push(name);
        var li = el('li', {}, dropMath(marked.parseInline(notes[name])));
        li.querySelectorAll('a[href^="http"]').forEach(function (l) { l.target = '_blank'; l.rel = 'noopener'; });
        items.push(li.innerHTML);
        var back = el('a', { href: '#' + p.id, 'class': 'back', 'aria-label': 'Back to the text' }, '&#8617;');
        back.addEventListener('click', function (e) { e.preventDefault(); a.scrollIntoView({ block: 'center', behavior: 'instant' }); });
        li.appendChild(document.createTextNode(' '));
        li.appendChild(back);
        ol.appendChild(li);
      }
      a.textContent = n;
      a.href = '#' + p.id;
      a.setAttribute('aria-describedby', 'note-tip');
      var entry = ol.children[n - 1], text = items[n - 1];
      a.addEventListener('mouseenter', function () { openTip(a, text); });
      a.addEventListener('focus', function () { openTip(a, text); });
      a.addEventListener('mouseleave', closeTipSoon);
      a.addEventListener('blur', closeTipSoon);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        // On a touch screen a tap opens the bubble; with a mouse a click goes to the list.
        if (matchMedia('(hover: none)').matches) openTip(a, text);
        else { closeTip(); entry.scrollIntoView({ block: 'center', behavior: 'instant' }); }
      });
    });
    // Put the numbers in brackets; neighbours share one pair: [3, 4, 5]
    refs.forEach(function (a) {
      var prev = a.previousSibling, next = a.nextSibling;
      var joined = prev && prev.nodeType === 3 && prev.data === ', ' && prev.note;
      var more = next && next.nodeType === 1 && next.classList.contains('note-ref');
      if (!joined) a.before('[');
      var after = document.createTextNode(more ? ', ' : ']');
      after.note = more;
      a.after(after);
    });
    var last = article.lastElementChild;
    if (!last || last.tagName !== 'H2') article.appendChild(el('hr'));
    article.appendChild(ol);
  }

  // Keep the bubble beside its number; close it once the number is off screen.
  function placeTip() {
    if (!tipFor) return;
    var r = tipFor.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) return closeTip();
    var x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8));
    var y = r.top - h - 8;
    if (y < 56) y = r.bottom + 8;   // no room above (the top bar): show it below
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }

  function openTip(a, html) {
    clearTimeout(tipTimer);
    tipFor = a;
    tip.innerHTML = html;
    tip.hidden = false;
    placeTip();
  }
  function closeTip() { clearTimeout(tipTimer); tip.hidden = true; tipFor = null; }
  // A short delay, so the mouse can move into the bubble and use its links.
  // On a touch screen there is no hovering: the bubble stays until a tap elsewhere.
  function closeTipSoon() {
    if (matchMedia('(hover: none)').matches) return;
    clearTimeout(tipTimer); tipTimer = setTimeout(closeTip, 250);
  }
  tip.addEventListener('mouseenter', function () { clearTimeout(tipTimer); });
  tip.addEventListener('mouseleave', closeTipSoon);
  addEventListener('scroll', placeTip, { passive: true });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTip(); });
  addEventListener('click', function (e) { if (tipFor && e.target !== tipFor && !tip.contains(e.target)) closeTip(); });

  // ---- Tidy the HTML of one post ----
  function polish(root) {
    // Images followed, on the next line, by "**Figure 1.2.** ..." become a figure with that caption.
    root.querySelectorAll('p').forEach(function (p) {
      var cap = p.querySelector(':scope > strong');
      if (!cap || !/^Figure /.test(cap.textContent) || p.firstElementChild.nodeName !== 'IMG') return;
      var f = el('figure'), c = el('figcaption');
      while (p.firstChild && p.firstChild !== cap) {
        var n = p.firstChild;
        if (n.nodeName === 'IMG') { n.decoding = 'async'; n.title = n.alt; f.appendChild(n); }
        else p.removeChild(n);
      }
      while (p.firstChild) c.appendChild(p.firstChild);
      f.appendChild(c);
      p.replaceWith(f);
    });
    // A paragraph holding just one image becomes a figure, with the [ ] text as its caption.
    root.querySelectorAll('p').forEach(function (p) {
      var img = p.querySelector('img');
      if (!img || p.children.length !== 1 || p.textContent.trim()) return;
      var f = el('figure');
      img.decoding = 'async';
      f.appendChild(img);
      if (img.alt) f.appendChild(el('figcaption', {}, '')).textContent = img.alt;
      p.replaceWith(f);
    });
    // "**Label:** ..." paragraphs are the small grey ones.
    root.querySelectorAll('p').forEach(function (p) {
      var f = p.firstChild;
      if (f && f.nodeName === 'STRONG' && /:$/.test(f.textContent.trim())) p.className = 'small';
    });
    root.querySelectorAll('table').forEach(function (t) {
      var w = el('div', { 'class': 'table-wrap' });
      t.replaceWith(w); w.appendChild(t);
    });
    root.querySelectorAll('a[href^="http"]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
  }

  // ---- Split the .md file into posts: every "# Heading" starts one ----
  function build(src) {
    src = liftNotes(liftMath(src));
    var tokens = marked.lexer(src), used = {}, cur = null;
    tokens.forEach(function (t) {
      if (t.type === 'heading' && t.depth === 1) {
        cur = { title: marked.Parser.parseInline(t.tokens), text: t.text, tokens: [] };
        cur.id = slug(t.text.replace(/KATEXMATH\d+X/g, ''), used);
        posts.push(cur);
      } else if (cur) cur.tokens.push(t);
    });
    posts.forEach(function (p) {
      p.tokens.links = tokens.links;
      // A first line that is all in italics is the byline, shown under the title.
      var first = p.tokens.filter(function (t) { return t.type !== 'space'; })[0];
      if (first && first.type === 'paragraph' && first.tokens.length === 1 && first.tokens[0].type === 'em') {
        p.byline = first;
        p.tokens.splice(p.tokens.indexOf(first), 1);
      }
      var a = el('a', { href: '#' + p.id, 'class': 'post' }, dropMath(p.title));
      // Anything in bold in the subtitle is also shown under the title in the outline.
      if (p.byline) {
        var sub = el('div', {}, dropMath(marked.Parser.parseInline(p.byline.tokens[0].tokens)));
        var bold = [].map.call(sub.querySelectorAll('strong'), function (s) { return s.textContent.trim(); });
        if (bold.length) a.appendChild(el('small')).textContent = bold.join(' · ');
      }
      p.sections = el('div');
      list.appendChild(a); list.appendChild(p.sections);
      p.link = a;
    });
    show();
    addEventListener('hashchange', show);
    addEventListener('scroll', follow, { passive: true });
    article.addEventListener('click', function (e) {   // links to a heading within the post
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var to = decodeURIComponent(a.getAttribute('href').slice(1)).split('/');
      if (to[1] && to[0] !== shown.id) return;   // another post: show() takes it from the address
      var h = document.getElementById('h-' + to[to.length - 1]);
      if (h) { e.preventDefault(); h.scrollIntoView(); }
    });
  }

  // The open post's headings, listed under it in the outline.
  function outline(p) {
    var used = {};
    posts.forEach(function (q) { q.sections.innerHTML = ''; });
    spy = [];
    var heads = [].slice.call(article.querySelectorAll('h2, h3, h4'));
    var top = Math.min.apply(null, heads.map(function (h) { return +h.tagName[1]; }));
    heads.forEach(function (h) {
      h.id = 'h-' + slug(h.textContent, used);
      var copy = h.cloneNode(true);
      copy.querySelectorAll('.katex-mathml').forEach(function (m) { m.remove(); });
      var a = el('a', { href: '#' + h.id });
      a.textContent = copy.textContent;
      a.style.paddingLeft = (1.3 + (+h.tagName[1] - top) * .9) + 'rem';
      a.addEventListener('click', function (e) { e.preventDefault(); side.classList.remove('open'); label(); h.scrollIntoView(); });
      p.sections.appendChild(a);
      spy.push({ heading: h, link: a });
    });
    follow();
  }

  // Highlight the heading being read.
  function follow() {
    var cur = null;
    spy.forEach(function (s) { if (s.heading.getBoundingClientRect().top <= 100) cur = s; });
    spy.forEach(function (s) { s.link.classList.toggle('on', s === cur); });
  }

  function show() {
    if (!posts.length) { article.innerHTML = '<p>No posts yet.</p>'; return; }
    var to = decodeURIComponent(location.hash.slice(1)).split('/'), id = to[0], i = 0;
    posts.forEach(function (p, n) { if (p.id === id) i = n; });
    var p = posts[i];
    if (p === shown) return jump(to[1]);
    shown = p;
    side.classList.remove('open');
    label();
    posts.forEach(function (q) { q.link.classList.toggle('on', q === p); q.link.removeAttribute('aria-current'); });
    p.link.setAttribute('aria-current', 'page');

    var html = '<h1>' + p.title + '</h1>';
    if (p.byline) html += '<p class="byline">' + marked.Parser.parseInline(p.byline.tokens) + '</p>';
    html += marked.parser(p.tokens);
    article.innerHTML = dropMath(html);
    polish(article);
    closeTip();
    endnotes(p);

    // Newer / older links at the bottom (posts are listed newest first).
    var pager = el('nav', { 'class': 'pager', 'aria-label': 'More posts' });
    if (posts[i - 1]) pager.appendChild(el('a', { href: '#' + posts[i - 1].id, 'class': 'prev' }, '&larr; Newer'));
    if (posts[i + 1]) pager.appendChild(el('a', { href: '#' + posts[i + 1].id, 'class': 'next' }, 'Older &rarr;'));
    if (pager.children.length) article.appendChild(pager);

    var tmp = el('div', {}, p.title);
    document.title = tmp.textContent + ' · Michael Wood';
    outline(p);
    if (id) scrollTo({ top: 0, behavior: 'instant' });
    if (to[1]) {
      // Jump again once the figures have loaded, since they push the text down.
      jump(to[1]);
      Promise.all([].map.call(article.querySelectorAll('img'), function (img) {
        return img.complete || new Promise(function (done) { img.onload = img.onerror = done; });
      })).then(function () { if (shown === p) jump(to[1]); });
    }
  }

  function jump(heading) {
    var h = heading && document.getElementById('h-' + heading);
    if (h) h.scrollIntoView({ behavior: 'instant' });
  }

  siteBar(bar);

  fetch(source, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(build)
    .catch(function (e) {
      article.innerHTML = '<p>Sorry, the posts could not be loaded. Here is the <a href="' + source + '">plain text version</a>.</p>';
      console.error(e);
    });
})();
