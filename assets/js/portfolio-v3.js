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

// ======================================================
// V3.2 — MICRO-INTERACTIONS (no external dependencies)
// ======================================================
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 06. RIPPLE — never delays or cancels the original button action.
  document.addEventListener('pointerdown', (event) => {
    if (reduced.matches || event.button !== 0) return;
    const button = event.target.closest('.btn, .theme, .menu');
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const diameter = 2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const ripple = document.createElement('span');
    ripple.className = 'motion-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    Object.assign(ripple.style, {
      width: `${diameter}px`, height: `${diameter}px`,
      left: `${x - diameter / 2}px`, top: `${y - diameter / 2}px`
    });
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });

  // 07. SCROLL REVEAL — play once, do not hide content if JS fails.
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (reduced.matches) return;
        entry.target.classList.add('motion-reveal');
        entry.target.addEventListener('animationend', () => {
          entry.target.classList.remove('motion-reveal');
        }, { once: true });
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('main .card, main .timeline .panel, main .publication, main .gallery a, main .research-strip').forEach((item) => {
      if (item.getBoundingClientRect().top > window.innerHeight) observer.observe(item);
    });
  }

  // 08. LIGHTBOX — preserve normal image links if dialog is unsupported.
  if (typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
    const dialog = document.createElement('dialog');
    dialog.className = 'motion-lightbox';
    dialog.setAttribute('aria-label', 'Image preview');
    const close = document.createElement('button');
    close.className = 'btn secondary motion-close';
    close.type = 'button';
    close.textContent = 'Close ×';
    const image = document.createElement('img');
    const caption = document.createElement('p');
    dialog.append(close, image, caption);
    document.body.appendChild(dialog);
    let opener;
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
      }
    });
    dialog.addEventListener('close', () => { opener?.focus(); image.removeAttribute('src'); });
    document.addEventListener('click', (event) => {
      const link = event.target.closest('.gallery a');
      if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const thumb = link.querySelector('img');
      if (!thumb || !/\.(svg|png|jpe?g|webp|gif)$/i.test(new URL(link.href, location.href).pathname)) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = thumb.alt || 'Project image';
      caption.textContent = image.alt;
      dialog.showModal();
      close.focus();
    });
  }
})();

// ======================================================
// V3.3 — PAGE ENTRANCE ANIMATION
// Runs on normal navigation and restored browser history.
// ======================================================
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function animatePageEntrance() {
    if (reduced.matches) return;
    const main = document.querySelector('main');
    if (!main) return;

    // Select meaningful blocks rather than animating every word or icon.
    const selector = [
      '.hero > *', '.intro > *', '.stats > *', '.research-strip',
      '.about-left > *', '.about-right > *', '.contact-left > *',
      '.split > *', '.case-hero > *', '.card', '.panel',
      '.publication', '.gallery a', '.filters', '.section > h2'
    ].join(', ');

    const visible = Array.from(main.querySelectorAll(selector)).filter(item => {
      const rect = item.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 &&
        rect.top < window.innerHeight && rect.bottom > 0;
    });

    // Avoid double animation when a parent block already enters.
    const selected = visible.filter(item =>
      !visible.some(parent => parent !== item && parent.contains(item))
    );
    const items = selected.length ? selected : [main];

    items.forEach((item, index) => {
      item.classList.remove('page-enter-item');
      item.classList.remove('motion-reveal');
      item.style.setProperty('--page-enter-delay', `${Math.min(index * 85, 425)}ms`);
      void item.offsetWidth;
      item.classList.add('page-enter-item');

      // Remove animation styling so existing hover/scroll effects work normally.
      const cleanup = () => {
        item.classList.remove('page-enter-item');
        item.style.removeProperty('--page-enter-delay');
      };
      item.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 1300);
    });
  }

  // The script is loaded with defer in the portfolio HTML.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', animatePageEntrance, { once: true });
  } else {
    animatePageEntrance();
  }

  window.addEventListener('pageshow', event => {
    if (event.persisted) animatePageEntrance();
  });
})();
