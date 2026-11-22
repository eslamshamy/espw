"""Impressum and Datenschutz, written from tools/site.config.json ("legal") plus the settings that change what the site really does
(hosting provider, contact-form service, analytics), so the text always matches the site.

The two pages in v2/ keep their layout; the build replaces the text inside <article class="lg-body"> on every run.
Fields that are still empty show as [Placeholders] and are listed as problems by the build; the pages stay "noindex" until
name and address are filled in. This is a careful starting point written for this site, not legal advice: have it checked.
"""
import re, html as H
from urllib.parse import urlparse

UPDATED = 'November 2026'          # bump when the wording changes
HOSTS = {                           # who hosts the site (legal.hosting)
    'netlify': ('Netlify, Inc.', 'USA', 'https://www.netlify.com/privacy/'),
    'cloudflare': ('Cloudflare, Inc.', 'USA', 'https://www.cloudflare.com/privacypolicy/'),
    'github': ('GitHub, Inc. (Microsoft)', 'USA', 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'),
}
e = lambda s: H.escape(s or '', quote=True)
ph = lambda v, label: e(v) if v else '[%s]' % label            # a value, or a visible placeholder
MAIL = '<span data-mail>info [at] eslamshamy [punkt] com</span>'   # legal.js turns this into a mailto link; readable without JavaScript too
BFDI = 'https://www.bfdi.bund.de/DE/Service/Anschriften/Laender/Laender-node.html'


def impressum(L):
    name, street, zc = ph(L.get('name'), 'Vorname Nachname'), ph(L.get('street'), 'Straße und Hausnummer'), ph(L.get('zipCity'), 'PLZ Ort')
    s = f'''<h2>Angaben gemäß § 5 DDG</h2>
<p>{name}<br>{street}<br>{zc}<br>Deutschland</p>
<h2>Kontakt</h2>
<p>E-Mail: {MAIL}{('<br>Telefon: ' + e(L['phone'])) if L.get('phone') else ''}<br>Kontaktformular: <a href="index.html#contact">Startseite, Bereich „Contact“</a></p>
'''
    if L.get('vatId'): s += f'<h2>Umsatzsteuer-ID</h2>\n<p>Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: {e(L["vatId"])}</p>\n'
    if L.get('professionalInfo'): s += f'<h2>Berufsrechtliche Angaben</h2>\n<p>{e(L["professionalInfo"])}</p>\n'
    s += f'''<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>{name}, Anschrift wie oben</p>
<h2>Haftung für Inhalte</h2>
<p>Als Diensteanbieter bin ich nach den allgemeinen Gesetzen für eigene Inhalte auf diesen Seiten verantwortlich (§ 7 Abs. 1 DDG). Nach §§ 8 bis 10 DDG bin ich jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben unberührt. Eine Haftung ist erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich; bei Bekanntwerden entsprechender Rechtsverletzungen entferne ich die betroffenen Inhalte umgehend.</p>
<h2>Haftung für Links</h2>
<p>Diese Seiten enthalten Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar; bei Bekanntwerden von Rechtsverletzungen entferne ich solche Links umgehend.</p>
<h2>Urheberrecht und Quellen</h2>
<p>Die von mir erstellten Inhalte und Werke auf diesen Seiten (Texte, Bilder, Entwürfe, Animationen, Code) unterliegen dem deutschen Urheberrecht. Beiträge und Werke Dritter sind als solche gekennzeichnet. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung der jeweiligen Urheber.</p>
<p>Das 3D-Modell des Nokia 3310 im Playground: {ph(L.get('modelCredit'), 'Urheber / Quelle / Lizenz des 3D-Modells')}. Nokia und 3310 sind Marken ihrer Inhaber; diese Website steht in keiner Verbindung zu Nokia oder HMD Global. Schriften: Archivo, JetBrains Mono, Newsreader und Readex Pro (SIL Open Font License 1.1). 3D-Darstellung: three.js (MIT-Lizenz).</p>
<h2>English summary</h2>
<p>Site operator: {name}, {street}, {zc}, Germany. Contact: {MAIL}. This notice is provided under German law (§ 5 DDG). Responsible for the content under § 18 (2) MStV: the same person.</p>
'''
    return s


def datenschutz(L, cfg):
    name, street, zc = ph(L.get('name'), 'Vorname Nachname'), ph(L.get('street'), 'Straße und Hausnummer'), ph(L.get('zipCity'), 'PLZ Ort')
    form, an = cfg.get('formEndpoint') or '', cfg.get('analytics') or None
    fp = L.get('formProvider') or {}
    hk = (L.get('hosting') or '').lower(); hn, hc, hu = HOSTS.get(hk, ('[Hosting-Anbieter]', '[Land]', ''))
    plaus = bool(an) and 'plausible.io' in (an.get('src') or '')
    # ---- short version
    short = 'Diese Website setzt <b>keine Cookies</b>. Schriften und Skripte werden von dieser Website selbst ausgeliefert; es werden keine Dienste wie Google Fonts oder Content-Delivery-Netzwerke eingebunden'
    short += ('; einzige Ausnahme ist das cookiefreie Zählskript für die Reichweitenmessung (siehe unten). ' if an else '. Es kommen <b>keine Analyse- oder Werbedienste</b> zum Einsatz. ')
    if form: short += 'Nur wenn Sie das Kontaktformular absenden, wird Ihre Nachricht über einen externen Dienst weitergeleitet (siehe „Kontaktaufnahme“).'
    s = f'''<h2>Verantwortlicher</h2>
<p>{name}, {street}, {zc}, Deutschland<br>E-Mail: {MAIL}{('<br>Telefon: ' + e(L['phone'])) if L.get('phone') else ''}</p>
<h2>Kurz gesagt</h2>
<p>{short}</p>
<h2>Hosting und Server-Logfiles</h2>
<p>Diese Website wird bei {e(hn)} ({e(hc)}) gehostet. Beim Aufruf der Seite verarbeitet der Anbieter technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, übertragene Datenmenge, Browser und Betriebssystem), um die Seite auszuliefern, den Betrieb zu sichern und Missbrauch abzuwehren. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren und effizienten Betrieb). Die Daten werden nur so lange gespeichert, wie es dafür erforderlich ist. Ich selbst werte diese Daten nicht aus.</p>
<p>Der Anbieter verarbeitet die Daten in meinem Auftrag; mit ihm besteht eine Vereinbarung zur Auftragsverarbeitung nach Art. 28 DSGVO. Da der Anbieter seinen Sitz in den USA hat, kann dabei eine Übermittlung in die USA stattfinden; sie stützt sich auf den Angemessenheitsbeschluss zum EU-U.S. Data Privacy Framework bzw. auf Standardvertragsklauseln der EU-Kommission.{(' Weitere Informationen: <a href="' + e(hu) + '" rel="noopener">Datenschutzerklärung des Anbieters</a>.') if hu else ''}</p>
<h2>Lokaler Speicher im Browser</h2>
<p>Diese Website setzt keine Cookies. Sie speichert einige Einstellungen im lokalen Speicher Ihres Browsers (localStorage), damit die Seite so aussieht und sich so verhält, wie Sie es gewählt haben: Sprache, Farbschema (Papier oder Blaupause), die gewählte „Welt“ (Architekt, Designer oder Forscher), die Einstellung zu den Tastaturkürzeln, Spielstände im Playground sowie der Zeitpunkt der letzten Nachricht (zum Schutz vor mehrfachem Absenden des Kontaktformulars). Diese Daten verlassen Ihren Browser nicht, werden nicht an mich oder Dritte übertragen und lassen sich jederzeit in den Browsereinstellungen löschen. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG (der Zugriff ist erforderlich, damit der von Ihnen ausdrücklich gewünschte Dienst und Ihre gewählten Einstellungen funktionieren) sowie Art. 6 Abs. 1 lit. f DSGVO.</p>
<h2>Kontaktaufnahme</h2>
'''
    if form:
        s += f'''<p>Wenn Sie das Kontaktformular absenden, werden Ihr Name, Ihre E-Mail-Adresse, der Betreff und Ihre Nachricht über den Dienst {e(fp.get('name') or '[Name des Formular-Dienstes]')} ({e(fp.get('country') or '[Land]')}) an mich weitergeleitet. Der Dienst verarbeitet diese Daten in meinem Auftrag und dabei auch technische Daten wie die IP-Adresse; mit ihm besteht eine Vereinbarung zur Auftragsverarbeitung nach Art. 28 DSGVO, und eine Übermittlung in Drittländer stützt sich auf den Angemessenheitsbeschluss zum EU-U.S. Data Privacy Framework bzw. auf Standardvertragsklauseln der EU-Kommission.{(' Weitere Informationen: <a href="' + e(fp['url']) + '" rel="noopener">Datenschutzerklärung des Dienstes</a>.') if fp.get('url') else ''} Als Schutz vor automatisierten Nachrichten enthält das Formular ein verstecktes Feld, eine Mindestzeit bis zum Absenden und eine Sperre gegen mehrfaches Absenden; Dienste Dritter wie CAPTCHAs werden nicht eingesetzt. Wenn der Versand nicht gelingt, öffnet sich stattdessen Ihr E-Mail-Programm (mailto:).</p>
<p>Ich verarbeite Ihre Angaben, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO) und lösche sie, sobald die Anfrage erledigt ist, es sei denn, gesetzliche Aufbewahrungspflichten stehen entgegen.</p>
'''
    else:
        s += '''<p>Das Kontaktformular öffnet lediglich Ihr E-Mail-Programm (mailto:); über diese Website werden dabei keine Formulardaten übertragen. Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre Angaben (Name, E-Mail-Adresse, Nachricht) zur Beantwortung Ihrer Anfrage (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO) und lösche sie, sobald die Anfrage erledigt ist, es sei denn, gesetzliche Aufbewahrungspflichten stehen entgegen.</p>
'''
    if an:
        if plaus:
            s += '''<h2>Reichweitenmessung</h2>
<p>Zur Reichweitenmessung nutze ich Plausible Analytics der Plausible Insights OÜ (Estland), einen Dienst ohne Cookies. Beim Aufruf einer Seite wird ein Zählskript geladen; es werden keine Cookies gesetzt, keine Daten im Browser gespeichert, Besucher nicht seitenübergreifend wiedererkannt und keine vollständigen IP-Adressen gespeichert. Ausgewertet werden nur zusammengefasste Angaben wie aufgerufene Seiten, Herkunftsseite, Browser, Gerätetyp und grobe Herkunftsregion. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der bedarfsgerechten Gestaltung der Website). Sie können der Messung jederzeit widersprechen (siehe „Ihre Rechte“).</p>
'''
        else:
            s += f'<h2>Reichweitenmessung</h2>\n<p>{e(L.get("analyticsText")) or "[Beschreibung des eingesetzten Analyse-Dienstes]"}</p>\n'
    s += f'''<h2>Externe Links</h2>
<p>Links zu externen Seiten (zum Beispiel LinkedIn) verlassen diese Website; dort gelten die Datenschutzbestimmungen der jeweiligen Betreiber.</p>
<h2>Verschlüsselung</h2>
<p>Diese Seite wird aus Sicherheitsgründen über eine verschlüsselte Verbindung (TLS, „https“) ausgeliefert.</p>
<h2>Ihre Rechte</h2>
<p>Sie haben das Recht auf Auskunft über die Sie betreffenden personenbezogenen Daten (Art. 15 DSGVO), auf Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und auf Widerspruch gegen eine Verarbeitung auf Grundlage berechtigter Interessen (Art. 21). Wenden Sie sich dazu an die oben genannte E-Mail-Adresse. Außerdem haben Sie das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. {('Zuständig ist: ' + e(L['authority']) + '.') if L.get('authority') else 'Eine Liste der Behörden finden Sie unter <a href="' + BFDI + '" rel="noopener">bfdi.bund.de</a>.'}</p>
<h2>Stand</h2>
<p>{UPDATED}</p>
<h2>English summary</h2>
<p>No cookies{', no ad or tracking services' if not an else ', cookie-free visitor counting only'}, and no third-party fonts or scripts. Preferences (language, sheet colour, chosen world, shortcut setting, game scores) stay in your browser. The host processes standard server logs.{' The contact form passes your message to a form service; if that fails it opens your mail app.' if form else ' The contact form just opens your mail app.'} You have the usual GDPR rights, including to complain to a data-protection authority.</p>
'''
    return s


def problems(L, cfg):
    out = []
    miss = [k for k in ('name', 'street', 'zipCity') if not L.get(k)]
    if miss: out.append('Impressum / Datenschutz: legal.%s empty in tools/site.config.json (the pages show [placeholders] and stay noindex)' % ' / legal.'.join(miss))
    if (L.get('hosting') or '').lower() not in HOSTS: out.append('Datenschutz: legal.hosting must be one of %s (it says which company hosts the site)' % ', '.join(HOSTS))
    if not L.get('modelCredit'): out.append('Impressum: legal.modelCredit empty (who made the Nokia 3310 3D model, and under which licence)')
    if cfg.get('formEndpoint') and not (L.get('formProvider') or {}).get('name'): out.append('Datenschutz: the form service is on, so legal.formProvider needs name, country and url')
    if cfg.get('analytics') and 'plausible.io' not in (cfg['analytics'].get('src') or '') and not L.get('analyticsText'): out.append('Datenschutz: analytics is on; describe it in legal.analyticsText (or use Plausible)')
    return out


def apply(src, cfg):
    """rewrite the text of v2/impressum.html and v2/datenschutz.html; returns the list of things still missing"""
    L = cfg.get('legal') or {}; complete = all(L.get(k) for k in ('name', 'street', 'zipCity'))
    for fn, body in (('impressum.html', impressum(L)), ('datenschutz.html', datenschutz(L, cfg))):
        p = src + '/' + fn; t = open(p).read()
        note = '' if complete else '<p class="lg-note mono">Not final yet: the details shown in square brackets come from tools/site.config.json. This page stays out of search engines until they are filled in.</p>\n'
        t, n = re.subn(r'<article class="lg-body"[^>]*>.*?</article>', lambda m: '<article class="lg-body" lang="de">' + note + body + '</article>', t, flags=re.S); assert n == 1, fn
        has = '<meta name="robots" content="noindex">' in t
        if complete and has: t = t.replace('<meta name="robots" content="noindex">\n', '').replace('<meta name="robots" content="noindex">', '')
        if not complete and not has: t = t.replace('</title>', '</title>\n<meta name="robots" content="noindex">', 1)
        open(p, 'w').write(t)
    return problems(L, cfg)
