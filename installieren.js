// Der gut sichtbare Knopf „Noto herunterladen“: auf der Anmeldeseite und über den Notizen.
// Wo der Browser es kann (Android, Chrome, Edge), installiert ein Tipp sofort. Sonst kommt eine kurze Anleitung fürs jeweilige Gerät.
(() => {
  const ua = navigator.userAgent
  const ios = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)
  const android = /Android/.test(ua)
  const inApp = /Instagram|FBA[NV]|TikTok|musical_ly|BytedanceWebview|Snapchat|; wv\)/i.test(ua)
  const offen = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true
  if (offen()) return

  const t = (de, en) => document.documentElement.lang === 'en' ? en : de
  const lies = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
  const gast = () => !!lies('noto.auth')?.user?.is_anonymous
  const svg = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`
  const LADEN = svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>')
  const TEILEN = svg('<path d="M12 15V3.5M8.5 7 12 3.5 15.5 7M8 10.5H6v10h12v-10h-2"/>')
  const PLUS = svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>')
  const MENUE = svg('<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3"/>')
  const OK = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>')
  const ZU = svg('<path d="m6.5 6.5 11 11m0-11-11 11"/>')

  let angebot = null, fertig = false, wartet = false
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); angebot = e
    if (document.querySelector('dialog.anleitung')) anleitung(); else if (wartet) begruessen() })
  addEventListener('appinstalled', () => { fertig = true; document.querySelectorAll('.holen').forEach(x => x.remove()); document.querySelector('dialog.anleitung')?.close() })

  function schritte() {
    if (inApp) return [[MENUE, t('Öffne das Menü dieser App', 'Open this app’s menu'), t('Meist drei Punkte oben rechts.', 'Usually three dots at the top right.')],
      [OK, t(`Wähle „Im Browser öffnen“`, 'Choose “Open in browser”'), t('Oder kopiere den Link und füge ihn in ' + (ios ? 'Safari' : 'Chrome') + ' ein.', 'Or copy the link and paste it into ' + (ios ? 'Safari' : 'Chrome') + '.')],
      [LADEN, t('Tippe dort wieder auf „Noto herunterladen“', 'Tap “Download Noto” again there')]]
    if (ios) return [[TEILEN, t('Tippe auf „Teilen“', 'Tap “Share”'), t('Nicht zu sehen? Tippe erst auf die drei Punkte neben der Adresse.', 'Can’t see it? Tap the three dots next to the address first.')],
      [PLUS, t('Wähle „Zum Home-Bildschirm“', 'Choose “Add to Home Screen”'), t('Dafür in der Liste etwas nach unten wischen.', 'Scroll down the list a little.')],
      [OK, t('Tippe auf „Hinzufügen“', 'Tap “Add”')]]
    if (android) return [[MENUE, t('Öffne das Menü des Browsers', 'Open the browser menu'), t('Die drei Punkte neben der Adresse.', 'The three dots next to the address.')],
      [LADEN, t('Wähle „App installieren“', 'Choose “Install app”'), t('Manchmal heißt es „Zum Startbildschirm hinzufügen“.', 'Sometimes it says “Add to Home screen”.')],
      [OK, t('Bestätige mit „Installieren“', 'Confirm with “Install”')]]
    if (/Mac/.test(navigator.platform) && /Safari/.test(ua) && !/Chrom|Edg|Firefox/.test(ua)) return [[TEILEN, t('Klicke oben auf „Teilen“', 'Click “Share” at the top')],
      [PLUS, t('Wähle „Zum Dock hinzufügen“', 'Choose “Add to Dock”')], [OK, t('Klicke auf „Hinzufügen“', 'Click “Add”')]]
    if (/Firefox/.test(ua)) return [[LADEN, t('Öffne Noto in Chrome oder Edge', 'Open Noto in Chrome or Edge'), t('Firefox kann Noto nicht immer installieren.', 'Firefox can’t always install Noto.')],
      [OK, t('Klicke dort auf „Noto herunterladen“', 'Click “Download Noto” there')]]
    return [[MENUE, t('Öffne das Menü des Browsers', 'Open the browser menu'), t('Die drei Punkte oben rechts.', 'The three dots at the top right.')],
      [LADEN, t('Wähle „Noto installieren“', 'Choose “Install Noto”'), t('In Chrome unter „Streamen, speichern und teilen“, in Edge unter „Apps“.', 'In Chrome under “Cast, save and share”, in Edge under “Apps”.')]]
  }

  function anleitung() {
    document.querySelector('dialog.anleitung')?.remove()
    const d = document.createElement('dialog'), direkt = !!angebot, link = !direkt && (inApp || (/Firefox/.test(ua) && !android))
    d.className = 'anleitung'; d.tabIndex = -1; d.autofocus = true; d.setAttribute('aria-labelledby', 'anltitel')
    const info = !ios || inApp ? '' : gast()
      ? t('Du bist als Gast hier. Sichere zuerst dein Konto in den Einstellungen, sonst fehlen deine Notizen in der App.', 'You’re here as a guest. Secure your account in settings first, or your notes will be missing in the app.')
      : t('Beim ersten Öffnen meldest du dich einmal neu an.', 'You’ll sign in once more when you first open the app.')
    d.innerHTML = `<header><h2 id="anltitel">${ios || android ? t('Noto auf den Startbildschirm', 'Noto on your home screen') : t('Noto installieren', 'Install Noto')}</h2><button class="ib" data-zu aria-label="${t('Schließen', 'Close')}">${ZU}</button></header>
      ${direkt ? `<p class="kurz"><img src="icon-192.png" alt="" width="64" height="64">${t('Öffne Noto mit einem Tipp, auch ohne Internet.', 'Open Noto with one tap, even offline.')}</p>` : `<ol>${schritte().map(([i, a, b]) => `<li><span>${i}</span><div><b>${a}</b>${b ? `<small>${b}</small>` : ''}</div></li>`).join('')}</ol>`}
      ${info ? `<p class="hinweis">${info}</p>` : ''}
      ${direkt ? `<button class="btn voll gross" data-los>${t('Jetzt installieren', 'Install now')}</button>` : link ? `<button class="btn voll gross" data-link>${t('Link kopieren', 'Copy link')}</button>` : `<button class="btn voll gross" data-zu>${t('Alles klar', 'Got it')}</button>`}`
    d.onclick = async e => {
      if (e.target === d || e.target.closest('[data-zu]')) return d.close()
      if (e.target.closest('[data-los]')) { d.close(); return holen() }
      const k = e.target.closest('[data-link]'); if (!k) return
      const url = new URL('./', location.href).href
      try { await navigator.clipboard.writeText(url); k.textContent = t('Link kopiert', 'Link copied') } catch { k.textContent = url.replace('https://', '') }
    }
    d.onclose = () => d.remove()
    document.body.append(d); d.showModal(); d.focus()
  }

  async function holen() {
    if (!angebot) return anleitung()
    const a = angebot; angebot = null // ein Angebot gilt nur einmal
    try { await a.prompt() } catch { anleitung() }
  }

  function karte(zu) {
    const k = document.createElement('div')
    k.className = 'holen'
    k.innerHTML = `<button class="los"><img src="icon-192.png" alt="" width="40" height="40"><span><b>${t('Noto herunterladen', 'Download Noto')}</b><small>${t('Kostenlos, ohne App Store', 'Free, no app store needed')}</small></span>${LADEN}</button>${zu ? `<button class="ib weg" aria-label="${t('Ausblenden', 'Hide')}">${ZU}</button>` : ''}`
    k.querySelector('.los').onclick = holen
    if (zu) k.querySelector('.weg').onclick = () => { localStorage.setItem('noto.holen', '"weg"'); k.remove() }
    return k
  }

  // Beim ersten Besuch am Handy geht das Fenster einmal von selbst auf. Nicht bei Einladungslinks und nicht, während jemand tippt.
  function begruessen() {
    wartet = false
    if (fertig || angefangen || !/^(#\/?)?$/.test(location.hash) || !document.querySelector('.holen') || document.querySelector('dialog[open]')) return
    try { localStorage.setItem('noto.fenster', '1') } catch { return }
    anleitung()
  }
  let angefangen = false, geplant = !(ios || android) || lies('noto.fenster') || lies('noto.holen') === 'weg'
  for (const x of ['input', 'pointerdown']) addEventListener(x, () => { angefangen = true }, { once: true, capture: true })

  function zeigen() {
    if (fertig || offen()) return
    const tor = document.querySelector('.tor'), form = tor?.querySelector('input[name=email]')?.form
    if (form && !tor.querySelector('.holen')) form.before(karte(false))
    const liste = document.querySelector('#home > #list')
    if (liste && lies('noto.holen') !== 'weg' && !document.querySelector('#home > .holen')) liste.before(karte(true))
    if (!geplant && document.querySelector('.holen')) {
      geplant = true
      // Android meldet das Installationsangebot etwas später. Kurz darauf warten, sonst kommt die Anleitung.
      if (ios || angebot) setTimeout(begruessen, 600); else { wartet = true; setTimeout(() => wartet && begruessen(), 3000) }
    }
  }
  // Der Knopf in den Einstellungen nutzt dieselbe Anleitung.
  document.addEventListener('click', e => { if (e.target.closest?.('[data-a=inst]')) { e.preventDefault(); e.stopImmediatePropagation(); holen() } }, true)
  new MutationObserver(zeigen).observe(document.getElementById('app'), { childList: true, subtree: true })
  zeigen()
})()
