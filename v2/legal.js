/* legal pages: language, colour and cursor from the shared shell; the contact address is assembled here, not written in the page */
(() => { const { onLang, apply, arrive } = Shell; const mail = ['info', 'eslamshamy.com'].join('@');
  document.querySelectorAll('[data-mail]').forEach(el => { const a = document.createElement('a'); a.href = 'mailto:' + mail; a.textContent = mail; el.replaceWith(a); });
  apply(); arrive(); })();
