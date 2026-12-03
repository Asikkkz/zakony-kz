(() => {
'use strict';

/* ---------- Состояние ---------- */
const KEY = 'zakony-kz-v1';
const blank = () => ({ learned: {}, checks: {}, best: {}, theme: 'auto' });
let st = load();
function load() {
  try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { return blank(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

/* ---------- Утилиты ---------- */
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const nf = new Intl.NumberFormat('ru-RU');
const money = n => nf.format(n).replace(/\s/g, ' ') + ' ₸';
const tg = m => money(m * MRP);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = s => String(s).replace(/<[^>]+>/g, '');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
MODULES.forEach((m, i) => { m.num = i + 1; });
const modById = id => MODULES.find(m => m.id === id);
const POLICE_IDS = ['road', 'street', 'jail', 'home'];
const allLaws = () => MODULES.flatMap(m => m.laws.map((l, i) => ({ m, l, i })));
const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];
const KIND = { base: ['База', ''], trap: ['С подвохом', 'trap'], logic: ['На логику', 'new'] };
const plural = (n, a, b, c) => { const k = n % 10, h = n % 100; return (k === 1 && h !== 11) ? a : (k >= 2 && k <= 4 && (h < 10 || h >= 20)) ? b : c; };

const I = {
  car: '<path d="M3 16v-3l2.2-5.2A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.3L21 13v3a1 1 0 0 1-1 1h-.5M5.5 17H4a1 1 0 0 1-1-1M3 13h18"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
  alert: '<path d="M10.3 4.3L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.5v.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  play: '<path d="M7 5v14l11-7z"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/>',
  stop: '<path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z"/><path d="M12 8v5M12 16.5v.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5M10 20v-5h4v5"/>',
  wallet: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/><path d="M16 13.5h.01"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
};
const icon = (n, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${I[n]}</svg>`;

/* ---------- Тема ---------- */
const mq = matchMedia('(prefers-color-scheme: dark)');
function effTheme() { return st.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : st.theme; }
function applyTheme() {
  const root = document.documentElement;
  if (st.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', st.theme);
  const dark = effTheme() === 'dark';
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').setAttribute('aria-label', dark ? 'Светлая тема' : 'Тёмная тема');
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#111317' : '#f6f5f1'));
}
$('#theme').addEventListener('click', () => {
  const next = effTheme() === 'dark' ? 'light' : 'dark';
  st.theme = next === (mq.matches ? 'dark' : 'light') ? 'auto' : next;
  save(); applyTheme();
});
mq.addEventListener && mq.addEventListener('change', applyTheme);

/* ---------- Каркас страницы ---------- */
function frame({ title, back, mod }) {
  document.title = title ? `${title} — Законы РК` : 'Законы РК — учи по порядку';
  $('#barTitle').textContent = title || 'Законы РК';
  const b = $('#back');
  if (back) { b.hidden = false; b.onclick = () => { location.hash = back; }; } else b.hidden = true;
  if (mod) document.body.dataset.mod = mod; else delete document.body.dataset.mod;
}
addEventListener('scroll', () => $('#bar').classList.toggle('scrolled', scrollY > 4), { passive: true });

/* ---------- Прогресс ---------- */
const learnedIn = m => m.laws.filter(l => st.learned[m.id + '/' + l.id]).length;
const totalLaws = () => MODULES.reduce((s, m) => s + m.laws.length, 0);
const totalLearned = () => MODULES.reduce((s, m) => s + learnedIn(m), 0);
function nextLaw() {
  for (const m of MODULES) for (let i = 0; i < m.laws.length; i++) if (!st.learned[m.id + '/' + m.laws[i].id]) return { m, i };
  return null;
}
const bestTxt = k => st.best[k] != null ? st.best[k] + '%' : '—';

/* ---------- Главная ---------- */
function viewHome() {
  frame({});
  const nx = nextLaw();
  const tl = totalLearned(), tt = totalLaws();
  const cont = nx
    ? `<a class="btn primary block" href="#/l/${nx.m.id}/${nx.i + 1}">${icon('play')}${tl ? 'Продолжить' : 'Начать'}: ${esc(nx.m.laws[nx.i].title)}</a>`
    : `<a class="btn primary block" href="#/t/exam" style="--acc:#7048e8">${icon('target')}Все законы прочитаны — сдать экзамен</a>`;
  app.innerHTML = `
  <section class="hero">
    <div class="pills"><span class="pill">Казахстан · данные на ${DATA_DATE}</span></div>
    <h1>Знай статьи — и с тобой будут говорить по закону</h1>
    <p>Что полицейский обязан, что вправе, а что нет — с номерами статей и готовыми фразами. На дороге, на улице, при задержании и дома. Потом — штрафы ПДД и покупки.</p>
  </section>
  <div class="stats">
    <div class="card stat"><b>${tl}/${tt}</b><span>законов изучено</span></div>
    <div class="card stat"><b>${MODULES.filter(m => (st.best[m.id] || 0) >= 80).length}/${MODULES.length}</b><span>тестов на 80%+</span></div>
    <div class="card stat"><b>${bestTxt('exam')}</b><span>экзамен</span></div>
  </div>
  ${cont}
  <div class="steps" style="margin-top:14px">
    <div class="card step"><b>1. Читай</b>статья, суть и что сказать</div>
    <div class="card step"><b>2. Проверь</b>один вопрос после каждого закона</div>
    <div class="card step"><b>3. Тест</b>с подвохами и на логику</div>
  </div>
  <h2 style="margin-top:22px">Полиция: твои права по статьям</h2>
  ${MODULES.map(m => {
    const n = learnedIn(m);
    return `<a class="card mcard" data-mod="${m.id}" href="#/m/${m.id}">
      <div class="ic">${icon(m.icon)}</div>
      <div class="body">
        <div class="kicker">Модуль ${m.num}</div>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.sub)}</p>
        <div class="bar-progress"><i style="width:${n / m.laws.length * 100}%"></i></div>
        <div class="meta"><span>${n} из ${m.laws.length} законов</span><span>тест: ${bestTxt(m.id)}</span></div>
      </div>
      ${icon('chev', 'chev')}
    </a>${m.id === 'home' ? '<h2 style="margin-top:22px">Штрафы и покупки</h2>' : ''}`;
  }).join('')}
  <div class="links">
    <a class="btn" href="#/t/exam" data-mod="exam">${icon('target')}Экзамен<small>20 вопросов вперемешку</small></a>
    <a class="btn" href="#/cheat">${icon('list')}Шпаргалка<small>статьи, фразы, штрафы</small></a>
  </div>
  <a class="btn ghost block" href="#/about" style="margin-top:10px">${icon('info')}Источники и как это работает</a>
  <p class="foot">1 МРП в ${MRP_YEAR} году = ${money(MRP)}. Сайт помогает учить законы, но это не юридическая консультация.</p>`;
}

/* ---------- Модуль ---------- */
function viewModule(m) {
  frame({ title: m.title, back: '#/', mod: m.id });
  const n = learnedIn(m);
  app.innerHTML = `
  <div class="lawhead"><span class="counter">Модуль ${m.num}</span></div>
  <h1>${esc(m.title)}</h1>
  <p class="muted">${esc(m.sub)}</p>
  <div class="bar-progress"><i style="width:${n / m.laws.length * 100}%"></i></div>
  <p class="small muted" style="margin-top:6px">${n} из ${m.laws.length} изучено</p>
  <div class="freqbar"><span>чаще встречается</span><i></i><span>реже</span></div>
  <ol class="lawlist">
    ${m.laws.map((l, i) => {
      const done = st.learned[m.id + '/' + l.id];
      return `<li><a class="card ${done ? 'done' : ''}" href="#/l/${m.id}/${i + 1}">
        <span class="num">${done ? icon('check') : i + 1}</span>
        <span class="t"><b>${esc(l.title)}</b><span>${esc(l.freq)}</span></span>
        ${icon('chev', 'chev')}
      </a></li>`;
    }).join('')}
  </ol>
  <div class="card testcta">
    <h3>Тест по модулю</h3>
    <p>${m.test.length} вопросов: база, подвохи и задачи на логику. Лучший результат: ${bestTxt(m.id)}</p>
    <a class="btn primary block" href="#/t/${m.id}">${icon('play')}Начать тест</a>
    ${n < m.laws.length ? `<p class="small muted" style="margin:10px 0 0">Лучше сначала прочитать все ${m.laws.length} законов.</p>` : ''}
  </div>`;
}

/* ---------- Вопрос (общий для мини-проверки и тестов) ---------- */
function renderQuiz(box, q, onAnswer, opts = {}) {
  const order = opts.order || shuffle(q.o.map((_, i) => i));
  box.innerHTML = `<div class="opts" role="group">${order.map((oi, pos) =>
    `<button class="opt" data-i="${oi}"><span class="letter">${LETTERS[pos]}</span><span>${q.o[oi]}</span></button>`).join('')}</div>
    <div class="fbwrap" aria-live="polite"></div>`;
  const wrap = box.querySelector('.opts');
  wrap.addEventListener('click', e => {
    const b = e.target.closest('.opt');
    if (!b || wrap.classList.contains('answered')) return;
    const chosen = +b.dataset.i, ok = chosen === q.a;
    wrap.classList.add('answered');
    wrap.querySelectorAll('.opt').forEach(x => {
      x.disabled = true;
      const i = +x.dataset.i;
      if (i === q.a) x.classList.add('right'); else if (i === chosen) x.classList.add('wrong');
    });
    box.querySelector('.fbwrap').innerHTML =
      `<div class="fb ${ok ? 'ok' : 'no'}"><span class="h">${ok ? 'Верно!' : 'Не совсем.'}</span>${q.why}</div>`;
    onAnswer && onAnswer(ok, chosen);
  });
  return order;
}

/* ---------- Закон ---------- */
function fineRow(f, extra = '') {
  const v = f.m != null
    ? `<div class="v"><b>${f.m} МРП</b><span>${tg(f.m)}${f.s ? ' · ' + esc(f.s) : ''}</span></div>`
    : `<div class="v txt"><b>${esc(f.s)}</b></div>`;
  return `<div class="fine${f.lim ? ' lim' : ''}"><div class="l">${esc(f.t)}${extra}</div>${v}</div>`;
}

function viewLaw(m, idx) {
  const l = m.laws[idx];
  if (!l) return go404();
  frame({ title: l.title, back: '#/m/' + m.id, mod: m.id });
  const key = m.id + '/' + l.id;
  const last = idx === m.laws.length - 1;
  const hasMRP = (l.fines || []).some(f => f.m != null);
  app.innerHTML = `
  <div class="lawhead">
    <span class="counter">Закон ${idx + 1} из ${m.laws.length}</span>
    <h1>${esc(l.title)}</h1>
    <div class="pills"><span class="pill">${esc(l.tag)}</span>${l.isNew ? `<span class="pill new">Новое: ${esc(l.isNew)}</span>` : ''}</div>
  </div>
  <div class="short"><span class="lbl">Коротко</span>${l.short}</div>
  ${l.law ? `<h2>Что написано в законе</h2>${l.law.map(x => `<div class="card lawq">
      <span class="pill acc">${icon('book')}${esc(x.r)}</span>
      ${x.q ? `<p class="q">«${esc(x.q)}»</p>` : ''}${x.s ? `<p class="s">${x.q ? 'Суть: ' : ''}${esc(x.s)}</p>` : ''}
    </div>`).join('')}` : ''}
  <div class="text">${l.text.map(p => `<p>${p}</p>`).join('')}</div>
  ${l.say ? `<div class="box say">${icon('chat')}<div><span class="lbl">Скажи так</span><p class="sayq">${esc(l.say)}</p><button class="copy" data-copy="${esc(l.say.replace(/[«»]/g, ''))}">Скопировать</button></div></div>` : ''}
  ${l.limit ? `<div class="box limit">${icon('ban')}<div><span class="lbl">Где граница</span>${l.limit}</div></div>` : ''}
  ${l.fines ? `<h2>Чем грозит</h2><div class="card fines">${l.fines.map(f => fineRow(f)).join('')}</div>
    ${hasMRP ? `<p class="note">1 МРП в ${MRP_YEAR} году = ${money(MRP)}. Штраф можно оплатить за полцены в течение 7 суток (${m.id === 'money' ? 'закон «Скидка 50% на штраф»' : 'подробно — в модуле «Штрафы и покупки»'}).</p>` : ''}` : ''}
  ${l.life ? `<div class="box life">${icon('bulb')}<div><span class="lbl">В жизни</span>${l.life}</div></div>` : ''}
  <div class="box trap">${icon('alert')}<div><span class="lbl">Подвох</span>${l.trap}</div></div>
  <div class="card quiz">
    <div class="qkind"><span class="pill acc">Проверь себя</span></div>
    <p class="q">${l.check.q}</p>
    <div id="chk"></div>
  </div>
  <details class="sources"><summary>Откуда информация</summary>
    <ul class="src">${l.src.map(k => `<li><a href="${S[k].u}" target="_blank" rel="noopener">${esc(S[k].n)}</a></li>`).join('')}</ul>
  </details>
  <div class="navrow">
    ${idx > 0 ? `<a class="btn" href="#/l/${m.id}/${idx}" aria-label="Предыдущий закон">${icon('left')}</a>` : ''}
    <button class="btn primary" id="done" style="flex:4">${st.learned[key] ? 'Дальше' : 'Понял'}${last ? ' — к тесту' : ''} ${icon('right')}</button>
  </div>`;
  renderQuiz($('#chk'), l.check, ok => { st.checks[key] = ok ? 1 : 0; save(); });
  app.querySelectorAll('.copy').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Скопировано'; }
    catch (e) { b.textContent = 'Не вышло скопировать'; }
    setTimeout(() => { b.textContent = 'Скопировать'; }, 1600);
  });
  $('#done').onclick = () => {
    st.learned[key] = 1; save();
    location.hash = last ? '#/m/' + m.id + '/done' : `#/l/${m.id}/${idx + 2}`;
  };
}

/* ---------- Тест ---------- */
let run = null;
function startRun(key, list) {
  run = { key, list: list.map(q => ({ q, order: shuffle(q.o.map((_, i) => i)), ans: null })), i: 0, done: false };
}
function poolFor(key) {
  if (key === 'exam') return shuffle(MODULES.flatMap(m => m.test.map(q => Object.assign({ mod: m.title }, q)))).slice(0, 20);
  return shuffle(modById(key).test);
}
function viewTest(key, fresh) {
  const m = key === 'exam' ? null : modById(key);
  if (key !== 'exam' && !m) return go404();
  frame({ title: m ? 'Тест: ' + m.title : 'Экзамен', back: m ? '#/m/' + m.id : '#/', mod: m ? m.id : 'exam' });
  if (fresh || !run || run.key !== key) startRun(key, poolFor(key));
  if (run.done) return viewResult();
  const it = run.list[run.i], q = it.q, n = run.list.length;
  const [kname, kcls] = KIND[q.k] || KIND.base;
  app.innerHTML = `
  <div class="testtop"><div class="bar-progress"><i style="width:${run.i / n * 100}%"></i></div><span class="cnt">${run.i + 1} / ${n}</span></div>
  <div class="pills"><span class="pill ${kcls}">${kname}</span>${q.mod ? `<span class="pill">${esc(q.mod)}</span>` : ''}</div>
  <p class="testq">${q.q}</p>
  <div id="tq"></div>
  <div class="sticky-next"><button class="btn primary block" id="next" disabled>${run.i === n - 1 ? 'Результат' : 'Дальше'} ${icon('right')}</button></div>`;
  renderQuiz($('#tq'), q, (ok, chosen) => {
    it.ans = chosen;
    const nb = $('#next'); nb.disabled = false; nb.focus({ preventScroll: true });
    nb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, { order: it.order });
  $('#next').onclick = () => {
    if (run.i < n - 1) { run.i++; viewTest(key); scrollTo(0, 0); }
    else { run.done = true; viewResult(); scrollTo(0, 0); }
  };
}
function viewResult() {
  const key = run.key, m = key === 'exam' ? null : modById(key);
  const n = run.list.length, right = run.list.filter(x => x.ans === x.q.a).length;
  const pct = Math.round(right / n * 100);
  if (!run.retry) { st.best[key] = Math.max(st.best[key] || 0, pct); save(); }
  const wrong = run.list.filter(x => x.ans !== x.q.a);
  const msg = pct === 100 ? ['Идеально!', 'Ты это реально знаешь. Подвохи не сработали.']
    : pct >= 80 ? ['Хорошо!', 'Чуть-чуть до идеала. Глянь ошибки ниже.']
    : pct >= 50 ? ['Неплохо, но подвохи ловят', 'Перечитай законы, где ошибся, и пройди ещё раз.']
    : ['Пока рано', 'Перечитай модуль и попробуй снова — со второго раза заходит лучше.'];
  app.innerHTML = `
  <div class="card result">
    <div class="ring" style="--p:${pct}"><div>${pct}%</div></div>
    <h2>${msg[0]}</h2>
    <p class="muted">${right} из ${n} ${plural(n, 'вопроса', 'вопросов', 'вопросов')} верно${run.retry ? ' · повтор ошибок' : ''}. ${msg[1]}</p>
    <div class="row" style="margin-top:14px">
      <button class="btn primary" id="again">${icon('redo')}Ещё раз</button>
      ${wrong.length ? `<button class="btn" id="wrongOnly">Только ошибки (${wrong.length})</button>` : ''}
    </div>
    <a class="btn ghost block" style="margin-top:8px" href="${m ? '#/m/' + m.id : '#/'}">${m ? 'К модулю' : 'На главную'}</a>
  </div>
  ${wrong.length ? `<h2>Разбор ошибок</h2>${wrong.map(x => `
    <div class="card mist">
      <div class="q">${x.q.q}</div>
      <div class="a y">Твой ответ: ${x.q.o[x.ans]}</div>
      <div class="a c">Правильно: ${x.q.o[x.q.a]}</div>
      <div class="w">${x.q.why}</div>
    </div>`).join('')}` : ''}`;
  $('#again').onclick = () => { viewTest(key, true); scrollTo(0, 0); };
  if (wrong.length) $('#wrongOnly').onclick = () => {
    startRun(key, shuffle(wrong.map(x => x.q))); run.retry = true; viewTest(key); scrollTo(0, 0);
  };
}

/* ---------- Шпаргалка ---------- */
const DEADLINES = [
  ['Административное задержание', '3 часа', 'с минуты фактического задержания', 'jail', 'hours'],
  ['Скидка 50% на штраф', '7 суток', 'без выходных и праздников', 'money', 'half'],
  ['Жалоба на штраф', '10 суток', 'со дня вручения постановления', 'money', 'appeal'],
  ['Полная оплата штрафа', '30 суток', 'со вступления постановления в силу', 'money', 'pay'],
  ['Жалоба на полицейского в «Закон и порядок»', '20 раб. дней', 'срок рассмотрения', 'home', 'complain'],
  ['Возврат товара без брака', '14 дней', 'календарных, с передачи товара', 'money', 'return14'],
  ['Ответ продавца на претензию', '10 дней', 'календарных', 'money', 'defect'],
  ['Требования по браку без гарантии', '2 года', 'с передачи товара', 'money', 'defect'],
  ['Пересдача теории по направлению', '2 месяца', 'иначе права прекращают', 'drive', 'speed'],
  ['Европротокол: предел ущерба', '100 МРП', tg(100), 'drive', 'dtp']
];
function viewCheat() {
  frame({ title: 'Шпаргалка', back: '#/' });
  app.innerHTML = `
  <h1>Шпаргалка</h1>
  <p class="muted">Статьи, фразы, сроки и штрафы в одном месте. Нажми на строку, чтобы открыть закон.</p>
  <input class="search" id="q" type="search" placeholder="Поиск: досмотр, телефон, 789, адвокат…" autocomplete="off">
  <div id="res" class="cheat"></div>`;
  const res = $('#res');
  const draw = (raw) => {
    const q = raw.trim().toLowerCase();
    const hit = (...t) => !q || t.join(' ').toLowerCase().includes(q);
    let out = '';
    const pol = MODULES.filter(m => POLICE_IDS.includes(m.id));
    const arts = [];
    pol.forEach(m => m.laws.forEach((l, i) => (l.law || []).forEach(x => {
      if (hit(x.r, x.q || '', x.s || '', l.title)) arts.push(`<a href="#/l/${m.id}/${i + 1}"><div class="art"><b>${esc(x.r)}</b><span>${esc(x.s || x.q)}</span></div></a>`);
    })));
    if (arts.length) out += `<h2>${icon('book')}Статьи для разговора с полицией</h2><div class="card arts">${arts.join('')}</div>`;
    const says = [];
    pol.forEach(m => m.laws.forEach((l, i) => { if (l.say && hit(l.title, l.say)) says.push(`<a href="#/l/${m.id}/${i + 1}"><div class="art"><b>${esc(l.title)}</b><span>${esc(l.say)}</span></div></a>`); }));
    if (says.length) out += `<h2>${icon('chat')}Готовые фразы</h2><div class="card arts">${says.join('')}</div>`;
    const dl = DEADLINES.filter(d => hit(d[0], d[1], d[2]));
    if (dl.length) out += `<h2>Сроки и цифры</h2><div class="card fines">${dl.map(d => {
      const mm = modById(d[3]), i = mm.laws.findIndex(l => l.id === d[4]);
      return `<a href="#/l/${d[3]}/${i + 1}"><div class="fine"><div class="l">${esc(d[0])}</div><div class="v"><b>${esc(d[1])}</b><span>${esc(d[2])}</span></div></div></a>`;
    }).join('')}</div>`;
    for (const m of MODULES) {
      const rows = [];
      m.laws.forEach((l, i) => (l.fines || []).forEach(f => {
        if (f.lim) return;
        if (hit(l.title, f.t, f.s || '', f.m != null ? f.m + ' мрп' : '')) rows.push(`<a href="#/l/${m.id}/${i + 1}">${fineRow(f, `<small>${esc(l.title)}</small>`)}</a>`);
      }));
      if (rows.length) out += `<h2>${icon(m.icon)}${esc(m.title)}</h2><div class="card fines">${rows.join('')}</div>`;
    }
    res.innerHTML = out || `<p class="empty">Ничего не нашлось. Попробуй другое слово.</p>`;
  };
  draw('');
  $('#q').addEventListener('input', e => draw(e.target.value));
}

/* ---------- О сайте ---------- */
function viewAbout() {
  frame({ title: 'Источники', back: '#/' });
  app.innerHTML = `
  <h1>Как это работает</h1>
  <p>Сначала — твои права в разговоре с полицией: на дороге, на улице, при задержании и дома. В каждом законе есть номер статьи, текст закона, что сказать и где граница, которую нельзя переходить. Потом — штрафы ПДД и покупки.</p>
  <p>Главное правило: <b>на месте спокойно называешь статью, снимаешь на видео и выполняешь законные требования, а спор выигрываешь потом — жалобой</b>. Неповиновение полиции (ст. 667 КоАП) — это 30 МРП или арест до 15 суток, даже если полицейский был неправ.</p>
  <p>Почти все штрафы в Казахстане считаются в <b>МРП</b> — месячных расчётных показателях. В ${MRP_YEAR} году 1 МРП = <b>${money(MRP)}</b>. МРП меняется каждый год, поэтому учи число МРП: так знания не устареют.</p>
  <p>Прогресс и результаты тестов хранятся только на этом устройстве, в браузере.</p>
  <div class="box trap">${icon('alert')}<div><span class="lbl">Важно</span>Это учебный сайт, а не юридическая консультация. Данные проверены на ${DATA_DATE}. Законы меняются — в спорной ситуации сверяйся с <a href="https://adilet.zan.kz" target="_blank" rel="noopener">adilet.zan.kz</a> или иди к юристу.</div></div>
  <h2>Источники</h2>
  <ul class="src">${Object.values(S).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.n)}</a></li>`).join('')}</ul>`;
}

function go404() {
  frame({ title: 'Не найдено', back: '#/' });
  app.innerHTML = `<p class="empty">Такой страницы нет.</p><a class="btn primary block" href="#/">На главную</a>`;
}

/* ---------- Роутер ---------- */
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [a, b, c] = p;
  if (!a) viewHome();
  else if (a === 'm' && modById(b)) {
    viewModule(modById(b));
    if (c === 'done') setTimeout(() => $('.testcta') && $('.testcta').scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }
  else if (a === 'l' && modById(b)) viewLaw(modById(b), (parseInt(c, 10) || 1) - 1);
  else if (a === 't' && b) viewTest(b, true);
  else if (a === 'cheat') viewCheat();
  else if (a === 'about') viewAbout();
  else go404();
  if (c !== 'done') scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);

/* Клавиатура в тесте: 1–4 выбрать, Enter — дальше */
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  const opts = [...document.querySelectorAll('#tq .opt, #chk .opt')];
  if (/^[1-5]$/.test(e.key) && opts[e.key - 1] && !opts[0].disabled) opts[e.key - 1].click();
  if (e.key === 'Enter' && $('#next') && !$('#next').disabled && document.activeElement !== $('#next')) $('#next').click();
});

applyTheme();
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
})();
