(() => {
  // Replace the placeholder ending in TODO with the site's GA4 measurement ID.
  const measurementId = 'G-1111111111111111TODO';
  const analyticsConfigured = /^G-[A-Z0-9]+$/.test(measurementId) && !measurementId.endsWith('TODO');
  const storageKey = 'alice-lombardo-statistics-v1';
  const choiceLifetimeSeconds = 180 * 24 * 60 * 60;
  const cookiePrefix = 'alice_lombardo';
  const optOutKey = `ga-disable-${measurementId}`;
  const preferences = document.querySelector('.privacy-preferences');

  const banner = document.createElement('section');
  banner.className = 'privacy-banner';
  banner.id = 'privacy-banner';
  banner.hidden = true;
  banner.setAttribute('aria-labelledby', 'privacy-banner-title');
  banner.innerHTML = `
    <h2 id="privacy-banner-title">Statistiche del sito</h2>
    <p>Con il tuo consenso, Google Analytics può usare cookie per misurare le visite. Puoi navigare anche se rifiuti. <a href="privacy.html#statistiche">Informativa privacy</a></p>
    <div class="privacy-actions">
      <button type="button" class="privacy-choice" data-choice="denied">Rifiuta</button>
      <button type="button" class="privacy-choice" data-choice="granted">Accetta statistiche</button>
    </div>`;
  document.body.append(banner);

  const firstChoice = banner.querySelector('button');
  let analyticsStarted = false;
  let openedFromFooter = false;

  function readChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(storageKey));
      if (record?.measurementId === measurementId && record.expires > Date.now() &&
          ['granted', 'denied'].includes(record.choice)) {
        return record.choice;
      }
    } catch {
      // If storage is unavailable or invalid, ask again without loading Analytics.
    }
    return null;
  }

  function storeChoice(choice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        choice,
        measurementId,
        expires: Date.now() + choiceLifetimeSeconds * 1000,
      }));
    } catch {
      // The visitor's choice still applies on the current page.
    }
  }

  function startAnalytics() {
    if (!analyticsConfigured || analyticsStarted) return;
    analyticsStarted = true;
    window[optOutKey] = false;
    window.dataLayer ??= [];
    function gtag() {
      window.dataLayer.push(arguments);
    }

    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_prefix: cookiePrefix,
      cookie_expires: choiceLifetimeSeconds,
      cookie_update: false,
      page_location: location.origin + location.pathname,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.append(script);
  }

  function stopAnalytics() {
    if (!analyticsConfigured) return;
    window[optOutKey] = true;
    const cookieNames = [`${cookiePrefix}_ga`, `${cookiePrefix}_ga_${measurementId.slice(2)}`];
    for (const name of cookieNames) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
    }
    if (analyticsStarted) location.reload();
  }

  function showBanner(show) {
    banner.hidden = !show;
    preferences.setAttribute('aria-expanded', String(show));
  }

  function applyStoredChoice() {
    const choice = readChoice();
    showBanner(choice === null);
    if (choice === 'granted') startAnalytics();
    else stopAnalytics();
  }

  preferences.hidden = false;
  preferences.addEventListener('click', () => {
    openedFromFooter = true;
    showBanner(true);
    firstChoice.focus();
  });

  banner.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    const { choice } = button.dataset;
    storeChoice(choice);
    showBanner(false);
    (openedFromFooter ? preferences : document.querySelector('main')).focus({ preventScroll: true });
    openedFromFooter = false;
    if (choice === 'granted') startAnalytics();
    else stopAnalytics();
  });

  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) applyStoredChoice();
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) applyStoredChoice();
  });

  applyStoredChoice();
})();
