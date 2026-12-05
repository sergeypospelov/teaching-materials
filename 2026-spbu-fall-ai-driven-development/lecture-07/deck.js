(() => {
  const slides = [...document.querySelectorAll('main > section')];
  const sessions = [
    { title: 'Введение в SDD и TDD', chapters: [
      [3, 'Разработка с AI-агентом', 'Вспомним, как работают агенты, и поговорим о роли инженеров в жизненном цикле ПО.'],
      [12, 'Описание продукта', 'Разберём, чем видение и PRD отличаются от требований, спецификации и сценариев.'],
      [33, 'Разработка по спецификации (SDD)', 'Разберём, как согласовать требования, составить план и связать требования с кодом и тестами.'],
      [41, 'Разработка через тестирование (TDD)', 'Разберём, как перейти от сценария к тесту и пройти цикл Red → Green → Refactor.'],
      [47, 'Пример составления спецификации', 'Составим требования и сценарии для Buddy по запросу на естественном языке.'],
    ] },
    { title: 'Разработка с OpenSpec', chapters: [
      [3, 'OpenSpec', 'Разберём этапы работы, назначение скиллов и то, как меняются файлы в репозитории.'],
      [17, 'Приложение Buddy', 'Узнаем, зачем нужен Buddy, как проходит голосовая реплика и что искать в репозитории.'],
      [21, 'Лайв-демо', 'Выберем функцию, согласуем сценарий и план, реализуем её с агентом.'],
      [23, 'Impeccable', 'Если останется время, посмотрим, как поручить агенту ревью интерфейса.'],
      [24, 'Workflow в Veai CLI', 'Если останется время, разберём, как закрепить порядок работы и условия перехода между этапами.'],
    ] },
    { title: 'Индивидуальная работа над Buddy', chapters: [
      [3, 'Подготовить инструменты', 'Установим Veai CLI и убедимся, что модель отвечает.'],
      [4, 'Запустить Buddy', 'Соберём Buddy в своём форке, подключим Groq и проверим голосовой диалог.'],
      [7, 'Выбрать задачу', 'Изучим критерии приёмки и зависимости, затем выберем задачу для реализации.'],
      [9, 'Начать разработку', 'Согласуем спецификацию и план по выбранной задаче и начнём реализацию.'],
    ] },
  ];
  const sessionNumber = Number(document.body.dataset.session.replace(/^Пара\s+/u, ''));
  const currentSession = sessions[sessionNumber - 1];
  const agenda = document.querySelector('.agenda');
  agenda?.replaceChildren(...currentSession.chapters.map(([start, title, description], i) => {
    const item = document.createElement('li');
    item.innerHTML = `<a href="#${start}"><span class="num">${i + 1}</span><b>${title}</b><small>${description}</small></a>`;
    return item;
  }));

  document.body.insertAdjacentHTML('afterbegin', `<header class="course-bar">
    <button type="button" class="sessions-toggle" aria-controls="session-menu" aria-haspopup="dialog">Оглавление</button>
    <div class="course-state"><b>СПбГУ · AI-driven development</b><span> · ${currentSession.title}</span><span class="section-name" hidden></span></div>
  </header>`);
  document.body.insertAdjacentHTML('beforeend', `<dialog class="session-menu" id="session-menu" aria-labelledby="session-menu-title">
    <div class="session-menu-head"><b id="session-menu-title">Лекции и разделы</b><form method="dialog"><button>Закрыть</button></form></div>
    <nav aria-label="Лекции и разделы"><a class="session-menu-home" href="index.html">Оглавление темы</a>${sessions.map(({title, chapters}, i) => `
      <details name="session-menu-group"${sessions[i] === currentSession ? ' open' : ''}>
        <summary${sessions[i] === currentSession ? ' aria-current="page"' : ''}>${i + 1}. ${title}</summary>
        <ul>${chapters.map(([start, name], n) => `<li><a href="${sessions[i] === currentSession ? '' : `part-${i + 1}.html`}#${start}">${n + 1}. ${name}</a></li>`).join('')}
        <li><a class="session-menu-cover" href="${sessions[i] === currentSession ? '' : `part-${i + 1}.html`}#1">Титульный слайд</a></li></ul>
      </details>`).join('')}
    </nav></dialog>`);
  const menu = document.querySelector('#session-menu');
  const menuButton = document.querySelector('.sessions-toggle');
  const sectionName = document.querySelector('.section-name');
  menuButton.onclick = () => menu.showModal();
  menu.addEventListener('click', event => {
    const { left, right, top, bottom } = menu.getBoundingClientRect();
    if (event.target === menu && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)) menu.close();
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    location.hash = link.hash;
    menu.close();
  });
  menu.addEventListener('close', () => menuButton.focus({preventScroll:true}));
  addEventListener('pageshow', event => { if (event.persisted && menu.open) menu.close(); });
  if (slides.length === 1 && !slides[0].querySelector('aside')) return;

  document.querySelector('.course-bar').insertAdjacentHTML('beforebegin', `<nav class="deck-timeline" aria-label="Навигация по слайдам">
    <div class="timeline-rail"><input class="slide-track" type="range" min="1" step="1" aria-label="Перейти к слайду"><div class="timeline-markers" aria-hidden="true"></div></div>
  </nav>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="deck-controls">
    <div class="deck-tools"><span id="counter" aria-live="polite"></span><button id="notes" type="button">Заметки</button><button id="prev" type="button">Назад</button><button id="next" type="button">Далее</button></div></footer>`);
  const track = document.querySelector('.slide-track'), counter = document.querySelector('#counter');
  const markers = document.querySelector('.timeline-markers');
  const chapters = currentSession.chapters.map(([start, title], i) => {
    const marker = document.createElement('span');
    marker.style.left = `${100 * (start - 1) / (slides.length - 1)}%`;
    marker.textContent = i + 1;
    markers.append(marker);
    return { start, title, marker, link: menu.querySelector(`a[href="#${start}"]`) };
  });
  const prev = document.querySelector('#prev'), next = document.querySelector('#next'), notes = document.querySelector('#notes');
  track.max = slides.length;
  let current = -1, showNotes = false;
  function go(number) { if (number >= 1 && number <= slides.length) location.hash = number; }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let slideFade;
  function render(number, preview = false) {
    const slide = slides[number-1];
    const title = slide.querySelector('h1,h2').textContent;
    slides.forEach((s,i) => {
      s.hidden = i !== number-1;
      if (current !== number && !s.hidden) s.querySelectorAll('details').forEach(d => d.open = false);
      const a = s.querySelector('aside');
      if (a) a.hidden = !showNotes;
    });
    if (number !== current) {
      window.scrollTo(0,0);
      slideFade?.cancel();
      if (current !== -1 && !preview && !reducedMotion.matches) {
        slideFade = slide.animate([{opacity:.76}, {opacity:1}], {duration:160, easing:'ease-out'});
      }
    }
    current = number;
    track.value = number;
    const fraction = slides.length > 1 ? (number - 1) / (slides.length - 1) : 1;
    track.style.setProperty('--played', number === slides.length ? '100%' : number === 1 ? '0%' : `calc(${100 * fraction}% + ${6 - 12 * fraction}px)`);
    const active = chapters.findLast(chapter => chapter.start <= number);
    sectionName.hidden = !active;
    sectionName.textContent = active ? ` · ${active.title}` : '';
    for (const chapter of chapters) {
      chapter.marker.toggleAttribute('data-reached', chapter.start <= number);
      chapter.marker.toggleAttribute('data-current', chapter === active);
      if (chapter === active) chapter.link.setAttribute('aria-current', 'location');
      else chapter.link.removeAttribute('aria-current');
    }
    track.setAttribute('aria-valuetext', `${number} из ${slides.length}: ${title}`);
    counter.textContent = `${number} / ${slides.length}`;
    track.title = `${number}. ${title}`;
    prev.disabled = number === 1;
    next.disabled = number === slides.length;
    notes.hidden = !slides[number-1].querySelector('aside');
    notes.setAttribute('aria-pressed', String(showNotes));
  }
  function fromHash() {
    const n = Number(location.hash.slice(1));
    render(Number.isInteger(n) && n >= 1 && n <= slides.length ? n : 1);
  }
  track.oninput = () => render(track.valueAsNumber, true);
  track.onchange = () => go(+track.value);
  prev.onclick = () => go(current-1);
  next.onclick = () => go(current+1);
  notes.onclick = () => {showNotes = !showNotes; render(current)};
  addEventListener('keydown', e => {
    if (menu.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input:not([type=checkbox]),textarea,select,[contenteditable=true]')) return;
    const dest = {ArrowLeft:current-1, ArrowRight:current+1, Home:1, End:slides.length}[e.key];
    if (dest !== undefined) {e.preventDefault(); go(dest)}
  });
  addEventListener('hashchange', fromHash);
  fromHash();
})();
