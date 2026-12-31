# **woodjmichael.github.io**

*My personal website. Everything on the home page comes from `content.md`:*
*edit it, commit, push.*

# How content.md works

- The block between the `---` lines at the top sets the tagline and the
  search description.
- `banner:` there puts a photo across the top, behind your name and tagline.
  `banner_position:` chooses what stays in view when it is cropped (left-right,
  then top-bottom, like `70% 50%`), `banner_crop: 10% 40%` cuts that much off
  the top and bottom of the photo, `banner_alt:` is its hover text. Delete
  the `banner:` line for no photo.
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

# Pages

To make a new page, copy `blog.html` to `name.html` (no edits needed) and write
`name.md`. All such `.html` files are identical; `libraries/page.js` and
`libraries/page.css` do the work.

- Every `# Heading` in the `.md` starts a new post. Put the newest first. A page
  with one `#` title is simply a single post.
- The outline on the left lists the posts, and the open post's `##`, `###` and
  `####` headings. It can be hidden and shown again, and the choice is
  remembered in that browser. Headings are written without numbers.
- A line in italics straight after a post title is the subtitle, with the date
  last: `*Names · Place · **July 2024***`. End a line with `\` to break it.
  Anything in bold there also appears under the title in the outline.
- Math is LaTeX: `$y_f - y_t$` inline, or `$$ ... $$` on its own lines
  (`\tag{1}` numbers it). Write `\$` for a dollar sign. It is drawn by KaTeX,
  kept in `libraries/katex`.
- An image alone in its paragraph becomes a figure, and the text in `[ ]` is
  its caption. For a longer caption with math or endnotes, keep the text in
  `[ ]` short and put `**Figure 1.** The caption` on the line right after the
  image. Post images live in `img/blog/`.
- Endnotes: write `[^name]` in the text, and `[^name]: The note or reference`
  on its own line, usually at the end of the post. They are numbered in the order
  they appear, show in a bubble on hover (tap on a phone), and are listed at the
  end of the post. Names must be different across the whole file, so give each
  post its own prefix (`t1-`, `t2-`, ...).
- A post's address is `name.html#` plus its title in lower case with dashes.
  Add `/` and a heading, the same way, to link straight to a section:
  `[Methods](#my-post/methods)`.

# Top bar

The home page sections come first, then a divider, then the pages: "Blog" first,
the others ordered by when `name.html` was first committed (latest furthest
right). `libraries/pages.js` finds `.md` + `.html`
pairs by asking GitHub, so a new one appears once pushed.

`data.html` and `forecast.html` are hand-made pages named in the `PLAIN` list
in `libraries/pages.js`. Each has a `siteBar()` line after `<body>` for the top bar; add
it again if you regenerate them. `data.html` also loads
`libraries/plotly-dark.js` on that line, which gives it a dark mode that follows
the system setting.

# Encrypted notes

`equanimity.html` and `nota-bene.html` use `notes-viewer/`; see the top of
`notes-viewer/build.mjs`.

Math works as on the other pages: `$y = mx + b$` inline or `$$ ... $$`, drawn
by KaTeX. Write `\$` for a plain dollar sign.

## Passphrases

Are saved in the **Passwords and Keys** Ubuntu app.

# How it is put together

`index.html` holds the styling and a script that loads `content.md` in the
browser and renders it with `libraries/marked`. `.nojekyll` tells GitHub Pages
to serve `content.md` as it is.

# Look

Write `==some words==` to put them in the accent colour (bold is plain bold), and
links have a faint accent underline. This applies to every page except
`data.html` and `forecast.html`.

# Preview

Run `python3 -m http.server` in this folder and open http://localhost:8000.
Opening `index.html` directly as a file will not load the content.
