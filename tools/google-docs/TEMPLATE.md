# Writing a blog post in Google Docs

A Google Doc in your blog folder becomes a post only when it carries the line `Status: published`. A doc looks like this:

```
Tag: Research                         ← optional lines at the very top
Date: 2026-11-20                         (leave out Date to use the day you created the doc)
Status: published                        (REQUIRED to go online; leave it out, or write "draft", to keep the doc private)

Designing with uncertainty            ← Format → Paragraph styles → Title
When we rebuild a lost city with AI,  ← Subtitle style: the summary shown as TL;DR
every image is a guess.                  and in link previews

Where the record runs out             ← Heading 1, 2 or 3
Your paragraphs, with bold, italic and links.

> A quote starts with ">" (or indent the paragraph)

• Bullet lists work
• like this

[an image]                            ← right-click → Alt text: what you write there is the caption
```

## The fields

| Line | What it does | If you leave it out |
|---|---|---|
| `Tag:` | The label on the booklet, e.g. Research, Architecture | “Notes” |
| `Date:` | Publication date, written `YYYY-MM-DD` | The day the doc was created |
| `Status: published` | Puts the doc on the site. Without it the doc stays private | The doc is **not** published |
| `Slug:` | The address: `eslamshamy.com/blog/<slug>/` | Made from the title |
| `Summary:` | The TL;DR, if you'd rather not use the Subtitle style | First Subtitle paragraph |

A table with two columns (field, value) at the top works too.

## Arabic

Add a second **tab** to the doc (the tabs panel on the left → +) and name it **Arabic** or **العربية**.
Write it the same way: Title, Subtitle, then the text. `Tag:` in that tab sets the Arabic tag.
The post then also gets its own Arabic page at `eslamshamy.com/ar/blog/<slug>/`. Without the tab, readers who use the
Arabic site see the English text.

## Good to know

- Doc names starting with `_` are ignored: use them for notes and ideas.
- Images are resized for the web automatically; any size is fine.
- Each post gets a share picture made from its first image (or a plain card if it has none).
- The reading time is counted for you.
- Deleting a doc, or changing its Status away from `published`, removes the post on the next build.
- The build lists every doc it left out and why, so you can see at a glance what is waiting.
