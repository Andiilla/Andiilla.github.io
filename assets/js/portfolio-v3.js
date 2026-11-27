
/* ======================================================
   ANDI ILLA — PROFESSIONAL & RESEARCH PORTFOLIO
   Version 3.4
   ====================================================== */


(() => {

    'use strict';


    // ==================================================
    // 01. COLOR THEME
    // ==================================================

    const root = document.documentElement;

    try {

        root.dataset.theme =
            localStorage.getItem('andi-theme') || 'light';

    } catch (error) {

        root.dataset.theme = 'light';

    }


    document.querySelector('#theme')?.addEventListener('click', () => {

        root.dataset.theme =
            root.dataset.theme === 'dark'
                ? 'light'
                : 'dark';

        try {

            localStorage.setItem(
                'andi-theme',
                root.dataset.theme
            );

        } catch (error) {

            // Theme still works when storage is unavailable.

        }

    });


    // ==================================================
    // 02. MOBILE NAVIGATION
    // ==================================================

    const menu = document.querySelector('.menu');
    const nav = document.querySelector('#nav');


    menu?.addEventListener('click', () => {

        if (!nav) return;

        const open = nav.classList.toggle('open');

        menu.setAttribute(
            'aria-expanded',
            String(open)
        );

    });


    // ==================================================
    // 03. ORIGINAL ASSET FALLBACK
    // ==================================================

    document.querySelectorAll('img.asset').forEach((image) => {

        const fail = () => {

            const box = document.createElement('div');

            box.className = 'assetmissing';

            box.textContent =
                'Image available in original asset folder';

            const link = image.closest('a');

            (link || image).replaceWith(box);

        };


        image.addEventListener(
            'error',
            fail,
            { once: true }
        );


        if (image.complete && !image.naturalWidth) {

            fail();

        }

    });


    // ==================================================
    // 04. PROJECT SEARCH AND CATEGORY FILTER
    // ==================================================

    const search = document.querySelector('#search');

    const category = document.querySelector('#category');


    function filterProjects() {

        let count = 0;

        const query = search.value.trim().toLowerCase();


        document.querySelectorAll('.project').forEach((card) => {

            const categoryMatches =
                category.value === 'All' ||
                card.dataset.category === category.value;


            const queryMatches =
                card.textContent.toLowerCase().includes(query);


            const visible =
                categoryMatches && queryMatches;


            card.hidden = !visible;

            count += Number(visible);

        });


        const countElement = document.querySelector('#count');

        const emptyElement = document.querySelector('#empty');


        if (countElement) {

            countElement.textContent = count + ' projects';

        }


        if (emptyElement) {

            emptyElement.hidden = count !== 0;

        }

    }


    if (search && category) {

        search.addEventListener(
            'input',
            filterProjects
        );

        category.addEventListener(
            'change',
            filterProjects
        );

        filterProjects();

    }


    // ==================================================
    // 05. CONTACT FORM
    // Opens the user's email application
    // ==================================================

    document.querySelector('#contactform')?.addEventListener(
        'submit',
        (event) => {

            event.preventDefault();


            const value = (id) =>
                document.getElementById(id).value;


            const subject = encodeURIComponent(
                value('subject')
            );


            const body = encodeURIComponent(

                'Name: ' + value('sender') +

                '\nEmail: ' + value('reply') +

                '\n\n' + value('message')

            );


            location.href =

                'mailto:andiillarvianinensi@gmail.com' +

                '?subject=' + subject +

                '&body=' + body;

        }
    );


})();




// ======================================================
// V3.2 — MICRO-INTERACTIONS
// No external dependencies
// ======================================================


