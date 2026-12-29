(() => {
'use strict';
const icons = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  outside: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v18m-8-8 8 8 8-8',
  back: 'M20 12H4m7-7-7 7 7 7',
  up: 'M12 21V3M4 11l8-8 8 8',
  play: 'M6 4v16l13-8Z',
  pause: 'M8 5v14m8-14v14',
  close: 'M5 5l14 14m0-14L5 19',
  plus: 'M4 12h16M12 4v16',
  menu: 'M2 8h20M2 16h20',
  tick: 'M4 12l5 5L20 6',
};
function icon(id) {
  return `<svg class="icon ${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
}
if (typeof module !== 'undefined') module.exports = { icon };

'use strict';
// All interactions stay within the mounted example. No uploads or live bookings.
function mountDemo(host, p) {
  const local = (q) => host.querySelector(q);
  const number = (n) => n.toLocaleString(t('ru-RU', 'en-US'), { maximumFractionDigits: 2 });
  const restart = t('Сначала', 'Restart');
  const label = {
    clinic: t('ИИ-регистратура', 'AI reception'),
    english: t('Тренировка слов', 'Vocabulary practice'),
    import: t('Проверка прайса', 'Price list check'),
    scout: t('Фильтр вакансий', 'Job filter'),
    sales: t('Продажи · 2026', '2026 sales'),
  }[p.key];
  const mark = {
    clinic:
      'M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z M8 8V5q0-1 1-1h6q1 0 1 1v3 M12 11v6 M9 14h6',
    english: 'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-5-2-10 1v14',
    import: 'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2z M4 9h16 M4 15h16 M10 9v12',
    scout: 'M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M17 17l5 5 M8 11l2 2 4-4',
    sales: 'M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z',
  }[p.key];
  host.classList.add('demo-host', 'demo-' + p.key);
  host.innerHTML = `<section class="demo-box" aria-label="${label}">
    <div class="demo-head"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${mark}"/></svg>${label}</span>
    <small>${t('Демо', 'Demo')}</small></div><div class="demo-body"></div></section>`;
  const content = local('.demo-body');
  const button = (action, text, cls = '') =>
    `<button type="button" class="demo-${cls || 'primary'}" data-do="${action}">${text}</button>`;
  function show(html) {
    const focused = content.contains(document.activeElement);
    content.innerHTML = html;
    if (focused) local('button:not(:disabled), select, input')?.focus({ preventScroll: true });
  }
  function listen(action) {
    content.onclick = (e) => {
      const btn = e.target.closest('button[data-do]');
      if (btn && !btn.disabled) action(btn.dataset.do, btn);
    };
  }
  const done = `<span class="demo-done">${icon('tick')}</span>`;
  function clinic() {
    const times = ['17:30', '18:00', '18:30'];
    let time;
    function open() {
      time = times[0];
      show(`<div class="demo-chat">
        <div>${t('Хочу к неврологу в центре. Есть время завтра после 17 часов?', 'Can I see a neurologist downtown tomorrow after 5 pm?')}</div>
        <div>${t('В Центральном филиале есть три окна. Какое время вам подойдёт?', 'Our Central branch has three openings. What time works for you?')}</div>
        </div><div class="demo-choices">${times.map((v, i) => `<button type="button" aria-pressed="${!i}" data-do="time">${v}</button>`).join('')}</div>
        ${button('confirm', t('Подтвердить запись', 'Confirm appointment') + ' ' + icon('arrow'))}`);
    }
    open();
    listen((action, btn) => {
      if (action === 'time') {
        time = btn.textContent;
        content.querySelectorAll('[data-do=time]').forEach((x) => x.setAttribute('aria-pressed', x === btn));
      } else if (action === 'confirm') {
        show(`<div class="demo-center" role="status">${done}<strong>${t('Приём в расписании', 'Appointment booked')}</strong>
          <div>${t('Невролог · Завтра', 'Neurology · Tomorrow')} · ${time}</div>
          <div class="demo-note">${t('Проведите учебную оплату и посмотрите, как изменится отчёт клиники.', 'Simulate a payment and see how it changes the clinic’s report.')}</div></div>
          ${button('pay', t('Учесть оплату 3 200 ₽', 'Record ₽3,200 payment'))}${button('reset', t('Выбрать другое время', 'Choose another time'), 'link')}`);
      } else if (action === 'pay') {
        show(`<div class="demo-center" role="status"><div>${t('Выручка сети после приёма', 'Network revenue after the visit')}</div>
          <strong class="demo-number">${number(524700)} ₽</strong>
          <span class="demo-gain">+ ${number(3200)} ₽</span>
          <div class="demo-note">${t('До оплаты в отчёте было 521 500 ₽. Система учла один приём в', 'The report showed ₽521,500 before payment. One visit has been counted at')} ${time}.</div></div>${button('reset', restart)}`);
      } else open();
    });
  }
  function english() {
    const quiz = [
      [
        'figure out',
        'I need to figure out why the import failed.',
        t('разобраться', 'understand'),
        t('отменить', 'cancel'),
      ],
      [
        'follow up',
        'I’ll follow up with the clinic tomorrow.',
        t('связаться повторно', 'check back'),
        t('перенести встречу', 'reschedule'),
      ],
      ['set up', 'Let’s set up daily reports.', t('настроить', 'configure'), t('удалить', 'delete')],
    ];
    let i = 0,
      score = 0;
    function ask() {
      const [word, line, correct, other] = quiz[i];
      const choices = [correct, other];
      if (i === 1) choices.reverse();
      show(`<div class="demo-flash"><small>${i + 1} / ${quiz.length}</small><strong lang="en">${word}</strong>
        <span lang="en">${line}</span></div>
        <div class="demo-answers">${choices.map((text) => button(text === correct ? 'yes' : 'no', text, 'answer')).join('')}</div>
        <div class="demo-result" aria-live="polite">${t('Выберите перевод', 'Choose the meaning')}</div>`);
    }
    ask();
    listen((action) => {
      if (action === 'next') {
        i++;
        if (i < quiz.length) return ask();
        return show(`<div class="demo-center" role="status">${done}<strong>${t('Верных ответов', 'Correct answers')} — ${score} / ${i}</strong>
        <span class="demo-note">${quiz.map((item) => item[0]).join(' · ')}</span></div>${button('reset', t('Повторить', 'Practice again'))}`);
      }
      if (action === 'reset') {
        i = score = 0;
        return ask();
      }
      if (action === 'yes') score++;
      content.querySelectorAll('.demo-answer').forEach((btn) => {
        btn.disabled = true;
        const correct = btn.dataset.do === 'yes';
        btn.classList.add(correct ? 'demo-right' : action === 'no' ? 'demo-wrong' : 'demo-muted');
        if (correct || action === 'no') btn.insertAdjacentHTML('beforeend', icon(correct ? 'tick' : 'close'));
      });
      local('.demo-result').innerHTML = button(
        'next',
        (i === 2 ? t('Итог', 'Results') : t('Дальше', 'Next')) + ' ' + icon('arrow'),
        'link',
      );
      local('[data-do=next]').focus({ preventScroll: true });
    });
  }
  function importer() {
    const rows = [
      [t('Осмотр', 'Checkup'), 1200, 101],
      [t('УЗИ', 'Ultrasound'), 2400, 102],
      [t('Контроль', 'Follow-up'), 900, null],
    ];
    const labels = { 101: t('Приём', 'Visit'), 102: t('Диагностика', 'Diagnostics') };
    function table() {
      show(`<div class="demo-table"><table><thead><tr><th>${t('Услуга', 'Service')}</th><th>${t('Цена, ₽', 'Price, ₽')}</th><th>${t('Категория', 'Category')}</th></tr></thead>
      <tbody>${rows
        .map(
          ([name, price, id]) =>
            `<tr><td>${name}</td><td>${number(price)}</td><td>${
              id
                ? labels[id]
                : `<select aria-label="${t('Категория для услуги «Контроль»', 'Follow-up category')}"><option value="">${t('Выбрать', 'Choose')}</option>${Object.entries(
                    labels,
                  )
                    .map(([v, s]) => `<option value="${v}">${s}</option>`)
                    .join('')}</select>`
            }</td></tr>`,
        )
        .join('')}</tbody></table></div>
      <div class="demo-note" role="status"></div>${button('convert', t('Собрать JSON', 'Generate JSON') + ' ' + icon('arrow'))}`);
      const select = local('select');
      function check() {
        local('[data-do=convert]').disabled = !select.value;
        local('.demo-note').textContent = select.value
          ? t('Все три услуги готовы к импорту.', 'All three services are ready to import.')
          : t(
              'Две услуги найдены. Уточните категорию для «Контроля».',
              'Two matches found. Choose a category for Follow-up.',
            );
      }
      select.onchange = check;
      check();
    }
    table();
    listen((action) => {
      if (action === 'reset') return table();
      const data = rows.map(([service, price, category]) => ({
        service,
        price,
        category: category ?? Number(local('select').value),
      }));
      show(
        `<pre class="demo-code" tabindex="0"></pre><div class="demo-note" role="status">${t('В JSON записаны услуги, цены и коды категорий.', 'JSON includes services, prices and category IDs.')}</div>${button('reset', t('Вернуться к прайсу', 'Back to price list'))}`,
      );
      local('pre').textContent =
        '[\n' +
        data
          .map((item) => '  ' + JSON.stringify(item).replaceAll('":', '": ').replaceAll(',"', ', "'))
          .join(',\n') +
        '\n]';
    });
  }
  function scout() {
    // Synthetic scores for illustrating the second pass of the workflow.
    const jobs = [
      'AI Engineer',
      'Python Developer',
      'LLM Engineer',
      'Automation Engineer',
      'ML Engineer',
      'n8n Developer',
      'Backend Engineer',
      'Data Engineer',
      'AI Analyst',
      'QA Engineer',
      'Product Analyst',
      'DevOps Engineer',
      'Cloud Engineer',
      'Support Engineer',
      'Data Analyst',
      'Frontend Developer',
      'AI Researcher',
      'Systems Analyst',
      'Project Manager',
      'SQL Developer',
      'Product Manager',
      'Business Analyst',
      'Web Developer',
    ];
    const scores = [
      98, 96, 93, 91, 89, 87, 86, 84, 82, 80, 78, 76, 74, 72, 70, 68, 66, 64, 62, 60, 58, 56, 54,
    ];
    show(`<div class="demo-filter">
      <label>${t('Минимальное совпадение', 'Minimum match')}<output>90%</output><input type="range" min="50" max="100" step="1" value="90"></label>
      <span class="demo-note" role="status"></span></div>
      <div class="demo-jobs" tabindex="0" aria-label="${t('Подходящие вакансии', 'Matching jobs')}">${jobs.map((name, i) => `<div><span>${name}</span><b>${scores[i]}%</b></div>`).join('')}</div>`);
    const slider = local('input');
    slider.oninput = () => {
      const limit = Number(slider.value);
      slider.style.setProperty('--level', (limit - 50) * 2 + '%');
      local('output').textContent = limit + '%';
      const count = scores.filter((n) => n >= limit).length;
      local('.demo-note').textContent =
        t('Совпадений в примере — ', 'Showing ') + count + t(' из 23', ' of 23 sample jobs');
      content.querySelectorAll('.demo-jobs div').forEach((row, i) => (row.hidden = scores[i] < limit));
      local('.demo-jobs').scrollTop = 0;
      local('.demo-jobs').dataset.empty = count
        ? ''
        : t('Снизьте порог, чтобы увидеть вакансии.', 'Lower the threshold to see matches.');
    };
    slider.oninput();
  }
  function sales() {
    // RUB finance metrics from sales-ai-analyst/tests/expected.json, Sep previous, Sep, Oct.
    const months = t(['Август', 'Сентябрь', 'Октябрь'], ['August', 'September', 'October']);
    const values = [
      [100, 900, 3409.99],
      [1, 3, 14],
      [100, 300, 243.57],
    ];
    const metrics = t(['Выручка', 'Заказы', 'Средний чек'], ['Revenue', 'Orders', 'Avg. order']);
    let m = 0,
      selected = 2;
    show(`<div class="demo-choices">${metrics.map((s, i) => button('metric' + i, s, 'metric')).join('')}</div>
      <div class="demo-total" role="status"></div>
      <div class="demo-bars">${months.map((s, i) => `<button type="button" data-do="month${i}"><span></span>${s}</button>`).join('')}</div>
      <div class="demo-note">${t('Тестовые заказы · Дата оплаты', 'Sample orders · By payment date')}</div>`);
    function paint() {
      const list = values[m],
        unit = m === 1 ? '' : ' ₽';
      content.querySelectorAll('.demo-metric').forEach((btn, i) => btn.setAttribute('aria-pressed', i === m));
      content.querySelectorAll('.demo-bars button').forEach((btn, i) => {
        btn.setAttribute('aria-pressed', i === selected);
        btn.setAttribute('aria-label', months[i] + ' ' + number(list[i]) + unit);
        btn.firstChild.style.height = (list[i] / Math.max(...list)) * 80 + '%';
      });
      local('.demo-total').innerHTML =
        `<strong>${number(list[selected])}${unit}</strong><span>${months[selected]}</span>`;
    }
    listen((a) => {
      if (a.startsWith('month')) selected = Number(a.slice(-1));
      else m = Number(a.slice(-1));
      paint();
    });
    paint();
  }
  ({ clinic, english, import: importer, scout, sales })[p.key]();
}

function initProfile() {
  const root = document.querySelector('.bio-section');
  const panel = root.querySelector('.bio-comparison');
  const choices = [...panel.querySelectorAll('button')];
  const values = panel.querySelector('.bio-values');
  const ticks = [...panel.querySelectorAll('.bio-scale i')];
  const times = [
    [t('≈ 2 ч', '≈ 2 h'), t('10–15 мин', '10–15 min'), 15 / 120],
    [t('40–50 мин', '40–50 min'), t('≈ 10 мин', '≈ 10 min'), 10 / 50],
  ];
  function compare(index, animate) {
    const [before, after, fraction] = times[index];
    panel.style.setProperty('--shift', index);
    choices.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    values.innerHTML = `<div><small>${t('Вручную', 'By hand')}</small>${before}</div>
      ${icon('arrow')}<div><small>${t('После автоматизации', 'After automation')}</small>${after}</div>`;
    // Approximate upper ends of the time ranges at this scale.
    ticks.forEach((tick, i) => tick.classList.toggle('bio-kept', i < Math.round(fraction * ticks.length)));
    if (animate && !reduced.matches) {
      [...values.children].forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 420, delay: i * 55, fill: 'backwards', easing: 'cubic-bezier(.16,.84,.3,1)' },
        ),
      );
      ticks.forEach((tick, i) =>
        tick.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.38)' }, { transform: 'scaleY(1)' }], {
          duration: 330,
          delay: i * 8,
          easing: 'ease-in-out',
        }),
      );
    }
  }
  compare(0, false);
  choices.forEach((btn, i) =>
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'false') compare(i, true);
    }),
  );
  const jobs = [...root.querySelectorAll('.bio-role')];
  jobs.forEach((btn) => (btn.nextElementSibling.inert = btn.getAttribute('aria-expanded') !== 'true'));
  jobs.forEach((btn) =>
    btn.addEventListener('click', () => {
      const opening = btn.getAttribute('aria-expanded') === 'false';
      jobs.forEach((job) => {
        const active = job === btn && opening;
        job.setAttribute('aria-expanded', active);
        job.nextElementSibling.inert = !active;
      });
    }),
  );
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('bio-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -5% 0px' },
    );
    [panel, ...root.querySelectorAll('.bio-row,.bio-intro')].forEach((el) => {
      el.classList.add('bio-ready');
      observer.observe(el);
    });
  }
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const en = document.documentElement.lang === 'en';
const t = (ru, english) => (en ? english : ru);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const num = (n) => String(n).padStart(2, '0');
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const { steps, projects, accents } = JSON.parse($('#site-data').textContent);

const burger = $('.burger'),
  nav = $('#links');
function menu(open) {
  burger.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
  burger.innerHTML = icon(open ? 'close' : 'menu');
  if (open) nav.querySelector('a').focus({ preventScroll: true });
}
burger.onclick = () => menu(!nav.classList.contains('open'));
nav.addEventListener('click', (e) => {
  if (nav.classList.contains('open') && e.target.closest('a')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    burger.focus({ preventScroll: true });
  }
});
function closeOutside(e) {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) menu(false);
}
document.addEventListener('focusin', closeOutside);
document.addEventListener('pointerdown', closeOutside);
matchMedia('(max-width:760px)').addEventListener('change', () => menu(false));

const modal = $('.screens');
$('.shots').onclick = () => modal.showModal();
$('.close-shots').onclick = () => modal.close();
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.close();
    return;
  }
  const step = e.target.closest('.steps button');
  if (!step) return;
  const [file, , caption] = steps[step.dataset.index];
  const shot = modal.querySelector('img');
  shot.src = 'assets/' + file + '.png';
  shot.alt = modal.querySelector('figcaption').textContent = caption;
  if (!reduced.matches)
    shot.animate(
      [
        { opacity: 0.3, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'ease-out' },
    );
  $$('.steps button').forEach((b) => b.setAttribute('aria-pressed', b === step));
});
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add('seen');
        observer.unobserve(entry.target);
      }
  },
  { rootMargin: '0px 0px -3% 0px' },
);
$$('.reveal').forEach((el) => observer.observe(el));
initProfile();

const count = projects.length;
const wrap = (n) => ((n % count) + count) % count;
const fromCenter = (n) => wrap(n + count / 2) - count / 2;
const ease = (n) => n * n * (3 - 2 * n);
const localFile = location.protocol === 'file:';
function readLocation() {
  const [section, key] = location.hash.slice(1).split('/');
  const param = key || new URLSearchParams(location.search).get('project');
  return { section, index: projects.findIndex((p) => p.key === param) };
}
const firstView = readLocation();
const initial = Math.max(0, firstView.index);
const jump = t('Смотреть проект', 'Explore project');
const features = $$('.feature');
features.forEach((f, i) => mountDemo(f.querySelector('.playground'), projects[i]));
const covers = $$('.cover'),
  dots = $$('.dots button'),
  stage = $('.stage'),
  belt = $('.belt');
const player = $('.player'),
  toggle = $('.toggle'),
  switches = $$('.switcher button');
const intro = $('.welcome'),
  detail = $('#detail'),
  controls = $('.control-row');
const layouts = covers.map((c) => ({
  head: c.querySelector('.art-heading'),
  layer: c.querySelector('.art-layer'),
}));
let position = initial,
  target = initial,
  speed = 0,
  chosen = initial;
let drag = null,
  wheelTimer,
  scrollingWheel = false,
  noClick = 0;
let tiltX = 0,
  tiltY = 0,
  mouseX = 0,
  mouseY = 0;
let auto = !reduced.matches && firstView.index < 0,
  elapsed = 0,
  hovering = false,
  focused = false;
let pendingFocus = false;
let lastFrame = 0,
  frameID = 0,
  entryTime = performance.now(),
  entering = !reduced.matches;
let geometryDirty = true,
  scrollDirty = true,
  turn = 0,
  reverseSide = false;
const dims = {},
  DURATION = 8800;
const mobile = matchMedia('(max-width:760px)');
// Local files can only change the fragment via pushState. HTTP links also
// work without scripting, with native anchors, history and language pages.
function saveSelection(section, push = false) {
  const url = new URL(location.href);
  const key = projects[chosen].key;
  if (localFile) url.hash = (section || 'home') + '/' + key;
  else {
    url.searchParams.set('project', key);
    url.hash = section;
  }
  if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](null, '', url);
  languageLinks();
}
function languageLinks() {
  const { section } = readLocation();
  const destination = ['detail', 'about', 'contact', 'projects'].includes(section) ? '#' + section : '';
  $$('.lang a').forEach((a) => {
    a.href = (a.lang === 'en' ? 'en.html' : 'index.html') + '?project=' + projects[chosen].key + destination;
  });
}
function restoreLocation() {
  const { index, section } = readLocation();
  if (index >= 0 && index !== chosen) {
    position = index;
    select(index, 'history');
  }
  if (localFile && index >= 0 && ['home', 'detail', 'projects'].includes(section)) {
    document.getElementById(section).scrollIntoView({ behavior: 'instant' });
  }
  languageLinks();
  invalidate();
}
addEventListener('popstate', () => {
  interruptTravel();
  restoreLocation();
});
addEventListener('hashchange', languageLinks);
function start() {
  if (!frameID && !document.hidden) frameID = requestAnimationFrame(frame);
}
function setPlay(v) {
  auto = v;
  elapsed = 0;
  toggle.innerHTML = icon(auto ? 'pause' : 'play');
  toggle.title = auto ? t('Остановить показ', 'Pause slideshow') : t('Включить показ', 'Play slideshow');
  toggle.setAttribute('aria-label', toggle.title);
  stage.classList.toggle('still', !v);
  start();
}
function renderSelection(source) {
  chosen = wrap(target);
  const p = projects[chosen];
  covers.forEach((card, i) => {
    const active = chosen === i;
    card.tabIndex = active ? 0 : -1;
    card.setAttribute('aria-current', active);
    card.setAttribute('aria-label', (active ? jump + ' — ' : '') + projects[i].title);
    dots[i].setAttribute('aria-pressed', active);
    features[i].hidden = !active;
    if (active) card.classList.add('perform');
    else card.classList.remove('perform');
  });
  document.documentElement.style.setProperty('--tone', accents[chosen]);
  $('.case-count').textContent = num(chosen + 1) + ' / ' + num(count);
  if (source === 'manual') saveSelection(readLocation().section === 'projects' ? 'projects' : '');
  else if (source === 'detail') saveSelection('detail');
  else languageLinks();
  if (source === 'manual') $('#announce').textContent = p.title + ', ' + (chosen + 1) + ' / ' + count;
  if (source === 'detail' && !reduced.matches) {
    features[chosen].animate(
      [
        { opacity: 0, translate: '0 16px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 480, easing: 'cubic-bezier(.15,.83,.3,1)' },
    );
  }
  elapsed = 0;
  geometryDirty = true;
  start();
}
function select(n, source = 'manual', impulse = 0) {
  if (source !== 'auto') setPlay(false);
  entering = false;
  speed = impulse;
  target = n;
  if (reduced.matches || source === 'detail') {
    position = target;
    speed = 0;
  }
  renderSelection(source);
}
// A click and a manual scroll share the same timeline. A real user gesture
// immediately takes control back, including midway through the transition.
let travelFrame = 0;
function interruptTravel() {
  cancelAnimationFrame(travelFrame);
  travelFrame = 0;
}
function travel(end, focus) {
  interruptTravel();
  const startY = scrollY,
    startTime = performance.now();
  const duration = reduced.matches ? 0 : mobile.matches ? 790 : 1220;
  function step(now) {
    const t = duration && !reduced.matches ? clamp((now - startTime) / duration) : 1;
    const k = 0.5 - 0.5 * Math.cos(t * Math.PI);
    window.scrollTo({ top: startY + (end - startY) * k, behavior: 'instant' });
    if (t < 1) travelFrame = requestAnimationFrame(step);
    else {
      travelFrame = 0;
      requestAnimationFrame(() => focus?.focus({ preventScroll: true }));
    }
  }
  travelFrame = requestAnimationFrame(step);
}
for (const event of ['pointerdown', 'wheel', 'keydown', 'touchstart'])
  addEventListener(event, interruptTravel, { passive: true, capture: true });
function goToCase() {
  setPlay(false);
  if (readLocation().index !== chosen) saveSelection('');
  saveSelection('detail', true);
  travel(detail.getBoundingClientRect().top + scrollY, features[chosen].querySelector('h2'));
}
for (const a of $$('.read,.skip'))
  a.onclick = (e) => {
    e.preventDefault();
    goToCase();
  };
$('.return').onclick = (e) => {
  e.preventDefault();
  saveSelection('');
  travel(0, covers[chosen]);
};
$('.prev').onclick = () => select(target - 1);
$('.next').onclick = () => select(target + 1);
switches.forEach((b, i) => (b.onclick = () => select(target + (i ? 1 : -1), 'detail')));
toggle.onclick = () => {
  setPlay(!auto);
  focused = false;
  hovering = false;
};
dots.forEach((b, i) => (b.onclick = () => select(target + fromCenter(i - chosen))));
covers.forEach((card, i) => {
  card.onclick = (e) => {
    if (e.detail && performance.now() < noClick) return;
    if (i === chosen) goToCase();
    else select(target + fromCenter(i - chosen));
  };
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') pendingFocus = false;
  if (modal.open) {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      const shots = $$('.steps button'),
        current = shots.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
      shots[(current + (e.key === 'ArrowRight' ? 1 : -1) + shots.length) % shots.length].click();
    }
    return;
  }
  if (pendingFocus && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    pendingFocus = false;
    goToCase();
    return;
  }
  if (
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.closest('input,select,textarea,#detail,#about,footer') ||
    !['ArrowRight', 'ArrowLeft'].includes(e.key)
  )
    return;
  if (!dims.flight?.active || nav.classList.contains('open')) return;
  e.preventDefault();
  pendingFocus = pendingFocus || e.target.matches('.cover');
  select(target + (e.key === 'ArrowRight' ? 1 : -1));
});
addEventListener(
  'pointerdown',
  () => {
    pendingFocus = false;
  },
  { capture: true },
);
stage.addEventListener('pointerenter', (e) => {
  if (e.pointerType === 'mouse') hovering = true;
});
stage.addEventListener('pointerleave', () => {
  hovering = false;
  mouseX = mouseY = 0;
  start();
});
stage.addEventListener('pointerdown', (e) => {
  if (!dims.flight?.active || !e.isPrimary || e.button !== 0 || scrollingWheel) return;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    origin: position,
    start: target,
    last: e.clientX,
    time: e.timeStamp,
    v: 0,
    locked: false,
  };
});
stage.addEventListener('pointermove', (e) => {
  if (!drag) {
    if (dims.flight?.active && e.pointerType === 'mouse' && !reduced.matches) {
      const r = belt.getBoundingClientRect();
      mouseX = clamp((2 * (e.clientX - r.left)) / r.width - 1, -1, 1);
      mouseY = clamp((2 * (e.clientY - r.top)) / r.height - 1, -1, 1);
      start();
    }
    return;
  }
  if (e.pointerId !== drag.id) return;
  if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
    cancelDrag();
    return;
  }
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.locked) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      drag = null;
      return;
    }
    stage.setPointerCapture(e.pointerId);
    drag.locked = true;
    entering = false;
    speed = 0;
    mouseX = mouseY = 0;
    setPlay(false);
    stage.classList.add('grab');
  }
  const span = belt.clientWidth * 0.92;
  const dt = Math.max(4, e.timeStamp - drag.time);
  drag.v = drag.v * 0.48 + ((((drag.last - e.clientX) / dt) * 1000) / span) * 0.52;
  drag.last = e.clientX;
  drag.time = e.timeStamp;
  position = drag.origin - dx / span;
  start();
});
function endDrag(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  drag = null;
  stage.classList.remove('grab');
  if (!d.locked) {
    start();
    return;
  }
  noClick = performance.now() + 240;
  const v = e.timeStamp - d.time > 95 ? 0 : clamp(d.v, -4.8, 4.8);
  const offset = position - d.origin;
  const bias = clamp(v * 0.136, -0.64, 0.64);
  let page = Math.round(position + bias);
  if (page === d.start && Math.abs(offset) > 0.14 && Math.sign(v) * Math.sign(offset) >= 0)
    page += Math.sign(offset);
  const cancelled = e.type === 'pointercancel';
  select(cancelled ? d.start : page, 'manual', cancelled ? 0 : v);
}
function cancelDrag() {
  if (drag) endDrag({ pointerId: drag.id, type: 'pointercancel', timeStamp: performance.now() });
}
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
addEventListener('blur', cancelDrag);
// Touch implicitly captures on the pressed button. Transferring capture to
// the belt fires a bubbling loss on that button. Only our own loss ends drag.
stage.onlostpointercapture = (e) => {
  if (e.target === stage) endDrag(e);
};
stage.addEventListener(
  'wheel',
  (e) => {
    if (
      !dims.flight?.active ||
      e.ctrlKey ||
      drag ||
      Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.25 ||
      Math.abs(e.deltaX) < 0.5
    )
      return;
    e.preventDefault();
    if (!scrollingWheel) {
      scrollingWheel = true;
      entering = false;
      setPlay(false);
      speed = 0;
    }
    const dx = e.deltaX * (e.deltaMode === 1 ? 20 : 1);
    position += dx / belt.clientWidth;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      scrollingWheel = false;
      const d = position - target;
      select(Math.abs(d) > 0.17 && Math.abs(d) < 0.5 ? target + Math.sign(d) : Math.round(position));
    }, 105);
    start();
  },
  { passive: false },
);
for (const region of [stage, player]) {
  region.addEventListener('focusin', () => {
    focused = true;
  });
  region.addEventListener('focusout', () => {
    focused = false;
    start();
  });
}
function measure() {
  const widget = features[chosen].querySelector('.playground');
  // Never use the animated box as its own target when resizing.
  const transform = widget.style.transform;
  widget.style.transform = 'none';
  const base = belt.getBoundingClientRect(),
    end = widget.getBoundingClientRect();
  widget.style.transform = transform;
  dims.w = base.width;
  dims.h = base.height;
  dims.start = scrollY + base.top;
  dims.dx = end.left + end.width / 2 - innerWidth / 2;
  dims.dy = end.top + end.height / 2 - base.top - base.height / 2;
  dims.endWidth = end.width;
  dims.endHeight = end.height;
  dims.detail = scrollY + detail.getBoundingClientRect().top;
  dims.docWidth = document.documentElement.clientWidth;
  dims.phone = mobile.matches;
  geometryDirty = false;
  scrollDirty = true;
}
function timeline() {
  const y = scrollY;
  const full = !reduced.matches && !dims.phone && innerHeight >= 580;
  const end = dims.detail - 24;
  const begin = clamp(dims.start - innerHeight * 0.285 + 12, 0, dims.start - 20);
  const p = full ? clamp((y - begin) / (end - begin)) : 0;
  const small = !full && !reduced.matches ? clamp((y - begin) / dims.h) : 0;
  const fadeIn = full ? ease(clamp((p - 0.36) / 0.22)) : 1;
  const slide = ease(clamp((p - 0.09) / 0.46));
  const move = ease(clamp((p - 0.19) / 0.5));
  const offset = -Math.sin(Math.PI * p) * Math.min(dims.h * 0.32, innerHeight * 0.16);
  if (p > 0.61) reverseSide = true;
  if (p < 0.55) reverseSide = false;
  // Fast scrollbar jumps and reduced motion must land on the correct side.
  if (!full || (!travelFrame && (p === 1 || p < 0.12))) turn = +reverseSide;
  // Match the cover to the actual live widget, even after a language or size change.
  const blend = ease(clamp((p - 0.31) / 0.36));
  dims.flight = {
    p,
    small,
    full,
    x: dims.dx * slide,
    y: dims.dy * move + offset,
    expand: Math.sin(Math.PI * slide) * 0.065,
    sx: 1 + (dims.endWidth / dims.w - 1) * blend,
    sy: 1 + (dims.endHeight / dims.h - 1) * blend,
    spread: ease(clamp(p * 2.7 + small * 0.72)),
    opacity: 1 - ease(clamp((small - 0.73) * 4)),
    active: p < 0.24 && y < dims.start + dims.h * 0.32,
  };
  intro.style.transform = full ? 'translateY(' + -p * 100 + 'px)' : '';
  intro.style.opacity = full ? clamp(1 - p * 2.6) : 1;
  controls.style.opacity = 1 - ease(clamp((p - 0.04) * 6));
  controls.style.pointerEvents = p > 0.2 ? 'none' : '';
  if (!dims.flight.active) mouseX = mouseY = 0;
  detail.style.setProperty('--in', fadeIn);
  detail.style.setProperty('--lift', offset + 'px');
  detail.style.setProperty('--bar-opacity', full ? ease(clamp((p - 0.74) / 0.21)) : 1);
  stage.classList.toggle('departed', p > 0.24);
  controls.inert = p > 0.2;
  detail.querySelector('.case-bar').inert = p < 0.76 && full;
  if ((p > 0.24 || small > 0.38) && auto) setPlay(false);
  scrollDirty = false;
}
function draw(now) {
  const { w, h, phone, flight: f } = dims;
  const angle = 180 * ease(turn);
  const showingWidget = !f.full || angle >= 90;
  stage.inert = f.full && showingWidget;
  const widget = features[chosen].querySelector('.playground');
  widget.style.visibility = showingWidget ? 'visible' : 'hidden';
  widget.style.transform =
    showingWidget && f.full && (f.p < 1 || turn !== 1)
      ? 'translateY(' +
        (f.y - dims.dy) +
        'px) perspective(' +
        w * 2.65 +
        'px) rotateX(' +
        (180 - angle) +
        'deg)'
      : 'none';
  const phase = entering ? clamp((now - entryTime) / 1180) : 1;
  const fan = 1 - (1 - clamp((phase - 0.13) / 0.84)) ** 4;
  const rise = 1 - (1 - clamp(phase * 1.35)) ** 4;
  if (phase >= 1) entering = false;
  const step = Math.min(w * (phone ? 0.951 : 0.979), dims.docWidth * 0.748);
  for (let i = 0; i < count; i++) {
    const card = covers[i],
      d = fromCenter(i - position),
      a = Math.abs(d);
    const side = clamp(a),
      polarity = Math.sign(d);
    const depth = side * (2 - side);
    const opacity =
      (f.full && showingWidget ? 0 : 1) *
      (1 - ease(clamp((a - 1.42) / 0.55))) *
      (1 - f.spread * depth) *
      (1 - depth * (1 - fan)) *
      f.opacity *
      rise;
    card.style.opacity = opacity;
    card.style.visibility = opacity < 0.001 ? 'hidden' : 'visible';
    card.style.pointerEvents = opacity < 0.4 ? 'none' : '';
    if (opacity < 0.001) continue;
    card.style.zIndex = Math.round(1000 - a * 250);
    const highlight = (1 - depth) * (1 - f.spread);
    const lean = (phone ? 6 : 7.6) * polarity * side;
    const x = d * step * (0.51 + 0.49 * fan) + polarity * f.spread * w * 0.5 * depth + f.x;
    const y = h * (0.096 * depth + (1 - rise) * 0.45 + (1 - fan) * depth * 0.18) + f.y;
    const scale =
      1 - depth * (phone ? 0.082 : 0.112) - 0.09 * Math.max(0, a - 1) + f.expand - 0.12 * (1 - rise);
    const rx = -tiltY * 4 * highlight - angle;
    const ry = tiltX * 5.5 * highlight - polarity * side * 6.2;
    const rz = lean * fan + polarity * f.spread * depth * 8;
    card.style.transform = `translate3d(${x}px,${y}px,0) perspective(${w * 2.65}px) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg) scale(${scale * f.sx},${scale * f.sy})`;
    const align = polarity * ease(clamp((side - 0.14) / 0.74));
    const { head, layer } = layouts[i];
    head.style.transform = `translateX(calc(${-50 + 50 * align}% - ${align * 43.3}cqw)) scale(${1 - Math.abs(align) * 0.15})`;
    head.style.transformOrigin = 50 - align * 50 + '% 50%';
    layer.style.transform = `translate3d(${-tiltX * 11 * highlight - d * 3}px,${-tiltY * 9 * highlight}px,0)`;
    card.style.setProperty('--lx', 50 + tiltX * 45 + '%');
    card.style.setProperty('--ly', 50 + tiltY * 45 + '%');
    card.style.setProperty('--lite', Math.hypot(tiltX, tiltY) * 0.63 * highlight);
  }
  // A fast sequence can wrap the last card into view on the wrong side
  // of the belt. Wait for the final approach so it keeps keyboard focus.
  if (pendingFocus && Math.abs(position - target) < 0.7 && covers[chosen].style.visibility === 'visible') {
    pendingFocus = false;
    covers[chosen].focus({ preventScroll: true });
  }
}
function frame(now) {
  frameID = 0;
  if (geometryDirty) measure();
  const updated = scrollDirty;
  if (scrollDirty) timeline();
  const dt = lastFrame ? clamp((now - lastFrame) / 1000, 0, 0.042) : 0;
  lastFrame = now;
  const f = dims.flight;
  const wasMoving = position !== target || speed !== 0;
  if (!drag?.locked && !scrollingWheel && wasMoving) {
    // Solve the damped spring analytically, preserving velocity on release.
    const delta = position - target,
      k = 13.7,
      freq = 8.5,
      decay = Math.exp(-k * dt);
    const c = Math.cos(freq * dt),
      s = Math.sin(freq * dt);
    const v = speed,
      b = (v + k * delta) / freq;
    position = target + decay * (delta * c + b * s);
    speed = decay * (v * c - (k * b + delta * freq) * s);
    if (Math.abs(position - target) < 0.00025 && Math.abs(speed) < 0.007) {
      position = target;
      speed = 0;
    }
  }
  const tilting = tiltX !== mouseX || tiltY !== mouseY;
  if (tilting) {
    const easeTilt = 1 - Math.exp(-11 * dt);
    tiltX += (mouseX - tiltX) * easeTilt;
    tiltY += (mouseY - tiltY) * easeTilt;
    if (Math.hypot(tiltX - mouseX, tiltY - mouseY) < 0.001) {
      tiltX = mouseX;
      tiltY = mouseY;
    }
  }
  const turning = turn !== +reverseSide;
  if (turning) turn = clamp(turn + ((reverseSide ? 1 : -1) * dt) / 0.59);
  if (updated || entering || wasMoving || tilting || turning || drag?.locked || scrollingWheel) draw(now);
  const playing = auto && f.active && !hovering && !focused && !drag && !document.hidden && !modal.open;
  if (playing) elapsed += dt * 1000;
  dots[chosen].style.setProperty('--progress', auto ? elapsed / DURATION : 1);
  if (elapsed >= DURATION) select(target + 1, 'auto');
  if (entering || playing || position !== target || tilting || turning) start();
}
const mobileEntrance = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (mobile.matches && !reduced.matches)
        el.animate(
          [
            { opacity: 0, translate: '0 36px', scale: 0.965 },
            { opacity: 1, translate: '0 0', scale: 1 },
          ],
          { duration: 680, easing: 'cubic-bezier(.15,.83,.3,1)' },
        );
      mobileEntrance.unobserve(el);
    });
  },
  { threshold: 0.08 },
);
$$('.summary,.playground').forEach((el) => mobileEntrance.observe(el));
function invalidate() {
  geometryDirty = true;
  start();
}
new ResizeObserver(invalidate).observe(document.body);
addEventListener('resize', invalidate);
addEventListener(
  'scroll',
  () => {
    scrollDirty = true;
    start();
  },
  { passive: true },
);
document.addEventListener('visibilitychange', () => {
  lastFrame = 0;
  start();
});
document.fonts.ready.then(invalidate);
reduced.addEventListener('change', () => {
  entering = false;
  mouseX = tiltX = mouseY = tiltY = 0;
  position = target;
  speed = 0;
  if (reduced.matches) {
    setPlay(false);
    document.getAnimations().forEach((animation) => animation.cancel());
  }
  invalidate();
});
document.documentElement.classList.remove('static', 'loading');
setPlay(auto);
renderSelection('init');
if (firstView.index >= 0 && firstView.section) document.fonts.ready.then(restoreLocation);
})();
