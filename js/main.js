(function () {
  const projects = window.PROJECTS || [];
  const grid = document.getElementById('projectGrid');
  const chipsEl = document.getElementById('versionChips');
  const tagSelect = document.getElementById('tagSelect');
  const search = document.getElementById('search');
  const countEl = document.getElementById('resultCount');

  const versionLabel = (v) =>
    v === 'web' ? 'Beyond Odoo' : v === 'other' ? 'Other' : 'Odoo ' + v;

  const versions = ['all', '11', '14', '16', '17', '18', '19', 'other', 'web'];
  const state = { version: 'all', tag: 'all', q: '' };

  // Version chips with counts
  versions.forEach((v) => {
    const n = v === 'all' ? projects.length : projects.filter((p) => p.v === v).length;
    if (!n) return;
    const b = document.createElement('button');
    b.className = 'chip' + (v === 'all' ? ' active' : '');
    b.type = 'button';
    b.dataset.v = v;
    b.innerHTML = (v === 'all' ? 'All' : versionLabel(v)) + ' <small>' + n + '</small>';
    b.addEventListener('click', () => {
      state.version = v;
      chipsEl.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
      render();
    });
    chipsEl.appendChild(b);
  });

  // Area select
  const tags = [...new Set(projects.flatMap((p) => p.tags || []))].sort();
  tagSelect.innerHTML =
    '<option value="all">All areas</option>' +
    tags.map((t) => `<option value="${t}">${t}</option>`).join('');
  tagSelect.addEventListener('change', () => { state.tag = tagSelect.value; render(); });
  search.addEventListener('input', () => { state.q = search.value.trim().toLowerCase(); render(); });

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function card(p) {
    const stats = [];
    if (p.stack) stats.push(p.stack);
    if (p.m != null) stats.push(p.m + (p.m === 1 ? ' module' : ' modules'));
    if (p.md) stats.push(p.md.toLocaleString() + ' models');
    if (p.r) stats.push(p.r + ' routes');
    return `
      <article class="project${p.featured ? ' is-featured' : ''}">
        <div class="project-top">
          <span class="ver ver-${p.v}">${versionLabel(p.v)}</span>
          ${p.ent ? '<span class="ent">Enterprise</span>' : ''}
        </div>
        <h3>${esc(p.title)}</h3>
        <code class="repo">${esc(p.name)}</code>
        <p>${esc(p.desc)}</p>
        <div class="project-foot">
          <span class="nums">${stats.map(esc).join(' · ')}</span>
          <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        </div>
      </article>`;
  }

  function render() {
    const list = projects.filter((p) => {
      if (state.version !== 'all' && p.v !== state.version) return false;
      if (state.tag !== 'all' && !(p.tags || []).includes(state.tag)) return false;
      if (state.q) {
        const hay = (p.name + ' ' + p.title + ' ' + p.desc + ' ' + (p.tags || []).join(' ')).toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });
    grid.innerHTML = list.length
      ? list.map(card).join('')
      : '<p class="empty">No projects match these filters.</p>';
    countEl.textContent = `Showing ${list.length} of ${projects.length} projects`;
  }
  render();

  // Animated counters
  document.getElementById('projectCount').dataset.count = projects.length;
  const counters = document.querySelectorAll('[data-count]');
  const animate = (el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    const dur = 1200;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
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
    counters.forEach((c) => (c.textContent = (+c.dataset.count).toLocaleString()));
  }

  // Nav: shadow on scroll + mobile toggle
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));

  // Theme toggle (dark is default)
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const syncLabel = () => themeBtn.setAttribute('aria-label',
    root.getAttribute('data-theme') === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  syncLabel();
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncLabel();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
