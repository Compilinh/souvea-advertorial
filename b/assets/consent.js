(function () {
  // v2: neue Abfrage, weil Microsoft Clarity dazugekommen ist.
  // Gespeichert wird 'denied' oder eine Liste wie 'marketing,statistik'.
  var KEY = 'fgh_cookie_consent_v2';

  var PIXEL_ID = '994197009757866';
  var pixelLoaded = false;

  var CLARITY_ID = 'zti12vmpn3';
  var clarityLoaded = false;

  // Wird nur nach Einwilligung in „Marketing“ ausgeführt: lädt das Meta Pixel.
  function loadPixel() {
    if (pixelLoaded) return;
    pixelLoaded = true;

    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');

    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');

    // ViewContent erst, wenn die Hälfte des Artikels gelesen wurde
    var vcSent = false;
    function checkScroll() {
      if (vcSent) return;
      var h = document.documentElement;
      if ((h.scrollTop + window.innerHeight) / h.scrollHeight >= 0.5) {
        vcSent = true;
        fbq('track', 'ViewContent', { content_name: 'Advertorial Machst du mal' });
        window.removeEventListener('scroll', checkScroll);
      }
    }
    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();

    // Klick auf einen Shop-Button
    var ctas = document.querySelectorAll('a[href^="https://angebot.souvea.de"]');
    for (var i = 0; i < ctas.length; i++) {
      ctas[i].addEventListener('click', function (e) {
        fbq('track', 'Lead', { content_name: e.currentTarget.textContent.trim() });
      });
    }
  }

  // Wird nur nach Einwilligung in „Statistik“ ausgeführt: lädt Microsoft Clarity.
  function loadClarity(marketing) {
    if (!clarityLoaded) {
      clarityLoaded = true;
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", CLARITY_ID);
    }
    window.clarity('consentv2', { ad_Storage: marketing ? 'granted' : 'denied', analytics_Storage: 'granted' });
  }

  function has(v, name) { return (v || '').split(',').indexOf(name) !== -1; }

  // Gibt die Angaben aus der Anzeigen-Adresse an alle Shop-Buttons weiter.
  // UTM-Parameter immer, die Klick-Kennung fbclid nur nach Einwilligung in „Marketing“.
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
  function passParams(marketing) {
    if (!window.URL || !window.URLSearchParams) return;
    var from = new URLSearchParams(location.search);
    var names = marketing ? UTM.concat('fbclid') : UTM;
    var links = document.querySelectorAll('a[href^="https://angebot.souvea.de"]');
    for (var i = 0; i < links.length; i++) {
      var url = new URL(links[i].href);
      names.forEach(function (n) { if (from.get(n)) url.searchParams.set(n, from.get(n)); });
      links[i].href = url.toString();
    }
  }

  function apply(v) {
    passParams(has(v, 'marketing'));
    if (has(v, 'marketing')) loadPixel();
    if (has(v, 'statistik')) loadClarity(has(v, 'marketing'));
  }

  // Beim Widerruf: Cookies des jeweiligen Dienstes löschen
  function dropCookies(names) {
    var parts = location.hostname.split('.'), domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push(';domain=.' + parts.slice(i).join('.'));
    names.forEach(function (n) {
      domains.forEach(function (d) { document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d; });
    });
  }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var G = '#326C53';
  // Schmale Leiste am unteren Rand. Die Seite bleibt dahinter sichtbar und bedienbar.
  var css = '#cc-overlay{position:fixed;left:0;right:0;bottom:0;z-index:9998;background:#fff;border-top:1px solid #E2DED5;box-shadow:0 -6px 24px rgba(0,0,0,.12);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}'
    + '#cc-banner{max-width:1100px;margin:0 auto;color:#2b2b2b;font-family:inherit;font-size:13.5px;line-height:1.45}'
    + '#cc-banner a{color:#000;text-decoration:underline}'
    + '#cc-banner .cc-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}'
    + '#cc-banner .cc-bar p{margin:0;flex:1 1 320px;color:#3a3a3a}'
    + '#cc-banner .cc-btns{display:flex;gap:8px;flex:1 1 auto;justify-content:flex-end}'
    + '#cc-banner button{font-family:inherit;font-size:14px;font-weight:600;padding:9px 18px;border-radius:6px;cursor:pointer;line-height:1.2}'
    + '#cc-banner .cc-link{background:none;border:none;padding:4px 8px;font-size:14px;font-weight:600;color:#000;text-decoration:underline;text-underline-offset:3px}'
    + '#cc-banner .cc-main{flex-direction:column;align-items:center;gap:2px;flex:0 0 260px}'
    + '#cc-banner .cc-main .cc-ok{width:100%;font-size:16px;padding:13px 16px}'
    + '#cc-banner .cc-ok{border:none;background:' + G + ';color:#fff}'
    + '#cc-banner .cc-ok:hover{background:#285944}'
    + '#cc-banner .cc-save{border:2px solid ' + G + ';background:#fff;color:' + G + '}'
    + '#cc-banner .cc-panel{max-width:560px;margin:0 auto;max-height:70vh;overflow:auto}'
    + '#cc-banner h2{font-size:15px;font-weight:600;margin:2px 0 6px;color:#000}'
    + '#cc-banner .cc-row{display:flex;align-items:flex-start;gap:12px;padding:8px 0;border-top:1px solid #E2DED5}'
    + '#cc-banner .cc-row input{width:18px;height:18px;margin-top:2px;accent-color:' + G + ';flex-shrink:0}'
    + '#cc-banner .cc-row strong{display:block;color:#000;font-size:14px}'
    + '#cc-banner .cc-row span{font-size:12.5px;color:#54595F}'
    + '#cc-banner .cc-panel .cc-btns{border-top:1px solid #E2DED5;padding-top:10px}'
    + '@media (max-width:599px){#cc-banner .cc-btns{width:100%}#cc-banner .cc-btns button{flex:1}#cc-banner .cc-main{flex-basis:100%}#cc-banner .cc-main button{flex:none}}';

  function close(o) { o.remove(); }

  function decide(o, marketing, statistik) {
    var v = [marketing && 'marketing', statistik && 'statistik'].filter(Boolean).join(',') || 'denied';
    write(v);
    close(o);
    var revoked = (pixelLoaded && !marketing) || (clarityLoaded && !statistik);
    if (!marketing) dropCookies(['_fbp', '_fbc']);
    if (!statistik) dropCookies(['_clck', '_clsk']);
    if (revoked) location.reload(); else apply(v);
  }

  function renderMain(o, box) {
    box.innerHTML = '<div class="cc-bar"><p>Wir verwenden Cookies, um unsere Anzeigen zu messen (Meta-Pixel) und die Nutzung auszuwerten (Microsoft Clarity). '
      + 'Ist das für dich in Ordnung? <a href="datenschutz.html">Mehr erfahren</a></p>'
      + '<div class="cc-btns cc-main"><button type="button" class="cc-link" id="cc-settings">Einstellungen</button>'
      + '<button type="button" class="cc-ok" id="cc-accept">Ok</button></div></div>';
    document.getElementById('cc-accept').onclick = function () { decide(o, true, true); };
    document.getElementById('cc-settings').onclick = function () { renderSettings(o, box); };
  }

  function renderSettings(o, box) {
    var v = read();
    box.innerHTML = '<div class="cc-panel"><h2>Cookie-Einstellungen</h2>'
      + '<label class="cc-row"><input type="checkbox" checked disabled>'
      + '<div><strong>Notwendig</strong><span>Speichert deine Cookie-Auswahl. Immer aktiv.</span></div></label>'
      + '<label class="cc-row"><input type="checkbox" id="cc-marketing"' + (has(v, 'marketing') ? ' checked' : '') + '>'
      + '<div><strong>Marketing (Meta-Pixel)</strong><span>Misst, wie unsere Anzeigen auf Facebook und Instagram wirken. '
      + 'Mehr in der <a href="datenschutz.html">Datenschutzerklärung</a>.</span></div></label>'
      + '<label class="cc-row"><input type="checkbox" id="cc-statistik"' + (has(v, 'statistik') ? ' checked' : '') + '>'
      + '<div><strong>Statistik (Microsoft Clarity)</strong><span>Zeigt uns, wie Besucher die Seite nutzen, z. B. Klicks, Scrollen und Mausbewegungen. '
      + 'Mehr in der <a href="datenschutz.html">Datenschutzerklärung</a>.</span></div></label>'
      + '<div class="cc-btns"><button type="button" class="cc-save" id="cc-save">Auswahl speichern</button>'
      + '<button type="button" class="cc-ok" id="cc-accept">Alle akzeptieren</button></div></div>';
    document.getElementById('cc-save').onclick = function () {
      decide(o, document.getElementById('cc-marketing').checked, document.getElementById('cc-statistik').checked);
    };
    document.getElementById('cc-accept').onclick = function () { decide(o, true, true); };
  }

  function show() {
    if (document.getElementById('cc-overlay')) return;
    if (!document.getElementById('cc-style')) {
      var st = document.createElement('style'); st.id = 'cc-style'; st.textContent = css; document.head.appendChild(st);
    }
    var o = document.createElement('div'); o.id = 'cc-overlay';
    var box = document.createElement('div');
    box.id = 'cc-banner'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.setAttribute('aria-label', 'Cookie-Einstellungen');
    o.appendChild(box); document.body.appendChild(o);
    renderMain(o, box);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var v = read();
    if (v) apply(v); else { passParams(false); show(); }
    var l = document.getElementById('cookie-settings');
    if (l) l.addEventListener('click', function (e) { e.preventDefault(); show(); });
  });
})();
