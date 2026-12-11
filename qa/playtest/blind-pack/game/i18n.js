// Locale boot for the standalone package. Rules emit stable message keys only.
(() => {
  const params = new URLSearchParams(location.search);
  const requested = params.get('lang');
  const lang = requested === 'en' ? 'en' : 'ko-KR';
  document.documentElement.lang = lang;

  window.GAI18n = fetch(new URL(`i18n/${lang}.json`, document.currentScript.src))
    .then((response) => {
      if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);
      return response.json();
    })
    .then((table) => {
      function t(key, vars = {}) {
        if (!Object.hasOwn(table, key)) {
          console.warn('Missing translation', key);
          return key;
        }
        return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
      }
      t.lang = lang;
      t.table = table;
      for (const element of document.querySelectorAll('[data-i18n]')) {
        element.textContent = t(element.dataset.i18n);
      }
      for (const element of document.querySelectorAll('[data-i18n-label]')) {
        element.setAttribute('aria-label', t(element.dataset.i18nLabel));
      }
      document.title = t('title');
      return t;
    });
})();
