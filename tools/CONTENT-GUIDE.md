# Updating the site

The source of the site is the folder **`v2/`**. The folder **`dist/`** is built from it and is what goes online.
Once the site is on Netlify (below), you never build by hand: push a change, or finish a Google Doc, and it goes live.
To build and preview locally:

```
python3 tools/build.py
```

It checks your content, rebuilds `dist/`, and tells you what needs fixing. One time only: `cd tools && npm install` and `pip3 install pillow`.

## Where things live

| To change | Edit | Notes |
|---|---|---|
| Blog posts | **Google Docs** | See “The blog” below. |
| Words on the site, English and Arabic | `v2/i18n.js` | Every text has an `en` and an `ar` version. The build warns if one is missing. |
| The list of projects (grid, filters) | `v2/projects-data.js` | `slug`, `cats`, `img`, `caseId`, then `en` and `ar` kind / title / desc. |
| A project's own page | `v2/case-data.js` | Each text is `[English, Arabic]`. The build makes `work/<id>/`, `ar/work/<id>/` and a share picture. |
| Experience, research, about text | `v2/i18n.js` and `v2/scenes.js` | Research items are in `RESEARCH` in `scenes.js`. |
| Photos | `v2/img/` | Export WebP, 1600 px wide. The build makes the 800 px phone copy. |
| CV files | `v2/assets/` | `Eslam-ElShamy-CV.pdf`, plus `-architecture`, `-design`, `-research`. Visitors can also print the home page: it prints as a clean CV. |
| The 3D phone | `v2/assets/nokia3310.obj` | The build packs it into the small `nokia3310.bin` the site loads. |
| Contact form service, analytics, blog feed, domain | `tools/site.config.json` | See below. |

## The blog (Google Docs)

You write each post as a Google Doc in one Drive folder. How to format a post: `tools/google-docs/TEMPLATE.md`.

**One-time setup (about 10 minutes):**

1. In Google Drive, make a folder, e.g. *Website blog*. Open it and copy its ID: the part of the address after `/folders/`.
2. Go to <https://script.google.com> → **New project**. Delete what's there, paste all of `tools/google-docs/BlogFeed.gs`,
   and put your folder ID in `FOLDER_ID`. Save.
3. **Deploy → New deployment →** gear icon → **Web app**. *Execute as:* Me. *Who has access:* Anyone. **Deploy**, allow the
   permissions it asks for (it reads that folder only when asked), and copy the **Web app URL**.
4. Paste that URL into `tools/site.config.json`:  `"blogFeed": "https://script.google.com/macros/s/…/exec"`  and push.
5. **Automatic publishing:** in Netlify → Site configuration → Build & deploy → **Build hooks** → *Add build hook* (name it “Google Docs”).
   Copy its URL into `BUILD_HOOK` in the script, save, then pick **setup** in the function menu at the top and press **Run** once.

From then on the script checks the folder every 15 minutes. When a published doc has changed and you've stopped editing it,
the site rebuilds by itself; the post appears a minute or two later. To publish right away, run **publishNow** in the script.

Notes:
- A doc goes on the site only when it has the line `Status: published`. Anything else (no Status line, or `draft`) is left out, so an unfinished doc can never go live by accident. The build prints which docs were left out and why.
- If you change the script later, use **Deploy → Manage deployments → edit → New version** so the URL stays the same.
- If Google can't be reached during a build, the last posts that worked are used, so the blog never goes empty.
- `v2/posts-data.js` still works for posts written by hand. Its draft placeholders disappear once your first doc is published.

## The contact form

By default the form opens the visitor's mail app. To send messages without a mail app, make a free account with a form service
(Formspree, Web3Forms or similar) and paste its address into `tools/site.config.json`:

```json
"formEndpoint": "https://formspree.io/f/yourid",
"formExtra": {}
```

Some services need an extra field, for example Web3Forms: `"formExtra": {"access_key": "your key"}`.
The form already has a hidden trap field, a minimum writing time and a one-message-per-30-seconds limit.
If the service fails, the form falls back to the mail app.

## Analytics (off by default)

If you want to count visits without cookies, use a privacy-friendly service and fill in:

```json
"analytics": { "src": "https://plausible.io/js/script.js", "attrs": { "data-domain": "eslamshamy.com", "defer": "" } }
```

The build then adds the script to every public page and allows only that service in the security policy.
**Update `datenschutz.html` to mention it.** Leave it `null` to stay fully tracking-free.

## Putting it online (Netlify)

1. Make a free GitHub account, create an empty **private** repository, and push this folder to it
   (GitHub shows the two commands after you create it).
2. Make a free Netlify account → **Add new site → Import an existing project →** GitHub → pick the repository.
   Netlify reads `netlify.toml`: nothing to fill in. Deploy.
3. In Netlify → **Domain management**, add `eslamshamy.com` and follow its DNS steps. HTTPS is automatic.

Every push now rebuilds and publishes the site. The security headers in `_headers` are applied automatically.

## Checking that nothing broke

After a change, build and then run the browser tests. They open the real built site in headless Chrome (needs Chrome installed) and check the pages
load without errors, the universe switch and keys, the arrow keys, language and sheet switches, the contact form's protections, the blog reader,
the playground, the projects filters, and that nothing scrolls sideways on a phone:

```
python3 tools/build.py
cd tools && npm install        # once; installs the test driver
node smoke.js                  # all checks   (node smoke.js --only form  runs just some)
```

Missing project images and the CV file show as warnings (`python3 tools/check.py` lists those content gaps); everything else must pass.

To keep the stylesheet tidy, `python3 tools/prune-css.py` lists rules that can never match anything on the site, and `--write` removes them.

## Before publishing

- Fill in `impressum.html` and `datenschutz.html` and remove their “noindex” line.
- Add the CV PDFs and the missing project images (`python3 tools/check.py` lists them).
- Check the domain in `tools/site.config.json`.
