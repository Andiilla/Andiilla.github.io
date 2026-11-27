(() => {
  'use strict';

  // 01. COLOR THEME — restore and save user preference
  const root = document.documentElement;
  try {
    root.dataset.theme = localStorage.getItem('andi-theme') || 'light';
  } catch (error) {
    root.dataset.theme = 'light';
  }

  document.querySelector('#theme')?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('andi-theme', root.dataset.theme);
    } catch (error) {
      // The selected theme still works when storage is unavailable.
    }
  });

  // 02. MOBILE NAVIGATION
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });

  // 03. ORIGINAL ASSET FALLBACK
  document.querySelectorAll('img.asset').forEach((image) => {
    const fail = () => {
      const box = document.createElement('div');
      box.className = 'assetmissing';
      box.textContent = 'Image available in original asset folder';
      const link = image.closest('a');
      (link || image).replaceWith(box);
    };
    image.addEventListener('error', fail, { once: true });
    if (image.complete && !image.naturalWidth) fail();
  });

  // 04. PROJECT SEARCH AND CATEGORY FILTER
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');

  function filterProjects() {
    let count = 0;
    const query = search.value.trim().toLowerCase();

    document.querySelectorAll('.project').forEach((card) => {
      const categoryMatches = category.value === 'All' ||
        card.dataset.category === category.value;
      const queryMatches = card.textContent.toLowerCase().includes(query);
      const visible = categoryMatches && queryMatches;
      card.hidden = !visible;
      count += Number(visible);
    });

    document.querySelector('#count').textContent = count + ' projects';
    document.querySelector('#empty').hidden = count !== 0;
  }

  if (search && category) {
    search.addEventListener('input', filterProjects);
    category.addEventListener('change', filterProjects);
    filterProjects();
  }

  // 05. CONTACT FORM — opens email client; does not send automatically
  document.querySelector('#contactform')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = (id) => document.getElementById(id).value;
    const subject = encodeURIComponent(value('subject'));
    const body = encodeURIComponent(
      'Name: ' + value('sender') + '\nEmail: ' + value('reply') +
      '\n\n' + value('message')
    );
    location.href = 'mailto:andiillarvianinensi@gmail.com?subject=' + subject + '&body=' + body;
  });
})();
