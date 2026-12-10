const RenacerAnnex = (() => {
    'use strict';

    const CONFIG = Object.freeze({
        ancho: 210,
        alto: 297,
        margen: 15,
        inicioContenido: 62,
        limiteContenido: 270,
        interlineado: 5
    });


    async function cargarLogos() {
        const rutas = [
            '../images/logos/images.png',
            '../images/logos/logoCCRENACER.png'
        ];

        return Promise.all(rutas.map(ruta =>
            new Promise((resolve, reject) => {
                const imagen = new Image();

                imagen.onload = () => {
                    try {
                        const maximo = 256;

                        const escala = Math.min(
                            1,
                            maximo / imagen.naturalWidth,
                            maximo / imagen.naturalHeight
                        );

                        const canvas = document.createElement('canvas');

                        canvas.width = Math.max(
                            1, Math.round(imagen.naturalWidth * escala)
                        );

                        canvas.height = Math.max(
                            1, Math.round(imagen.naturalHeight * escala)
                        );

                        const contexto = canvas.getContext('2d');

                        if (!contexto) {
                            throw new Error('Canvas no disponible.');
                        }

                        contexto.imageSmoothingEnabled = true;
                        contexto.imageSmoothingQuality = 'high';

                        contexto.drawImage(
                            imagen, 0, 0,
                            canvas.width, canvas.height
                        );

                        const optimizada = new Image();

                        optimizada.onload = () => resolve(optimizada);

                        optimizada.onerror = () => reject(
                            new Error('Error al optimizar el logo.')
                        );

                        optimizada.src = canvas.toDataURL('image/png');

                    } catch (error) {
                        reject(error);
                    }
                };

                imagen.onerror = () => {
                    reject(new Error(
                        'No se pudo cargar un logo institucional.'
                    ));
                };

                imagen.src = new URL(
                    ruta, document.baseURI
                ).href;
            })
        ));
    }

    function dibujarLogo(pdf, imagen, x, y, ancho, alto) {
        const escala = Math.min(
            ancho / imagen.naturalWidth,
            alto / imagen.naturalHeight
        );

        const w = imagen.naturalWidth * escala;
        const h = imagen.naturalHeight * escala;

        pdf.addImage(
            imagen,
            'PNG',
            x + (ancho - w) / 2,
            y + (alto - h) / 2,
            w,
            h
        );
    }


    function agregar(pdf, identidad, campos, logos) {
        if (!Array.isArray(campos)) {
            throw new Error('Campos complementarios invalidos.');
        }

        if (!campos.length) return 0;

        if (!Array.isArray(logos) || logos.length !== 2 ||
            logos.some(img => !img || !img.naturalWidth)) {
            throw new Error('Logos institucionales no disponibles.');
        }

        const W = 1240;
        const H = 1754;
        const M = 90;
        const ANCHO = W - M * 2;
        const LIMITE = 1610;
        const FUENTE = 'Arial, sans-serif';

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;

        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Canvas no disponible.');
        }

        let paginas = 0;
        let y = 0;

        function fuente(tamano, negrita = false) {
            ctx.font = (negrita ? 'bold ' : '') +
                tamano + 'px ' + FUENTE;
        }

        function texto(valor, x, posicion) {
            ctx.fillText(String(valor), x, posicion);
        }

        function linea(posicion) {
            ctx.strokeStyle = '#cccccc';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(M, posicion);
            ctx.lineTo(W - M, posicion);
            ctx.stroke();
        }

        function dividir(valor, ancho) {
            const resultado = [];

            String(valor).split(/\r?\n/).forEach(parrafo => {
                let actual = '';

                const segmentos = typeof Intl.Segmenter === 'function'
                    ? Array.from(
                        new Intl.Segmenter('es', {
                            granularity: 'grapheme'
                        }).segment(parrafo),
                        parte => parte.segment
                    )
                    : Array.from(parrafo);

                segmentos.forEach(caracter => {
                    if (actual &&
                        ctx.measureText(actual + caracter).width > ancho) {

                        const corte = actual.lastIndexOf(' ');

                        if (corte > 0) {
                            resultado.push(actual.slice(0, corte));
                            actual = actual.slice(corte + 1);
                        } else {
                            resultado.push(actual);
                            actual = '';
                        }
                    }

                    actual += caracter;
                });

                resultado.push(actual);
            });

            return resultado;
        }

        function logo(imagen, x, posicion) {
            const escala = Math.min(
                120 / imagen.naturalWidth,
                120 / imagen.naturalHeight
            );

            const w = imagen.naturalWidth * escala;
            const h = imagen.naturalHeight * escala;

            ctx.drawImage(
                imagen,
                x + (120 - w) / 2,
                posicion + (120 - h) / 2,
                w, h
            );
        }

        function guardarPagina() {
            pdf.addPage('a4', 'portrait');

            pdf.addImage(
                canvas.toDataURL('image/jpeg', 0.92),
                'JPEG', 0, 0, 210, 297
            );
        }

        function nuevaPagina() {
            if (paginas > 0) guardarPagina();

            paginas++;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = '#b4232c';
            ctx.fillRect(0, 0, W, 30);

            logo(logos[0], M, 48);
            logo(logos[1], W - M - 120, 48);

            ctx.fillStyle = '#222222';
            ctx.textAlign = 'center';

            fuente(25, true);
            texto('CLUB DE CONQUISTADORES', W / 2, 80);

            fuente(40, true);
            texto('RENACER', W / 2, 125);

            fuente(25, true);
            texto('HOJA COMPLEMENTARIA', W / 2, 165);

            ctx.textAlign = 'left';
            linea(190);

            fuente(25);
            y = 235;

            [
                'Conquistador: ' + identidad.nombre,
                'Documento: ' + identidad.documento
            ].forEach(valor => {
                dividir(valor, ANCHO).forEach(parte => {
                    texto(parte, M, y);
                    y += 35;
                });
            });

            linea(y);
            y += 50;

            if (y > 550) {
                throw new Error('Identificacion demasiado extensa.');
            }

            linea(1650);

            fuente(20);
            ctx.fillStyle = '#666666';

            texto(
                'Documento confidencial - Uso institucional',
                M, 1690
            );

            ctx.textAlign = 'right';
            texto('Anexo ' + paginas, W - M, 1690);

            ctx.textAlign = 'left';
            ctx.fillStyle = '#222222';
        }

        function titulo(valor) {
            fuente(28, true);
            let partes = dividir(valor, ANCHO);

            if (y + partes.length * 38 + 50 > LIMITE) {
                nuevaPagina();
                fuente(28, true);
                partes = dividir(valor, ANCHO);
            }

            if (y + partes.length * 38 + 50 > LIMITE) {
                throw new Error('Titulo demasiado extenso.');
            }

            partes.forEach(parte => {
                texto(parte, M, y);
                y += 38;
            });

            y += 10;
        }

        nuevaPagina();

        campos.forEach(campo => {
            const encabezado =
                '[' + campo.numero + '] ' + campo.etiqueta;

            titulo(encabezado);

            fuente(26);

            const partes = dividir(campo.texto, ANCHO);

            partes.forEach(parte => {
                if (y + 36 > LIMITE) {
                    nuevaPagina();
                    titulo(encabezado + ' (continuación)');
                    fuente(26);
                }

                texto(parte, M, y);
                y += 36;
            });

            y += 30;
        });

        guardarPagina();

        return paginas;
    }

    return Object.freeze({ agregar, cargarLogos });
})();
