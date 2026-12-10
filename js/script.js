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

/* GALERIA FOTOGRAFICA RENACER */

(() => {
    function iniciarGaleria() {
        const items = Array.from(
            document.querySelectorAll('.gallery-item')
        );

        const viewer = document.getElementById('gallery-viewer');

        if (!viewer || !items.length) return;

        const foto = document.getElementById('gallery-full-image');
        const caption = document.getElementById('gallery-caption');

        let actual = 0;
        let anterior = null;
        let overflowOriginal = '';

        function mostrar(indice) {
            actual = (indice + items.length) % items.length;

            const imagen = items[actual].querySelector('img');

            foto.src = imagen.src;
            foto.alt = imagen.alt;

            caption.textContent =
                `${actual + 1} / ${items.length}`;
        }

        items.forEach((item, indice) => {
            item.addEventListener('click', () => {
                anterior = item;
                mostrar(indice);

                if (!viewer.open) {
                    overflowOriginal = document.body.style.overflow;
                    viewer.showModal();
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        viewer.querySelector('.gallery-close')
            .addEventListener('click', () => viewer.close());

        viewer.querySelector('.gallery-prev')
            .addEventListener('click', () => mostrar(actual - 1));

        viewer.querySelector('.gallery-next')
            .addEventListener('click', () => mostrar(actual + 1));

        viewer.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                mostrar(actual - 1);
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault();
                mostrar(actual + 1);
            }
        });

        viewer.addEventListener('close', () => {
            document.body.style.overflow = overflowOriginal;
            if (anterior) anterior.focus();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciarGaleria);
    } else {
        iniciarGaleria();
    }
})();

/* GALERIA COMPACTA DESPLEGABLE */

(() => {
    function iniciarGaleriaCompacta() {
        const grid = document.getElementById('gallery-grid');
        const toggle = document.getElementById('gallery-toggle');
        const texto = document.getElementById('gallery-toggle-text');
        const contador = document.getElementById('gallery-count');

        if (!grid || !toggle || !texto || !contador) return;

        const items = Array.from(
            grid.querySelectorAll('.gallery-item')
        );

        const acciones = toggle.closest('.gallery-actions');

        const celular = window.matchMedia('(max-width: 600px)');
        const tablet = window.matchMedia('(max-width: 1000px)');

        let expandida = false;

        function limite() {
            if (celular.matches) return 4;
            if (tablet.matches) return 6;
            return 8;
        }

        function actualizar() {
            const visibles = expandida
                ? items.length
                : Math.min(limite(), items.length);

            items.forEach((item, i) => {
                item.hidden = i >= visibles;
            });

            contador.textContent =
                `${visibles} de ${items.length} fotografías`;

            texto.textContent = expandida
                ? 'Ver menos'
                : 'Ver más fotografías';

            toggle.setAttribute(
                'aria-expanded',
                String(expandida)
            );
        }

        toggle.addEventListener('click', () => {
            expandida = !expandida;
            actualizar();

            if (!expandida) {
                toggle.focus({ preventScroll: true });

                toggle.scrollIntoView({
                    behavior: window.matchMedia(
                        '(prefers-reduced-motion: reduce)'
                    ).matches ? 'instant' : 'smooth',
                    block: 'center'
                });
            }
        });

        celular.addEventListener('change', actualizar);
        tablet.addEventListener('change', actualizar);

        actualizar();
        acciones.hidden = false;
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            iniciarGaleriaCompacta
        );
    } else {
        iniciarGaleriaCompacta();
    }
})();
