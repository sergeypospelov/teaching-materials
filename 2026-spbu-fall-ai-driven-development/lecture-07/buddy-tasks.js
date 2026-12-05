(() => {
  const catalog = document.querySelector('#task-catalog');
  const status = document.querySelector('#task-status');
  const select = document.querySelector('#task-select');
  const meta = document.querySelector('#task-meta');
  const criteria = document.querySelector('#task-criteria');
  const source = 'https://raw.githubusercontent.com/sergeypospelov/buddy/main/tasks.md';
  const markdown = fetch(source, { signal: AbortSignal.timeout(10000) }).then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  });

  function readTasks(markdown) {
    const groups = [];
    let group, task;
    for (const line of markdown.split(/\r?\n/)) {
      const heading = line.match(/^## (.+)$/);
      if (heading) {
        group = { title: heading[1], tasks: [] };
        groups.push(group);
        task = undefined;
      }
      const item = line.match(/^(\d+)\. (★+) \*\*(.+)\*\*$/);
      if (item && group) {
        task = { number: item[1], stars: item[2], title: item[3], criteria: [] };
        group.tasks.push(task);
      }
      const criterion = line.match(/^\s+- \[ \] (.+)$/);
      if (criterion && task) task.criteria.push(criterion[1].replace(/`([^`]+)`/g, '$1'));
    }
    return groups.filter(group => group.tasks.length);
  }

  async function load() {
    try {
      const groups = readTasks(await markdown);
      const tasks = groups.flatMap(group => group.tasks);
      if (!tasks.length || tasks.some(task => !task.criteria.length)) throw new Error('Неполный каталог');

      for (const { title, tasks } of groups) {
        const optionGroup = document.createElement('optgroup');
        optionGroup.label = title;
        for (const task of tasks) optionGroup.append(new Option(`${task.number}. ${task.stars} ${task.title}`, task.number));
        select.append(optionGroup);
      }

      function showTask() {
        const task = tasks[select.selectedIndex];
        meta.textContent = `№${task.number} · ${task.stars} · ${task.title} Критерии приёмки:`;
        criteria.replaceChildren(...task.criteria.map(text => {
          const item = document.createElement('li');
          item.textContent = text;
          return item;
        }));
      }

      select.addEventListener('change', showTask);
      showTask();
      status.hidden = true;
      catalog.hidden = false;
    } catch {
      status.textContent = 'Не удалось загрузить каталог. Откройте полный файл задач по ссылке ниже.';
    }
  }

  async function loadDiagram() {
    const viewport = document.querySelector('#dependency-diagram');
    const message = document.querySelector('#dependency-status');
    const hint = document.querySelector('#dependency-scroll-hint');
    const slide = viewport.closest('section');
    viewport.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) event.stopPropagation();
    });
    const unavailable = () => {
      message.textContent = 'Не удалось показать схему. Откройте её на GitHub по ссылке ниже.';
    };

    try {
      const section = (await markdown).split(/^## Зависимости задач\s*$/m)[1]?.split(/^## /m)[0];
      const graph = section?.match(/^```mermaid\s*\r?\n([\s\S]+?)^```[ \t]*\r?$/m)?.[1];
      if (!graph) throw new Error('Нет схемы зависимостей');

      let rendering = false;
      const observer = new MutationObserver(renderWhenVisible);
      observer.observe(slide, { attributes: true, attributeFilter: ['hidden'] });

      async function renderWhenVisible() {
        if (slide.hidden || rendering) return;
        rendering = true;
        try {
          const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.esm.min.mjs');
          if (slide.hidden) return;
          observer.disconnect();
          mermaid.initialize({ startOnLoad: false, securityLevel: 'sandbox' });
          const { svg } = await mermaid.render('buddy-dependencies', graph);
          const rendered = new DOMParser().parseFromString(svg, 'text/html').querySelector('iframe');
          const src = rendered?.getAttribute('src');
          if (!src?.startsWith('data:text/html;charset=UTF-8;base64,')) throw new Error('Нет изображения схемы');

          const frame = document.createElement('iframe');
          frame.title = 'Диаграмма зависимостей задач Buddy';
          frame.setAttribute('sandbox', '');
          frame.src = src;
          frame.style.height = rendered.style.height;
          viewport.replaceChildren(frame);
          viewport.hidden = false;
          message.hidden = true;
          hint.hidden = false;
        } catch {
          observer.disconnect();
          unavailable();
        } finally {
          rendering = false;
        }
      }

      renderWhenVisible();
    } catch {
      unavailable();
    }
  }

  load();
  loadDiagram();
})();
