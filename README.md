# woodjmichael.github.io

My personal website. Everything on the home page comes from `content.md`:
edit it, commit, push.

## How content.md works

- The block between the `---` lines at the top sets the tagline and the
  search description.
- `# Title` is the name at the top of the page. Use it once.
- Text between the title and the first `## Heading` is the intro.
- Every `## Heading` starts a new section and adds it to the top bar.
  Use `### Sub-heading` for headings inside a section.
- Photos: put images on consecutive lines (no blank lines between them) and
  they become a gallery, in the order written. The text in `[ ]` is the
  description for screen readers. If a smaller copy exists in a `thumbs`
  folder next to the photo (same file name) the gallery uses it.
- A paragraph that starts with a bold label ending in a colon, like
  `**Tools:** ...`, is shown smaller and greyed.
- Quotes: start lines with `>`. A final line starting with `—` is the author.
- Tables, *italics*, **bold**, lists, [links](https://example.com) and
  `code` all work as normal markdown.

## The blog

`blog.html` shows the posts written in `blog.md`.

- Every `# Heading` in `blog.md` starts a new post and adds it to the list on
  the left. Put the newest post at the top of the file.
- A line in italics straight after the title, like `*July 2024 · Names*`, is
  the byline. The list on the left shows the part before the first ` · `.
- Inside a post, `##` is a section, `###` a sub-section, `####` below that.
- Math is LaTeX: `$y_f - y_t$` inline, or `$$ ... $$` on its own lines for a
  displayed equation (`\tag{1}` numbers it). Write `\$` for a dollar sign.
- An image alone in its paragraph becomes a figure, and the text in `[ ]` is
  its caption. Post images live in `img/blog/`.
- A post's address is `blog.html#` plus its title in lower case with dashes.

Math is drawn by KaTeX, kept in `vendor/katex`.

## Pages in the top bar

Any `name.md` + `name.html` pair in the main folder gets a top-bar link called
"Name". They are ordered by when `name.html` was first committed, so the
latest one added is furthest right. To add one, copy `blog.html` to
`notes.html` and write `notes.md`; `notes.html` reads `notes.md` by itself.

`pages.js` finds the pairs by asking GitHub which files are in the repository,
so a new pair appears once it is pushed (allow about 10 minutes if the site is
already open). In local preview only the blog, and pairs already on GitHub,
are listed.

## How it is put together

`index.html` holds the styling and a script that loads `content.md` in the
browser and renders it with `vendor/marked`. `.nojekyll` tells GitHub Pages
to serve `content.md` as it is.

## Preview

Run `python3 -m http.server` in this folder and open http://localhost:8000.
Opening `index.html` directly as a file will not load the content.
