/**
 * Blog feed for eslamshamy.com — turns the Google Docs in one Drive folder into blog posts.
 *
 * Setup (once, about 5 minutes) — the full steps are in tools/CONTENT-GUIDE.md:
 *   1. Make a Drive folder for the blog. Copy its ID from the address bar (the part after /folders/).
 *   2. Go to script.google.com → New project → paste this whole file → fill in FOLDER_ID below.
 *   3. Deploy → New deployment → type "Web app" → Execute as: Me, Who has access: Anyone → Deploy.
 *      Copy the web app URL into tools/site.config.json as "blogFeed".
 *   4. (Automatic publishing) paste your host's build-hook URL into BUILD_HOOK, then run setup() once from the editor.
 *      From then on, a published doc you finish editing goes live within about 15 minutes.
 *
 * Writing a post: see tools/google-docs/TEMPLATE.md. In short:
 *   - Optional lines at the very top:  Tag: Research   Date: 2026-11-20   Slug: my-post   Status: published
 *   - The doc's "Title" style is the title, its "Subtitle" style is the summary (TL;DR).
 *   - Headings, paragraphs, bullet lists, bold, italic, links and images all carry over.
 *     Image captions come from the image's alt text (right-click → Alt text).
 *   - A quote: start the paragraph with ">" or indent it.
 *   - Arabic: add a second tab named "Arabic" (or "العربية") written the same way.
 *   - A doc goes on the site ONLY when it has the line  Status: published.  Without it (or with Status: draft) it stays in your Drive,
 *     so a half-written doc can never go live by accident. Docs whose name starts with "_" are ignored too.
 */
const FOLDER_ID = 'PASTE_YOUR_FOLDER_ID_HERE';
const BUILD_HOOK = '';     // a Cloudflare Pages deploy hook or a Netlify build hook URL — leave empty to publish by hand
const TOKEN = '';          // optional: if set, add  ?key=<TOKEN>  to the feed URL in site.config.json

function doGet(e) {
  if (TOKEN && (!e || !e.parameter || e.parameter.key !== TOKEN)) return json_({ error: 'forbidden' });
  const r = readPosts_(true);
  return json_({ generated: new Date().toISOString(), posts: r.posts, skipped: r.skipped });   // skipped: docs left out, and why (the build prints them)
}

/* ---------- publishing automatically: called every 15 minutes by the trigger setup() makes */
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkForChanges').timeBased().everyMinutes(15).create();
  checkForChanges();
}
function checkForChanges() {
  if (!BUILD_HOOK) return;
  const props = PropertiesService.getScriptProperties();
  const sig = signature_(), seen = props.getProperty('seen'), built = props.getProperty('built');
  props.setProperty('seen', sig);
  /* rebuild only once a change has settled (unchanged since the last check), so typing doesn't trigger a build every 15 minutes */
  if (sig !== built && sig === seen) {
    UrlFetchApp.fetch(BUILD_HOOK, { method: 'post', muteHttpExceptions: true });
    props.setProperty('built', sig);
  }
}
function publishNow() { if (BUILD_HOOK) { UrlFetchApp.fetch(BUILD_HOOK, { method: 'post', muteHttpExceptions: true }); PropertiesService.getScriptProperties().setProperty('built', signature_()); } }

function signature_() {
  return docs_().map(f => f.getId() + ':' + f.getLastUpdated().getTime() + ':' + f.getName()).sort().join('|');
}
function docs_() {
  const out = [], it = DriveApp.getFolderById(FOLDER_ID).getFilesByType(MimeType.GOOGLE_DOCS);
  while (it.hasNext()) { const f = it.next(); if (!/^_/.test(f.getName())) out.push(f); }
  return out;
}

/* ---------- reading the docs */
function readPosts_(withImages) {
  const posts = [], skipped = [];
  docs_().forEach(file => {
    try {
      const doc = DocumentApp.openById(file.getId());
      const tabs = doc.getTabs ? flatTabs_(doc.getTabs()) : null;
      let enBody, arBody = null;
      if (tabs && tabs.length) {
        const ar = tabs.find(t => /arab|عرب|^ar$/i.test(t.getTitle()));
        const en = tabs.find(t => t !== ar) || tabs[0];
        enBody = en.asDocumentTab().getBody(); if (ar && ar !== en) arBody = ar.asDocumentTab().getBody();
      } else enBody = doc.getBody();
      const images = {}, en = readBody_(enBody, images, withImages), ar = arBody ? readBody_(arBody, images, withImages) : null;
      const meta = Object.assign({}, ar ? ar.meta : {}, en.meta);
      const status = (meta.status || '').trim();
      if (!/^(published|publish|live|public|منشور)(\s|$)/i.test(status)) { skipped.push({ name: file.getName(), reason: status ? 'Status is "' + status + '"' : 'no "Status: published" line' }); return; }
      const title = en.title || file.getName();
      posts.push({
        id: file.getId(),
        slug: meta.slug || '',
        date: meta.date || Utilities.formatDate(file.getDateCreated(), 'UTC', 'yyyy-MM-dd'),
        updated: file.getLastUpdated().toISOString(),
        tag: [meta.tag || 'Notes', (ar && ar.meta.tag) || meta.tag || 'ملاحظات'],
        title: [title, (ar && ar.title) || title],
        tldr: [en.tldr || meta.summary || '', (ar && (ar.tldr || ar.meta.summary)) || en.tldr || ''],
        body: en.blocks,
        bodyAr: ar ? ar.blocks : null,
        images: images
      });
    } catch (err) { console.error('Skipped "' + file.getName() + '": ' + err); skipped.push({ name: file.getName(), reason: 'could not be read: ' + err }); }
  });
  return { posts: posts, skipped: skipped };
}
function flatTabs_(tabs) { let out = []; tabs.forEach(t => { out.push(t); if (t.getChildTabs) out = out.concat(flatTabs_(t.getChildTabs())); }); return out; }