(() => {

    'use strict';


    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    // ==================================================
    // 06. RIPPLE EFFECT
    // ==================================================

    document.addEventListener('pointerdown', (event) => {

        if (reduced.matches || event.button !== 0) {

            return;

        }


        const button = event.target.closest(
            '.btn, .theme, .menu'
        );


        if (!button) return;


        const rect = button.getBoundingClientRect();


        const x = event.clientX - rect.left;

        const y = event.clientY - rect.top;


        const diameter = 2 * Math.hypot(

            Math.max(x, rect.width - x),

            Math.max(y, rect.height - y)

        );


        const ripple = document.createElement('span');


        ripple.className = 'motion-ripple';


        ripple.setAttribute(
            'aria-hidden',
            'true'
        );


        Object.assign(ripple.style, {

            width: `${diameter}px`,

            height: `${diameter}px`,

            left: `${x - diameter / 2}px`,

            top: `${y - diameter / 2}px`

        });


        button.appendChild(ripple);


        setTimeout(() => {

            ripple.remove();

        }, 650);

    });


    // ==================================================
    // 07. SCROLL REVEAL ANIMATION
    // ==================================================

    if (
        'IntersectionObserver' in window &&
        !reduced.matches
    ) {

        const observer = new IntersectionObserver(

            (entries) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) return;


                    observer.unobserve(entry.target);


                    if (reduced.matches) return;


                    entry.target.classList.add(
                        'motion-reveal'
                    );


                    entry.target.addEventListener(

                        'animationend',

                        () => {

                            entry.target.classList.remove(
                                'motion-reveal'
                            );

                        },

                        { once: true }

                    );

                });

            },

            {
                threshold: 0.1
            }

        );


        const revealItems = document.querySelectorAll(

            'main .card, ' +

            'main .timeline .panel, ' +

            'main .publication, ' +

            'main .gallery a, ' +

            'main .research-strip, ' +

            'main .expertise-grid .panel, ' +

            'main .education-experience-grid .panel'

        );


        revealItems.forEach((item) => {

            if (
                item.getBoundingClientRect().top >
                window.innerHeight
            ) {

                observer.observe(item);

            }

        });

    }


    // ==================================================
    // 08. IMAGE LIGHTBOX
    // ==================================================

    if (

        typeof HTMLDialogElement !== 'undefined' &&

        typeof HTMLDialogElement.prototype.showModal ===
            'function'

    ) {


        const dialog = document.createElement('dialog');

        dialog.className = 'motion-lightbox';

        dialog.setAttribute(
            'aria-label',
            'Image preview'
        );


        // Close button

        const close = document.createElement('button');

        close.className = 'btn secondary motion-close';

        close.type = 'button';

        close.textContent = 'Close ×';


        // Image and caption

        const image = document.createElement('img');

        const caption = document.createElement('p');


        dialog.append(
            close,
            image,
            caption
        );


        document.body.appendChild(dialog);


        let opener;


        // Close using button

        close.addEventListener('click', () => {

            dialog.close();

        });


        // Close when clicking outside the dialog

        dialog.addEventListener('click', (event) => {

            if (event.target === dialog) {

                const rect = dialog.getBoundingClientRect();


                if (

                    event.clientX < rect.left ||

                    event.clientX > rect.right ||

                    event.clientY < rect.top ||

                    event.clientY > rect.bottom

                ) {

                    dialog.close();

                }

            }

        });


        // Restore focus after closing

        dialog.addEventListener('close', () => {

            opener?.focus();

            image.removeAttribute('src');

        });


        // Open gallery image

        document.addEventListener('click', (event) => {


            const link = event.target.closest(
                '.gallery a'
            );


            if (

                !link ||

                event.defaultPrevented ||

                event.ctrlKey ||

                event.metaKey ||

                event.shiftKey ||

                event.altKey

            ) {

                return;

            }


            const thumb = link.querySelector('img');


            if (!thumb) return;


            const pathname = new URL(
                link.href,
                location.href
            ).pathname;


            if (
                !/\.(svg|png|jpe?g|webp|gif)$/i.test(pathname)
            ) {

                return;

            }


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
// ======================================================


(() => {

    'use strict';


    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    // ==================================================
    // 09. ANIMATE PAGE CONTENT
    // ==================================================

    function animatePageEntrance() {


        if (reduced.matches) return;


        const main = document.querySelector('main');


        if (!main) return;


        // Select meaningful page sections

        const selector = [

            '.hero > *',

            '.intro > *',

            '.stats > *',

            '.research-strip',

            '.about-left > *',

            '.about-right > *',

            '.about-bottom > *',

            '.education-experience-grid > *',

            '.expertise-grid > *',

            '.contact-left > *',

            '.split > *',

            '.case-hero > *',

            '.card',

            '.panel',

            '.publication',

            '.gallery a',

            '.filters',

            '.section > h2'

        ].join(', ');


        // Select visible elements only

        const visible = Array.from(

            main.querySelectorAll(selector)

        ).filter(item => {


            const rect = item.getBoundingClientRect();


            return (

                rect.width > 0 &&

                rect.height > 0 &&

                rect.top < window.innerHeight &&

                rect.bottom > 0

            );

        });


        // Avoid duplicate animation between parent
        // and child elements

        const selected = visible.filter(item =>

            !visible.some(parent =>

                parent !== item &&

                parent.contains(item)

            )

        );


        const items = selected.length
            ? selected
            : [main];


        // Apply staggered animation

        items.forEach((item, index) => {


            item.classList.remove(
                'page-enter-item'
            );


            item.classList.remove(
                'motion-reveal'
            );


            item.style.setProperty(

                '--page-enter-delay',

                `${Math.min(index * 85, 425)}ms`

            );


            // Restart animation

            void item.offsetWidth;


            item.classList.add(
                'page-enter-item'
            );


            // Restore normal styles after animation

            const cleanup = () => {


                item.classList.remove(
                    'page-enter-item'
                );


                item.style.removeProperty(
                    '--page-enter-delay'
                );

            };


            item.addEventListener(

                'animationend',

                cleanup,

                { once: true }

            );


            window.setTimeout(
                cleanup,
                1300
            );

        });

    }


    // ==================================================
    // 10. RUN ANIMATION ON PAGE LOAD
    // ==================================================

    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            animatePageEntrance,

            { once: true }

        );

    } else {

        animatePageEntrance();

    }


    // ==================================================
    // 11. BROWSER BACK AND FORWARD NAVIGATION
    // ==================================================

    window.addEventListener('pageshow', event => {

        if (event.persisted) {

            animatePageEntrance();

        }

    });


})();




// ======================================================
// V3.4 — GLOBAL FAVICON
// Applied to all portfolio pages
// ======================================================


(function initGlobalFavicon() {

    'use strict';


    // ==================================================
    // 12. FAVICON SETTINGS
    // ==================================================

    const faviconPath = "assets/img/favicon.png";


    // ==================================================
    // 13. BROWSER TAB ICON
    // ==================================================

    let favicon = document.querySelector(
        'link[rel="icon"]'
    );


    if (!favicon) {

        favicon = document.createElement('link');

        favicon.rel = 'icon';

        document.head.appendChild(favicon);

    }


    favicon.type = 'image/png';

    favicon.href = faviconPath;


    // ==================================================
    // 14. APPLE TOUCH ICON
    // ==================================================

    let appleIcon = document.querySelector(
        'link[rel="apple-touch-icon"]'
    );


    if (!appleIcon) {

        appleIcon = document.createElement('link');

        appleIcon.rel = 'apple-touch-icon';

        document.head.appendChild(appleIcon);

    }


    appleIcon.href = faviconPath;


})();


// ======================================================
// END OF PORTFOLIO V3.4 JAVASCRIPT
// ======================================================
