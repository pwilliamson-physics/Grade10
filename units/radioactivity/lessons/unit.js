/* Radioactivity unit: shared navigation and self-check questions.
   Each page sets <body data-page="lesson-01"> and includes this script at the end of <body>. */
{
  const PAGES = [
    {id:'index', file:'index.html', title:'Unit overview', short:'Overview'},
    {id:'lesson-01', file:'lesson-01.html', title:'The changing atom: from Boyle to Thomson', short:'Lesson 1', section:'How the atom model has changed'},
    {id:'lesson-02', file:'lesson-02.html', title:'The nuclear atom', short:'Lesson 2', section:'How the atom model has changed'},
    {id:'lesson-03', file:'lesson-03.html', title:'Alpha, beta and gamma', short:'Lesson 3', section:'Alpha, beta and gamma radiation'},
    {id:'lesson-04', file:'lesson-04.html', title:'Decay equations and decay chains', short:'Lesson 4', section:'Alpha, beta and gamma radiation'},
    {id:'lesson-05', file:'lesson-05.html', title:'Background radiation', short:'Lesson 5', section:'Background radiation'},
    {id:'lesson-06', file:'lesson-06.html', title:'Random decay and half-life', short:'Lesson 6', section:'Half-life'},
    {id:'lesson-07', file:'lesson-07.html', title:'Half-life calculations and carbon dating', short:'Lesson 7', section:'Half-life'},
    {id:'lesson-08', file:'lesson-08.html', title:'Radioactivity at work', short:'Lesson 8', section:'Radioactivity at work'}
  ];
  const TASKS = [
    {id:'task-atomic-models', file:'task-atomic-models.html', title:'Formative task: Thomson to Rutherford', back:'lesson-02'},
    {id:'task-carbon-dating', file:'task-carbon-dating.html', title:'Formative task: carbon dating', back:'lesson-07'}
  ];
  const here = document.body.dataset.page;
  const task = TASKS.find(p => p.id === here);
  const i = PAGES.findIndex(p => p.id === here);
  const cur = PAGES[i] || task;

  // Top bar
  const bar = document.createElement('header');
  bar.className = 'topbar';
  const unit = document.createElement('span');
  unit.className = 'unit';
  unit.textContent = 'Radioactivity';
  const where = document.createElement('span');
  where.className = 'where';
  where.textContent = cur && cur.section ? cur.short + ' of 8 · ' + cur.section : (cur ? cur.title : '');
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Unit pages');
  const links = [PAGES[0]];
  if (task) { const L = PAGES.find(p => p.id === task.back); links.push(Object.assign({}, L, {label: '← ' + L.short})); }
  if (i > 1) links.push(Object.assign({}, PAGES[i - 1], {label: '← ' + PAGES[i - 1].short}));
  if (i > 0 && i < PAGES.length - 1) links.push(Object.assign({}, PAGES[i + 1], {label: PAGES[i + 1].short + ' →'}));
  links.forEach(p => {
    const a = document.createElement('a');
    a.href = p.file;
    a.textContent = p.label || p.short;
    nav.appendChild(a);
  });
  const gbtn = document.createElement('button');
  gbtn.type = 'button';
  gbtn.className = 'gbtn';
  gbtn.textContent = 'Glossary';
  gbtn.setAttribute('aria-haspopup', 'dialog');
  bar.append(unit, where, gbtn, nav);
  document.body.prepend(bar);

  // Glossary panel: data comes from glossary.js, loaded on first open
  const lessonNo = cur && cur.section ? i : task ? +task.back.slice(-1) : 0;
  let panel, back, lang = 'en', scope = lessonNo ? 'lesson' : 'all', query = '';
  try { lang = localStorage.getItem('radio-gloss-lang') || 'en'; } catch (e) {}
  const loadData = () => new Promise((res, rej) => {
    if (window.GLOSSARY) return res();
    const sc = document.createElement('script');
    sc.src = 'glossary.js';
    sc.onload = res; sc.onerror = rej;
    document.head.appendChild(sc);
  });
  const COL = {en: 1, zh: 3, de: 5, ko: 7, es: 9};
  const render = () => {
    const list = panel.querySelector('.list');
    const q = query.trim().toLowerCase();
    const rows = window.GLOSSARY
      .filter(r => scope === 'all' || r[0] === lessonNo)
      .filter(r => !q || r.slice(1).some(x => x.toLowerCase().includes(q)))
      .sort((a, b) => a[1].localeCompare(b[1]));
    list.innerHTML = '';
    if (!rows.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'No words match.'; list.appendChild(p); return; }
    const dl = document.createElement('dl');
    rows.forEach(r => {
      const div = document.createElement('div'); div.className = 'item';
      const dt = document.createElement('dt'); dt.textContent = r[1];
      const ls = document.createElement('span'); ls.className = 'ls'; ls.textContent = 'Lesson ' + r[0]; dt.appendChild(ls);
      const dd = document.createElement('dd'); dd.textContent = r[2];
      div.append(dt, dd);
      if (lang !== 'en') {
        const tr = document.createElement('dd'); tr.className = 'tr'; tr.lang = lang;
        const b = document.createElement('b'); b.textContent = r[COL[lang]];
        tr.append(b, document.createElement('br'), document.createTextNode(r[COL[lang] + 1]));
        div.appendChild(tr);
      }
      dl.appendChild(div);
    });
    list.appendChild(dl);
    if (lang !== 'en') { const n = document.createElement('p'); n.className = 'note'; n.textContent = 'Translations help you understand the English words. Use the English terms in your work.'; list.appendChild(n); }
  };
  const close = () => { panel.hidden = true; back.hidden = true; gbtn.focus(); };
  const build = () => {
    back = document.createElement('div'); back.className = 'gloss-back';
    panel = document.createElement('div'); panel.className = 'gloss';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Unit glossary');
    panel.innerHTML = '<header><h2>Glossary</h2><button type="button" class="x" aria-label="Close glossary">✕</button></header>' +
      '<div class="tools"><div class="langs" role="group" aria-label="Language"></div>' +
      '<div class="row2"><input type="search" id="gloss-search" placeholder="Search words" aria-label="Search the glossary">' +
      '<div class="scope" role="group" aria-label="Which words">' + (lessonNo ? '<button type="button" data-s="lesson">This lesson</button>' : '') + '<button type="button" data-s="all">Whole unit</button></div></div></div>' +
      '<div class="list"></div>';
    const langs = panel.querySelector('.langs');
    window.GLOSSARY_LANGS.forEach(L => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = L.label; b.dataset.l = L.code;
      langs.appendChild(b);
    });
    const sync = () => {
      langs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
      panel.querySelectorAll('.scope button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === scope)));
      render();
    };
    langs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.l; try { localStorage.setItem('radio-gloss-lang', lang); } catch (x) {} sync(); });
    panel.querySelector('.scope').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; scope = b.dataset.s; sync(); });
    panel.querySelector('input').addEventListener('input', e => { query = e.target.value; if (query && scope === 'lesson') scope = 'all'; sync(); });
    panel.querySelector('.x').addEventListener('click', close);
    back.addEventListener('click', close);
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.append(back, panel);
    sync();
  };
  gbtn.addEventListener('click', () => {
    loadData().then(() => {
      if (!panel) build();
      panel.hidden = false; back.hidden = false;
      panel.querySelector('.x').focus();
    }).catch(() => { gbtn.textContent = 'Glossary unavailable'; });
  });

  // Footer pager
  const pager = document.querySelector('.pager');
  if (pager && i >= 0) {
    const mk = (p, cls, lead) => {
      const a = document.createElement('a');
      a.href = p.file;
      a.className = cls;
      const s = document.createElement('span');
      s.textContent = lead;
      a.append(s, document.createTextNode(p.short + ': ' + p.title));
      return a;
    };
    if (i > 1) pager.append(mk(PAGES[i - 1], 'prev', 'Previous lesson'));
    if (i < PAGES.length - 1 && i > 0) pager.append(mk(PAGES[i + 1], 'next', 'Next lesson'));
  }

  // Self-check multiple choice: <div class="question" data-answer="b" data-why="...">
  document.querySelectorAll('.question[data-answer]').forEach(q => {
    const btn = q.querySelector('.btn');
    const fb = q.querySelector('.fb');
    const why = q.querySelector('.why');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const picked = q.querySelector('input:checked');
      q.querySelectorAll('.opts label').forEach(l => l.classList.remove('right', 'wrong'));
      if (!picked) { fb.textContent = 'Choose an answer first.'; fb.className = 'fb bad'; return; }
      const ok = picked.value === q.dataset.answer;
      picked.closest('label').classList.add(ok ? 'right' : 'wrong');
      fb.textContent = ok ? '✓ Correct' : '✗ Not quite. Try again.';
      fb.className = 'fb ' + (ok ? 'good' : 'bad');
      if (why) why.hidden = !ok;
    });
  });
}
