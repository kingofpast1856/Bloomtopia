(() => {
  'use strict';
  const config = window.BLOOMTOPIA_CONFIG || {};
  const isNative = () => {
    try { return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) || location.protocol === 'capacitor:'; }
    catch { return location.protocol === 'capacitor:'; }
  };
  const isPhone = () => {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') return navigator.userAgentData.mobile;
    const ua = navigator.userAgent || '';
    if (/iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini|BlackBerry/i.test(ua)) return true;
    return matchMedia('(pointer: coarse)').matches && Math.min(screen.width || innerWidth, screen.height || innerHeight) <= 520;
  };
  const phone = isPhone();
  const native = isNative();

  // Mobile-only APK link on the main menu. Edit app-config.js to set the URL.
  const download = document.getElementById('mobileDownload');
  if (download) {
    if (phone && !native) {
      download.hidden = false;
      download.textContent = config.mobileAppDownloadLabel || 'Android uygulamasını indir';
      download.addEventListener('click', (event) => {
        const url = String(config.mobileAppDownloadUrl || '').trim();
        if (!/^https:\/\//i.test(url)) {
          event.preventDefault();
          window.alert('İndirme bağlantısı henüz ayarlanmamış. GitHub dosyalarındaki app-config.js içinden mobileAppDownloadUrl değerini düzenle.');
          return;
        }
        event.preventDefault();
        window.location.assign(url);
      });
    } else {
      download.hidden = true;
    }
  }

  // Phones in portrait are held at the rotate prompt until landscape is detected.
  if (!phone || config.forceLandscapeOnPhones === false) return;
  let gate = document.getElementById('orientationGate');
  if (!gate) {
    gate = document.createElement('section');
    gate.id = 'orientationGate';
    gate.className = 'orientation-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'orientationTitle');
    gate.innerHTML = `
      <div class="orientation-card">
        <div class="rotate-illustration" aria-hidden="true"><span class="phone-shape">▯</span><span class="rotate-arrow">↻</span></div>
        <div class="orientation-kicker">BLOOMTOPIA · MOBİL</div>
        <h2 id="orientationTitle">Telefonunu yan çevir 🌱</h2>
        <p>Bahçeyi rahatça görebilmen için Bloomtopia yatay ekranda oynanır.</p>
        <button type="button" id="tryLandscape" class="artbtn" data-color="mint">Yatay moda geçmeyi dene</button>
        <small>Telefonunu yatay konuma getirdiğinde oyun otomatik devam edecek.</small>
      </div>`;
    document.body.appendChild(gate);
  }
  const isLandscape = () => matchMedia('(orientation: landscape)').matches || innerWidth > innerHeight;
  const syncGate = () => {
    const show = !isLandscape();
    gate.hidden = !show;
    document.documentElement.classList.toggle('bloom-phone-portrait', show);
    document.body.classList.toggle('bloom-phone-portrait', show);
  };
  syncGate();
  window.addEventListener('resize', syncGate, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(syncGate, 120), { passive: true });
  screen.orientation?.addEventListener?.('change', syncGate);
  document.getElementById('tryLandscape')?.addEventListener('click', async () => {
    try {
      if (screen.orientation?.lock) await screen.orientation.lock('landscape');
    } catch (error) {
      console.info('Landscape lock unavailable; rotate the phone manually.', error?.name || error);
    }
    setTimeout(syncGate, 160);
  });
})();
