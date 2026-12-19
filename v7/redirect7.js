/* v7: about.html forwards to the About view on the home page, in the page's language, keeping nothing else */
(function () { var ar = !!document.querySelector('meta[name=page-lang]'); location.replace((ar ? 'ar/' : '') + 'index.html#about'); })();
