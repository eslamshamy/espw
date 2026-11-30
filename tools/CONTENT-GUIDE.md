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
| A project's own page | `v2/case-data.js` | Each text is `[English, Arabic]`. The build makes `projects/<id>/`, `ar/projects/<id>/` and a share picture. |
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
5. **Automatic publishing:** make a build hook for your host: on Cloudflare Pages, project → Settings → Builds → **Deploy hooks**; on Netlify, Site configuration → Build & deploy → **Build hooks** (name it “Google Docs”).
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

## Putting it online (Cloudflare Pages)

1. Make a free GitHub account, create an empty **private** repository and push this folder to it (GitHub shows the commands after you create it).
2. Make a free Cloudflare account → **Workers & Pages → Create → Pages → Connect to Git**, pick the repository and set:
   - Framework preset: **None**
   - Build command: `python3 -m pip install -r tools/requirements.txt && npm ci --omit=dev --prefix tools && python3 tools/build.py`
   - Build output directory: `dist`
   - The file `.node-version` in the repository already asks for Node 22. If the build complains about Node, also add the environment variable `NODE_VERSION` = `22`.

   Deploy. You get an address like `your-project.pages.dev`. Look the site over there before you touch your domain. (For a first look without GitHub you can also use **Create → Pages → Upload assets** and drag the `dist` folder in.)
3. Leave the project's **Web Analytics** switch off. The site is built to run without analytics, and its privacy text says so.
4. Your domain, last. **Both `eslamshamy.com` and `www.eslamshamy.com` will work.** `www.eslamshamy.com` is the main address (it is the one written into the site's canonical links, sitemap and social previews, see `domain` in `tools/site.config.json`), and the bare `eslamshamy.com` forwards to it, so search engines see one site.
   - **Easiest: put the domain's DNS on Cloudflare** (free). Add the site in Cloudflare, check that every existing record was imported (above all MX and TXT: they carry your email), then change the nameservers at your registrar. If you are registering the domain now, Cloudflare Registrar does this for you.
   - In the Pages project open **Custom domains → Set up a domain** and add **both** `www.eslamshamy.com` and `eslamshamy.com`. Cloudflare creates the DNS records and the certificates.
   - Then make the bare address forward: in the domain's **Rules → Redirect Rules → Create rule**, “When the hostname equals `eslamshamy.com`”, redirect to the dynamic address `concat("https://www.eslamshamy.com", http.request.uri.path)` with status **301**, keeping the query string. (Cloudflare's wording of these screens changes now and then: look for “Redirect Rules”.)
   - **Without moving DNS:** add a CNAME `www` → `your-project.pages.dev` at your current DNS provider (replacing the record that points to Carrd) and add `www.eslamshamy.com` in the Pages project; then make the bare `eslamshamy.com` forward to `https://www.eslamshamy.com` with your registrar's “URL forwarding” / “redirect” feature. Cloudflare Pages needs the domain's DNS on Cloudflare for a bare domain, so this is the only way to get both working without moving it.
   - **Keep your MX and TXT records** in every case.
   - To make the bare address the main one instead, change `domain` in `tools/site.config.json` to `https://eslamshamy.com` and swap the two addresses above.
5. Every push to `main` now rebuilds and publishes the site. For the Google Docs blog, create a **deploy hook** (project → Settings → Builds → Deploy hooks) and paste its URL into `BUILD_HOOK` in the script.

Cloudflare Pages serves `projects.html` as `/projects` (and redirects the old form). The site already uses those addresses in its canonical links and sitemap.
Security headers and caching come from the `_headers` file, which Cloudflare reads as it is. The test run `node smoke.js --clean-urls` checks the whole site under these address rules.

### Netlify instead
Make a free Netlify account → **Add new site → Import an existing project → GitHub** and pick the repository. It reads `netlify.toml` itself, so nothing needs filling in. Note that Netlify's free plan may show a “Powered by Netlify” badge on new sites.
## Impressum and Datenschutz

Both pages are written by the build from the details in `content/legal.json` and from the settings that change what the site does
(the form service, analytics, the hosting provider), so the text always matches the site. Edit the settings, not the pages. The wording itself is in
`tools/lib/legal.py`. It is a careful starting point written for this site, not legal advice: have it checked.

