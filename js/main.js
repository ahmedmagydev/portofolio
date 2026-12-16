(function () {
  const root = document.documentElement;
  const projects = window.PROJECTS || [];
  const PAR = window.PROJECTS_AR || {};
  const TAG_AR = window.TAG_AR || {};
  const UI = window.UI_TEXT;
  const grid = document.getElementById('projectGrid');
  const chipsEl = document.getElementById('versionChips');
  const tagSelect = document.getElementById('tagSelect');
  const search = document.getElementById('search');
  const countEl = document.getElementById('resultCount');

  let lang = root.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  const t = () => UI[lang];
  const num = (n) => Number(n).toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const versionLabel = (v) =>
    v === 'web' ? t().web : v === 'other' ? t().other : t().odoo + ' ' + v;
  const tagLabel = (tag) => (lang === 'ar' && TAG_AR[tag]) || tag;
  const localized = (p) => {
    const ar = lang === 'ar' && PAR[p.name + '|' + p.v];
    return ar ? { title: ar[0], desc: ar[1] } : { title: p.title, desc: p.desc };
  };

  // ---------- Static text translation ----------
  const i18nEls = document.querySelectorAll('[data-i18n]');
  i18nEls.forEach((el) => { el.dataset.en = el.innerHTML; });
  const phEls = document.querySelectorAll('[data-i18n-placeholder]');
  phEls.forEach((el) => { el.dataset.enPh = el.placeholder; });

  function applyStatic() {
    const AR = window.I18N_AR || {};
    i18nEls.forEach((el) => {
      const key = el.dataset.i18n;
      el.innerHTML = lang === 'ar' && AR[key] != null ? AR[key] : el.dataset.en;
    });
    phEls.forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      el.placeholder = lang === 'ar' && AR[key] != null ? AR[key] : el.dataset.enPh;
    });
    document.title = t().title;
  }

  // ---------- Projects ----------
  const versions = ['all', '11', '14', '16', '17', '18', '19', 'other', 'web'];
  const state = { version: 'all', tag: 'all', q: '' };

  function buildFilters() {
    chipsEl.innerHTML = '';
    versions.forEach((v) => {
      const n = v === 'all' ? projects.length : projects.filter((p) => p.v === v).length;
      if (!n) return;
      const b = document.createElement('button');
      b.className = 'chip' + (state.version === v ? ' active' : '');
      b.type = 'button';
      b.dataset.v = v;
      b.innerHTML = esc(v === 'all' ? t().all : versionLabel(v)) + ' <small>' + n + '</small>';
      b.addEventListener('click', () => {
        state.version = v;
        chipsEl.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
        render();
      });
      chipsEl.appendChild(b);
    });

    const tags = [...new Set(projects.flatMap((p) => p.tags || []))].sort();
    tagSelect.innerHTML =
      `<option value="all">${esc(t().allAreas)}</option>` +
      tags.map((tag) => `<option value="${esc(tag)}">${esc(tagLabel(tag))}</option>`).join('');
    tagSelect.value = state.tag;
  }
  tagSelect.addEventListener('change', () => { state.tag = tagSelect.value; render(); });
  search.addEventListener('input', () => { state.q = search.value.trim().toLowerCase(); render(); });

  function card(p) {
    const L = localized(p);
    const stats = [];
    if (p.stack) stats.push(p.stack);
    if (p.m != null) stats.push(num(p.m) + ' ' + (p.m === 1 ? t().module : t().modules));
    if (p.md) stats.push(num(p.md) + ' ' + t().models);
    if (p.r) stats.push(num(p.r) + ' ' + t().routes);
    return `
      <article class="project${p.featured ? ' is-featured' : ''}">
        <div class="project-top">
          <span class="ver ver-${p.v}">${esc(versionLabel(p.v))}</span>
          ${p.ent ? `<span class="ent">${esc(t().enterprise)}</span>` : ''}
        </div>
        <h3>${esc(L.title)}</h3>
        <code class="repo" dir="ltr">${esc(p.name)}</code>
        <p>${esc(L.desc)}</p>
        <div class="project-foot">
          <span class="nums">${stats.map(esc).join(' · ')}</span>
          <div class="tags">${(p.tags || []).map((tag) => `<span>${esc(tagLabel(tag))}</span>`).join('')}</div>
        </div>
      </article>`;
  }

  function render() {
    const list = projects.filter((p) => {
      if (state.version !== 'all' && p.v !== state.version) return false;
      if (state.tag !== 'all' && !(p.tags || []).includes(state.tag)) return false;
      if (state.q) {
        const ar = PAR[p.name + '|' + p.v] || [];
        const hay = [p.name, p.title, p.desc, ar[0], ar[1], ...(p.tags || []), ...(p.tags || []).map((x) => TAG_AR[x])]
          .filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });
    grid.innerHTML = list.length ? list.map(card).join('') : `<p class="empty">${esc(t().empty)}</p>`;
    countEl.textContent = t().showing(list.length, projects.length);
  }

  // ---------- Language switch (English is default) ----------
  const langBtn = document.getElementById('langToggle');
  function setLang(next, save) {
    lang = next;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    if (save) { try { localStorage.setItem('lang', lang); } catch (e) {} }
    applyStatic();
    buildFilters();
    render();
    langBtn.setAttribute('aria-label', t().langBtn);
    syncThemeLabel();
  }
  langBtn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar', true));

  // ---------- Theme toggle (dark is default) ----------
  const themeBtn = document.getElementById('themeToggle');
  function syncThemeLabel() {
    themeBtn.setAttribute('aria-label', root.getAttribute('data-theme') === 'light' ? t().toDark : t().toLight);
  }
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeLabel();
  });

  setLang(lang, false);

  // ---------- Animated counters ----------
  document.getElementById('projectCount').dataset.count = projects.length;
  const counters = document.querySelectorAll('[data-count]');
  const animate = (el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    const dur = 1200;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      el.textContent = num(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
    });
    counters.forEach((c) => io.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = num(c.dataset.count)));
  }

  // ---------- Nav ----------
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  document.getElementById('navToggle').addEventListener('click', () => nav.classList.toggle('open'));
  document.getElementById('navLinks').querySelectorAll('a')
    .forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));

  document.getElementById('year').textContent = new Date().getFullYear();
})();