const META_KEYS_ = { tag: 'tag', category: 'tag', 'الوسم': 'tag', 'التصنيف': 'tag', date: 'date', 'التاريخ': 'date', slug: 'slug',
  status: 'status', 'الحالة': 'status', summary: 'summary', tldr: 'summary', 'tl;dr': 'summary', 'الملخص': 'summary' };

function readBody_(body, images, withImages) {
  const H = DocumentApp.ParagraphHeading, T = DocumentApp.ElementType;
  const res = { meta: {}, title: '', tldr: '', blocks: [] };
  let started = false, list = null;
  const endList = () => { if (list) { res.blocks.push(['ul', list]); list = null; } };
  for (let i = 0; i < body.getNumChildren(); i++) {
    const el = body.getChild(i), type = el.getType();
    if (type === T.TABLE) { endList(); readMetaTable_(el, res.meta); continue; }
    if (type !== T.PARAGRAPH && type !== T.LIST_ITEM) continue;
    const text = el.getText().trim();
    /* metadata lines ("Tag: Research") are read until the first real content */
    if (!started) {
      const m = text.match(/^([^:：]{2,14})\s*[:：]\s*(.+)$/);
      if (m && META_KEYS_[m[1].trim().toLowerCase()]) { res.meta[META_KEYS_[m[1].trim().toLowerCase()]] = m[2].trim(); continue; }
    }
    const heading = type === T.PARAGRAPH ? el.getHeading() : null;
    /* images in this paragraph */
    for (let k = 0; k < el.getNumChildren(); k++) {
      const ch = el.getChild(k);
      if (ch.getType() === T.INLINE_IMAGE) {
        endList(); started = true;
        const name = 'i' + (Object.keys(images).length + 1), blob = ch.getBlob();
        if (withImages) images[name] = { mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
        res.blocks.push(['img', name, (ch.getAltDescription && ch.getAltDescription()) || (ch.getAltTitle && ch.getAltTitle()) || '']);
      }
    }
    if (!text) continue;
    if (heading === H.TITLE) { res.title = text; started = true; continue; }
    if (heading === H.SUBTITLE) { res.tldr = text; started = true; continue; }
    started = true;
    if (type === T.LIST_ITEM) { (list = list || []).push(runs_(el)); continue; }
    endList();
    if (heading === H.HEADING1 || heading === H.HEADING2 || heading === H.HEADING3 || heading === H.HEADING4) { res.blocks.push(['h', text]); continue; }
    if (/^>\s*/.test(text) || (el.getIndentStart && el.getIndentStart() > 0)) { res.blocks.push(['q', runs_(el, true)]); continue; }
    res.blocks.push(['p', runs_(el)]);
  }
  endList();
  return res;
}
function readMetaTable_(table, meta) {
  for (let r = 0; r < table.getNumRows(); r++) {
    const row = table.getRow(r); if (row.getNumCells() < 2) continue;
    const k = META_KEYS_[row.getCell(0).getText().trim().replace(/[:：]$/, '').toLowerCase()];
    if (k) meta[k] = row.getCell(1).getText().trim();
  }
}
/* the text of a paragraph as runs: [text, bold, italic, link] — the website turns these into safe HTML */
function runs_(par, quote) {
  const t = par.editAsText(), s = t.getText(); if (!s) return [];
  const idx = t.getTextAttributeIndices(), out = [];
  for (let n = 0; n < idx.length; n++) {
    const a = idx[n], b = n + 1 < idx.length ? idx[n + 1] : s.length; let piece = s.substring(a, b);
    if (quote && n === 0) piece = piece.replace(/^>\s*/, '');
    if (!piece) continue;
    out.push([piece, !!t.isBold(a), !!t.isItalic(a), t.getLinkUrl(a) || '']);
  }
  return out;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
