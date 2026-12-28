// Builds every name.html page from name.md: each "# Heading" is a post, and the
// outline on the left is made from the headings.
(function () {
  document.body.insertAdjacentHTML('afterbegin',
    '<nav class="bar" aria-label="Sections"><div class="bar-inner" id="bar"></div></nav>' +
    '<div class="layout"><aside class="side"><div class="side-inner">' +
    '<button type="button" class="side-toggle">&#9776; Outline</button><p class="side-label">Outline</p>' +
    '<nav id="outline" aria-label="Outline"></nav></div></aside>' +
    '<main><article id="post" aria-live="polite"></article></main></div>');
  var bar = document.getElementById('bar'), list = document.getElementById('outline'), article = document.getElementById('post');
  var side = document.querySelector('.side'), posts = [], shown = null, spy = [];
  // name.html reads name.md.
  var source = (location.pathname.split('/').pop().replace(/\.html$/, '') || 'blog') + '.md';
  document.querySelector('.side-toggle').addEventListener('click', function () { side.classList.toggle('open'); });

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

  // ---- Tidy the HTML of one post ----
  function polish(root) {
    // A paragraph holding just one image becomes a figure, with the [ ] text as its caption.
    root.querySelectorAll('p').forEach(function (p) {
      var img = p.querySelector('img');
      if (!img || p.children.length !== 1 || p.textContent.trim()) return;
      var f = el('figure');
      img.loading = 'lazy'; img.decoding = 'async';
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
    src = liftMath(src);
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
      // A first line that is all in italics is the byline / date, also shown in the list.
      var first = p.tokens.filter(function (t) { return t.type !== 'space'; })[0];
      if (first && first.type === 'paragraph' && first.tokens.length === 1 && first.tokens[0].type === 'em') {
        p.byline = first;
        p.tokens.splice(p.tokens.indexOf(first), 1);
      }
      var a = el('a', { href: '#' + p.id, 'class': 'post' }, dropMath(p.title));
      // The outline shows the byline up to its first " · " (usually the date).
      if (p.byline) a.appendChild(el('small', {}, dropMath(marked.Parser.parseInline(p.byline.tokens[0].tokens)).split(' · ')[0]));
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
      var h = document.getElementById('h-' + decodeURIComponent(a.getAttribute('href').slice(1)));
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
      a.addEventListener('click', function (e) { e.preventDefault(); side.classList.remove('open'); h.scrollIntoView(); });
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
    var id = decodeURIComponent(location.hash.slice(1)), i = 0;
    posts.forEach(function (p, n) { if (p.id === id) i = n; });
    var p = posts[i];
    if (p === shown) return;
    shown = p;
    side.classList.remove('open');
    posts.forEach(function (q) { q.link.classList.toggle('on', q === p); q.link.removeAttribute('aria-current'); });
    p.link.setAttribute('aria-current', 'page');

    var html = '<h1>' + p.title + '</h1>';
    if (p.byline) html += '<p class="byline">' + marked.Parser.parseInline(p.byline.tokens) + '</p>';
    html += marked.parser(p.tokens);
    article.innerHTML = dropMath(html);
    polish(article);

    // Newer / older links at the bottom (posts are listed newest first).
    var pager = el('nav', { 'class': 'pager', 'aria-label': 'More posts' });
    if (posts[i - 1]) pager.appendChild(el('a', { href: '#' + posts[i - 1].id, 'class': 'prev' }, '&larr; Newer'));
    if (posts[i + 1]) pager.appendChild(el('a', { href: '#' + posts[i + 1].id, 'class': 'next' }, 'Older &rarr;'));
    if (pager.children.length) article.appendChild(pager);

    var tmp = el('div', {}, p.title);
    document.title = tmp.textContent + ' · Michael Wood';
    outline(p);
    if (id) scrollTo({ top: 0, behavior: 'instant' });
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