| Setting | What it is |
|---|---|
| `name`, `street`, `zipCity` | Your full legal name and postal address (required in an Impressum) |
| `phone` | Optional |
| `vatId` | Your Umsatzsteuer-ID, only if you have one |
| `professionalInfo` | Only if a regulated title applies, e.g. the chamber you are registered with if you use “Architekt” in Germany |
| `hosting` | `netlify`, `cloudflare` or `github`: who hosts the site |
| `modelCredit` | Who made the Nokia 3310 3D model, and under which licence |
| `formProvider` | Name, country and privacy-policy link of the form service (only when `formEndpoint` is set) |
| `analyticsText` | A description of the analytics tool (only when `analytics` is set to something other than Plausible) |
| `authority` | Optional: your state's data-protection authority |

The build prints what is still missing. Change the date in `UPDATED` (in `legal.py`) when you change the wording.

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

- Fill in the details in `content/legal.json` (see “Impressum and Datenschutz” below). Until name and address are filled in, both pages
  show [placeholders] and stay out of search engines.
- Add the CV PDFs and the missing project images (`python3 tools/check.py` lists them).
- Check the domain in `tools/site.config.json`.

## Writing posts with Pages CMS (recommended)

Posts are Markdown files in `content/blog/`, pictures in `content/media/`. Pages CMS is an editor on top of the GitHub repository:
every save is a commit, and Cloudflare rebuilds the site by itself.

1. Open https://app.pagescms.org and sign in with GitHub. Install its GitHub app on your account and open the `espw` repository.
2. **Blog posts → Add an entry.** Fill title, date, summary, and set Status:
   `published` (on the site), `draft` (on the site with a DRAFT stamp, hidden from search) or `hidden` (not on the site).
   Add sources under "References" (one per line, Markdown links work). Every post gets a table of contents from its `##` headings, the references list, and the closing signature automatically.
3. The Arabic text goes in "Text (Arabic, Markdown)" as plain Markdown: `## heading`, `**bold**`, `> quote`, `- list`, `1. list`.
4. Pictures: use the image button in the editor; they land in `content/media/` and are converted to small webp files by the build.
5. Save. About a minute later the post is live. Mistakes show up in the Cloudflare build log as `PROBLEM` lines.

Notes: the repository is public, so even `draft` and `hidden` posts can be read on GitHub. For private drafts keep the post text
elsewhere until it is ready. `content/blog/_example.md` shows every supported element and is ignored by the build.
The Google Docs feed still works if `blogFeed` is set, and both sources can be used together.

## The signature font (licence)

The signature under articles ("Eslam" in English, "إسلام" in Arabic) is set in **Nikasha MC** by Aria Fakhari, from arfonts.net, converted to outlines inside `v2/sig.js`. The font is free, but its page says it **must not be edited or reproduced without the designer's approval** (contact@arfonts.net). Ask for that approval before relying on it. The earlier Flatlion font was personal-use only and is no longer used.

## Adding a project page in Pages CMS

Open **Projects → Add an entry**. Each project is one file in `content/projects/`, built from the same parts the hand-written projects use:

- **Top of the page:** title, year, kind, categories (they decide the filters on the projects page), cover photo, summary (the card text), big heading (`*word*` gets the highlight), introduction, facts (Role, Tools…), tags and counting numbers.
- **Page sections** (add, remove, reorder): text section, steps or cards, picture strip, quote, timeline, fold-out details, buttons with links.
- Every text has an English and an Arabic field. If the Arabic is left empty, the page shows the English there.
- The project page is a short, scrolling story: a text section shows its **first sentence**, so write the key sentence first.
- Set **Status** to Published to put it on the site; Hidden keeps it off. It then gets a page in both languages, a card on the projects page (first in the list, newest year first), search, a share picture and a sitemap entry.
- Pictures are uploaded in the editor (they go to `content/media/`); the build converts them to small web pictures.
- The 22 older projects stay as they are in `v2/case-data.js`. They are not editable in Pages CMS; the new ones are.
- The projects shown on the home page for each visitor type (architect / designer / researcher) are still chosen in `v2/main.js`.
