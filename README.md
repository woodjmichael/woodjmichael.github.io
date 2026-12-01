# woodjmichael.github.io

My personal website. Everything on the home page comes from `content.md`:
edit it, commit, push.

## How content.md works

- The block between the `---` lines at the top sets the tagline, the search
  description, and the links at the right-hand end of the top bar (one
  `- [Label](url)` per line, in order).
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

## How it is put together

`index.html` holds the styling and a script that loads `content.md` in the
browser and renders it with `vendor/marked`. `.nojekyll` tells GitHub Pages
to serve `content.md` as it is.

## Preview

Run `python3 -m http.server` in this folder and open http://localhost:8000.
Opening `index.html` directly as a file will not load the content.
