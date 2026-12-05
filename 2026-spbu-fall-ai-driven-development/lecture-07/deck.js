(() => {
  const slides = [...document.querySelectorAll('main > section')];
  document.body.insertAdjacentHTML('afterbegin', `<header class="course-bar"><a href="index.html">← К выбору пары</a><b>СПбГУ · AI-driven development</b><span class="section-name"></span></header>`);
  document.querySelector('.section-name').textContent = document.body.dataset.session;
  if (slides.length === 1 && !slides[0].querySelector('aside')) return;

  document.querySelector('.course-bar').insertAdjacentHTML('beforebegin', `<input class="slide-track" type="range" min="1" step="1" aria-label="Перейти к слайду">`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="deck-controls">
    <div class="deck-tools"><span id="counter" aria-live="polite"></span><button id="notes" type="button">Заметки</button><button id="prev" type="button">Назад</button><button id="next" type="button">Далее</button></div></footer>`);
  const track = document.querySelector('.slide-track'), counter = document.querySelector('#counter');
  const prev = document.querySelector('#prev'), next = document.querySelector('#next'), notes = document.querySelector('#notes');
  track.max = slides.length;
  let current = -1, showNotes = false;
  function go(number) { if (number >= 1 && number <= slides.length) location.hash = number; }
  function render(number) {
    const title = slides[number-1].querySelector('h1,h2').textContent;
    slides.forEach((s,i) => {
      s.hidden = i !== number-1;
      if (current !== number && !s.hidden) s.querySelectorAll('details').forEach(d => d.open = false);
      const a = s.querySelector('aside');
      if (a) a.hidden = !showNotes;
    });
    if (number !== current) window.scrollTo(0,0);
    current = number;
    track.value = number;
    track.style.setProperty('--played', `${100 * number / slides.length}%`);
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
  track.oninput = () => render(+track.value);
  track.onchange = () => go(+track.value);
  prev.onclick = () => go(current-1);
  next.onclick = () => go(current+1);
  notes.onclick = () => {showNotes = !showNotes; render(current)};
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input:not([type=checkbox]),textarea,select,[contenteditable=true]')) return;
    const dest = {ArrowLeft:current-1, ArrowRight:current+1, Home:1, End:slides.length}[e.key];
    if (dest !== undefined) {e.preventDefault(); go(dest)}
  });
  addEventListener('hashchange', fromHash);
  fromHash();
})();
