(() => {
    'use strict';

    const menu = document.getElementById('menu');
    const links = document.getElementById('links');

    function setMenu(open) {
        links.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute(
            'aria-label',
            open ? 'Cerrar menú' : 'Abrir menú'
        );
    }

    menu.addEventListener('click', () => {
        setMenu(!links.classList.contains('open'));
    });

    links.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && links.classList.contains('open')) {
            setMenu(false);
            menu.focus();
        }
    });

    document.addEventListener('click', event => {
        if (!menu.contains(event.target) && !links.contains(event.target)) {
            setMenu(false);
        }
    });

    window.matchMedia('(max-width: 850px)').addEventListener('change', () => {
        setMenu(false);
    });

    document.getElementById('year').textContent =
        new Date().getFullYear();
})();
