/* Progressive enhancement: all research and papers are readable without JavaScript. */
(() => {
  'use strict';
  document.querySelectorAll('.publication-browser').forEach(browser => {
    const papers = [...browser.querySelectorAll('.publication')];
    const groups = [...browser.querySelectorAll('.publication-group')];
    const controls = browser.querySelector('.publication-tools');
    const buttons = [...browser.querySelectorAll('[data-filter]')];
    const input = browser.querySelector('input[type="search"]');
    const count = browser.querySelector('.publication-count');
    const empty = browser.querySelector('.no-results');
    let active = 'all';
    function update() {
      const query = (input?.value || '').trim().toLocaleLowerCase();
      let visible = 0;
      papers.forEach(paper => {
        const tags = (paper.dataset.tags || '').split(' ');
        const match = (active === 'all' || tags.includes(active)) && paper.textContent.toLocaleLowerCase().includes(query);
        paper.hidden = !match;
        if (match) visible++;
      });
      groups.forEach(group => { group.hidden = !group.querySelector('.publication:not([hidden])'); });
      count.textContent = `${visible} of ${papers.length} publications`;
      empty.hidden = visible !== 0;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === active)));
    }
    buttons.forEach(button => button.addEventListener('click', () => {active = button.dataset.filter; update();}));
    input?.addEventListener('input', update);
    function revealLinkedPaper() {
      let id;
      try {id = decodeURIComponent(window.location.hash.slice(1));} catch {return;}
      const target = papers.find(paper => paper.id === id);
      if (!target) return;
      active = 'all';
      if (input) input.value = '';
      update();
      requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
    }
    window.addEventListener('hashchange', revealLinkedPaper);
    document.querySelectorAll('a[href^="#paper-"]').forEach(link => {
      link.addEventListener('click', () => {
        if (link.hash === window.location.hash) revealLinkedPaper();
      });
    });
    controls.hidden = false;
    count.hidden = false;
    update();
    revealLinkedPaper();
  });
  document.querySelectorAll('.copy-citation').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const pre = button.closest('details').querySelector('pre');
      const status = button.nextElementSibling;
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(pre.textContent);
        status.textContent = 'Copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Citation selected. Press ⌘C / Ctrl+C to copy.';
      }
    });
  });
  const sectionLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin:'-10% 0px -65% 0px', threshold:0});
    sectionLinks.forEach(link => {const target = document.getElementById(link.hash.slice(1)); if (target) observer.observe(target);});
  }
})();
