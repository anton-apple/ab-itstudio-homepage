document.documentElement.classList.add('js');
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fein = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Intro: Quadrate fliegen vom Ring ins „AB." ---------- */
(function () {
  const box = document.getElementById('partikel');
  const cv = document.getElementById('leinwand');
  const ctx = cv.getContext('2d');
  const TINTE = '#121212', CREME = '#f2eee9';
  let W = 0, H = 0, teile = [], laeuft = false, start = 0, introBis = 0, gebaut = false, schritt = 6;

  function ziele() {
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    const sq = 0.2, gap = 0.06;
    o.font = '700 100px "IBM Plex Mono", ui-monospace, monospace';
    const w100 = o.measureText('AB').width + (gap + sq) * 100;
    const F = Math.min((W * 0.86) / w100 * 100, H * 0.62 / 0.72);
    o.font = `700 ${F}px "IBM Plex Mono", ui-monospace, monospace`;
    const m = o.measureText('AB');
    const cap = m.actualBoundingBoxAscent || F * 0.7;
    const gesamt = m.width + (gap + sq) * F;
    const x0 = (W - gesamt) / 2, base = H * 0.5 + cap / 2;
    o.fillStyle = '#ff0000'; o.fillText('AB', x0, base);
    o.fillStyle = '#00ff00'; o.fillRect(x0 + m.width + gap * F, base - sq * F, sq * F, sq * F);
    const d = o.getImageData(0, 0, W, H).data;
    schritt = Math.max(4, Math.min(9, Math.round(Math.sqrt(W * H * 0.2 / 2100))));
    const pts = [];
    for (let y = Math.floor(schritt / 2); y < H; y += schritt) {
      for (let x = Math.floor(schritt / 2); x < W; x += schritt) {
        const i = (y * W + x) * 4;
        if (d[i] > 128 && d[i + 1] < 100) pts.push([x, y, 0]);
        else if (d[i + 1] > 128 && d[i] < 100) pts.push([x, y, 1]);
      }
    }
    return pts;
  }

  function aufbauen(mitIntro) {
    const r = box.getBoundingClientRect();
    W = Math.max(10, Math.round(r.width)); H = Math.max(10, Math.round(r.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pts = ziele();
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.46;
    const intro = mitIntro && !ruhig;
    teile = pts.map(([tx, ty, art]) => {
      const p = { tx, ty, art, vx: 0, vy: 0, x: tx, y: ty, los: -1, auf: -1 };
      if (intro) {
        const a = Math.atan2(ty - cy, tx - cx) + (Math.random() - 0.5) * 0.5;
        const rr = R * (0.9 + Math.random() * 0.12);
        p.x = cx + Math.cos(a) * rr; p.y = cy + Math.sin(a) * rr;
        p.auf = Math.random() * 0.35;
        p.los = 1.0 + (tx / W) * 0.55 + Math.random() * 0.12;
      }
      return p;
    });
    start = performance.now() / 1000;
    introBis = intro ? start + 2.6 : 0;
    gebaut = true;
    if (!laeuft) { laeuft = true; requestAnimationFrame(schritte); }
  }

  function zeichnen(t) {
    ctx.clearRect(0, 0, W, H);
    const s = schritt * 0.8;
    for (const farbe of [0, 1]) {
      ctx.fillStyle = farbe ? CREME : TINTE;
      for (const p of teile) {
        if (p.art !== farbe) continue;
        let k = 1;
        if (p.auf >= 0) k = Math.min(1, Math.max(0, (t - start - p.auf) / 0.45));
        if (k <= 0) continue;
        const q = s * k;
        ctx.fillRect(p.x - q / 2, p.y - q / 2, q, q);
      }
    }
  }

  function schritte() {
    const t = performance.now() / 1000;
    let bewegt = false;
    for (const p of teile) {
      if (p.los >= 0 && t - start < p.los) { bewegt = true; continue; }
      p.vx += (p.tx - p.x) * 0.045; p.vy += (p.ty - p.y) * 0.045;
      p.vx *= 0.82; p.vy *= 0.82;
      p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.03 || Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 0.3) bewegt = true;
    }
    zeichnen(t);
    if (bewegt || t < introBis) requestAnimationFrame(schritte);
    else { laeuft = false; for (const p of teile) { p.x = p.tx; p.y = p.ty; } zeichnen(t); }
  }

  let zuletztW = 0, timer = 0;
  new ResizeObserver(() => {
    const w = Math.round(box.getBoundingClientRect().width);
    if (!gebaut || Math.abs(w - zuletztW) < 24) return;
    zuletztW = w; clearTimeout(timer);
    timer = setTimeout(() => aufbauen(false), 180);
  }).observe(box);

  const los = () => { zuletztW = Math.round(box.getBoundingClientRect().width); aufbauen(true); };
  const fertig = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 100px "IBM Plex Mono"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  fertig.then(los, los);
})();

/* ---------- Menü ---------- */
const menue = (function () {
  const k = document.getElementById('menueknopf'), m = document.getElementById('menue');
  const zu = () => { m.hidden = true; k.setAttribute('aria-expanded', 'false'); };
  k.addEventListener('click', () => { const auf = m.hidden; m.hidden = !auf; k.setAttribute('aria-expanded', String(auf)); });
  m.addEventListener('click', e => { if (e.target.closest('a')) zu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { zu(); k.focus(); } });
  return { zu };
})();

/* ---------- Projekt-Galerie ---------- */
(function () {
  const bahn = document.getElementById('galerie');
  const folien = [...bahn.querySelectorAll('.folie')];
  const segment = document.getElementById('segment');
  const marke = segment.querySelector('.segment__marke');
  const tabs = [...segment.querySelectorAll('.segment__knopf')];
  const zur = document.getElementById('zurueck'), vor = document.getElementById('weiter'), zahl = document.getElementById('zaehler');
  const n = folien.length;
  let aktiv = 0;

  function marker() {
    const t = tabs[aktiv];
    segment.style.setProperty('--seg-x', t.offsetLeft + 'px');
    segment.style.setProperty('--seg-w', t.offsetWidth + 'px');
  }
  function setzen(i) {
    if (i === aktiv) return;
    aktiv = i;
    tabs.forEach((t, j) => j === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
    zur.disabled = i === 0; vor.disabled = i === n - 1;
    zahl.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    marker();
    abspieler.stopp();
  }
  function gehe(i) {
    i = Math.max(0, Math.min(n - 1, i));
    const pad = parseFloat(getComputedStyle(bahn).paddingLeft) || 0;
    bahn.scrollTo({ left: folien[i].offsetLeft - pad, behavior: ruhig ? 'auto' : 'smooth' });
    setzen(i);
  }
  let geplant = false;
  bahn.addEventListener('scroll', () => {
    if (geplant) return; geplant = true;
    requestAnimationFrame(() => {
      geplant = false;
      const breite = n > 1 ? folien[1].offsetLeft - folien[0].offsetLeft : 1;
      setzen(Math.max(0, Math.min(n - 1, Math.round(bahn.scrollLeft / breite))));
    });
  }, { passive: true });
  tabs.forEach((t, i) => t.addEventListener('click', () => gehe(i)));
  zur.addEventListener('click', () => gehe(aktiv - 1));
  vor.addEventListener('click', () => gehe(aktiv + 1));

  const sektion = document.getElementById('projekte');
  const pfeil = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return false;
    if (e.key === 'ArrowRight') { gehe(aktiv + 1); return true; }
    if (e.key === 'ArrowLeft') { gehe(aktiv - 1); return true; }
    return false;
  };
  sektion.addEventListener('keydown', e => { if (pfeil(e)) e.preventDefault(); });
  document.addEventListener('keydown', e => {
    if (document.activeElement !== document.body || e.defaultPrevented) return;
    const r = bahn.getBoundingClientRect();
    const sichtbar = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (sichtbar > r.height * 0.5 && pfeil(e)) e.preventDefault();
  });

  /* Scrollbalken im Bildschirm */
  bahn.querySelectorAll('.schirm').forEach(s => {
    const sc = s.querySelector('.schirm__scroller'), d = s.querySelector('.schirm__daumen'), b = s.querySelector('.schirm__balken');
    if (!sc) return;
    const neu = () => {
      const max = sc.scrollHeight - sc.clientHeight, spur = b.clientHeight;
      const h = Math.max(24, spur * sc.clientHeight / Math.max(1, sc.scrollHeight));
      d.style.height = h + 'px';
      d.style.transform = `translateY(${max > 0 ? (sc.scrollTop / max) * (spur - h) : 0}px)`;
    };
    sc.addEventListener('scroll', neu, { passive: true });
    new ResizeObserver(neu).observe(sc);
    const img = sc.querySelector('img'); if (img) img.addEventListener('load', neu);
  });

  /* Durchscrollen: einmal bis zum Ende, stoppt bei jeder Eingabe */
  const abspieler = (function () {
    let lauf = null;
    function stopp() {
      if (!lauf) return;
      cancelAnimationFrame(lauf.raf);
      lauf.btn.setAttribute('aria-pressed', 'false');
      lauf.btn.querySelector('span').textContent = 'Durchscrollen';
      lauf.schirm.classList.remove('spielt');
      lauf = null;
    }
    function starten(btn) {
      const folie = btn.closest('.folie');
      const sc = folie.querySelector('.schirm__scroller');
      if (lauf && lauf.btn === btn) { stopp(); return; }
      stopp();
      const max = sc.scrollHeight - sc.clientHeight;
      if (max <= 0) return;
      let pos = sc.scrollTop >= max - 2 ? 0 : sc.scrollTop;
      sc.scrollTop = pos;
      const v = Math.max(260, sc.clientHeight * 1.15);
      let zuletzt = performance.now(); const t0 = zuletzt;
      lauf = { btn, schirm: folie.querySelector('.schirm'), raf: 0 };
      btn.setAttribute('aria-pressed', 'true');
      btn.querySelector('span').textContent = 'Anhalten';
      lauf.schirm.classList.add('spielt');
      const tick = jetzt => {
        if (!lauf) return;
        const dt = Math.min(0.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
        const anfahren = Math.min(1, (jetzt - t0) / 600);
        const bremsen = Math.min(1, Math.max(0.12, (max - pos) / (v * 0.6)));
        pos = Math.min(max, pos + v * dt * anfahren * bremsen);
        sc.scrollTop = pos;
        if (pos >= max - 0.5) { stopp(); return; }
        lauf.raf = requestAnimationFrame(tick);
      };
      lauf.raf = requestAnimationFrame(tick);
    }
    bahn.querySelectorAll('[data-abspielen]').forEach(b => {
      if (ruhig) { b.hidden = true; return; }
      b.addEventListener('click', () => starten(b));
    });
    bahn.querySelectorAll('.schirm__scroller').forEach(sc => {
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev => sc.addEventListener(ev, stopp, { passive: true }));
    });
    return { stopp };
  })();

  /* Geräte kippen leicht mit dem Zeiger */
  if (fein && !ruhig) {
    bahn.querySelectorAll('.geraete').forEach(g => {
      const b = g.querySelector('.geraete__buehne');
      g.addEventListener('pointermove', e => {
        const r = g.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width * 2 - 1, dy = (e.clientY - r.top) / r.height * 2 - 1;
        b.style.setProperty('--rx', (-dy * 4).toFixed(2) + 'deg');
        b.style.setProperty('--ry', (dx * 6).toFixed(2) + 'deg');
        b.style.setProperty('--hx', (dx * 10).toFixed(1) + 'px');
        b.style.setProperty('--hy', (dy * 8).toFixed(1) + 'px');
      });
      g.addEventListener('pointerleave', () => ['--rx', '--ry', '--hx', '--hy'].forEach(v => b.style.removeProperty(v)));
    });
  }

  marker();
  window.addEventListener('resize', marker);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(marker);
})();

/* ---------- Einblenden, Kopf, Kreise, Ablauf ---------- */
(function () {
  const els = document.querySelectorAll('.zeige, .titel-punkt');
  if ('IntersectionObserver' in window && !ruhig) {
    const io = new IntersectionObserver(eintr => {
      for (const e of eintr) if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('da'));

  const kopf = document.getElementById('kopf');
  const kreise = [...document.querySelectorAll('.kreis')];
  const box = document.getElementById('ablaufbox');
  const schritte = box.querySelectorAll('.schritt');
  const formular = document.getElementById('formular');
  const links = [...document.querySelectorAll('.nav__link')];
  const ziele = links.map(a => document.querySelector(a.getAttribute('href')));
  let geplant = false;
  function aktualisieren() {
    geplant = false;
    const y = window.scrollY, vh = window.innerHeight;
    kopf.classList.toggle('gescrollt', y > 40);
    if (!ruhig) kreise.forEach(k => {
      const r = k.parentElement.getBoundingClientRect();
      k.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1)}px, 0)`;
    });
    const r = box.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + vh * 0.25)));
    box.style.setProperty('--fortschritt', ruhig ? 1 : f.toFixed(3));
    schritte.forEach((s, i) => s.classList.toggle('aktiv', ruhig || f >= i / (schritte.length - 1) - 0.02));
    const fr = formular.getBoundingClientRect();
    kopf.classList.toggle('am-formular', fr.top < vh * 0.75 && fr.bottom > 0);
    let aktiv = -1;
    ziele.forEach((z, i) => { if (z && z.getBoundingClientRect().top < vh * 0.4) aktiv = i; });
    if (document.getElementById('kontakt').getBoundingClientRect().top < vh * 0.4) aktiv = -1;
    links.forEach((a, i) => i === aktiv ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll', () => { if (!geplant) { geplant = true; requestAnimationFrame(aktualisieren); } }, { passive: true });
  window.addEventListener('resize', aktualisieren);
  aktualisieren();

  if (fein && !ruhig) {
    document.querySelectorAll('.karte').forEach(k => k.addEventListener('pointermove', e => {
      const r = k.getBoundingClientRect();
      k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }
})();

/* ---------- Kontakt: jeder „Projekt anfragen"-Link führt direkt ins Formular ---------- */
(function () {
  const form = document.getElementById('formular'), name = document.getElementById('f-name');
  document.querySelectorAll('a[href="#formular"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    menue.zu();
    form.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' });
    if (fein) name.focus({ preventScroll: true });
  }));

  const btn = document.getElementById('kopieren'), mail = document.getElementById('mail');
  btn.addEventListener('click', () => {
    const markieren = () => { const s = window.getSelection(), r = document.createRange(); r.selectNodeContents(mail); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Markiert'; };
    try { navigator.clipboard.writeText(mail.textContent).then(() => { btn.textContent = 'Kopiert'; }, markieren); } catch (err) { markieren(); }
    setTimeout(() => { btn.textContent = 'Kopieren'; }, 2200);
  });
  const meldung = document.getElementById('meldung');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const mailFeld = document.getElementById('f-mail');
    if (!mailFeld.value.includes('@')) { meldung.textContent = 'Gib eine E-Mail-Adresse ein, damit wir dir antworten können.'; meldung.hidden = false; mailFeld.focus(); return; }
    meldung.textContent = 'Das Formular wird beim Livegang angeschlossen. Bis dahin schreib uns bitte direkt per Mail.';
    meldung.hidden = false;
  });
})();
