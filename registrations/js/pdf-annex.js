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

        if (
            !Array.isArray(logos) ||
            logos.length !== 2 ||
            logos.some(img => !img || !img.naturalWidth || !img.naturalHeight)
        ) {
            throw new Error('Logos institucionales no disponibles.');
        }

        const anchoUtil = CONFIG.ancho - CONFIG.margen * 2;

        let y = CONFIG.inicioContenido;
        let paginas = 0;

        function nuevaPagina() {
            pdf.addPage('a4', 'portrait');
            paginas++;

            pdf.setFillColor(180, 35, 44);
            pdf.rect(0, 0, 210, 5, 'F');

            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(30, 30, 30);

            dibujarLogo(pdf, logos[0], 15, 8, 20, 20);
            dibujarLogo(pdf, logos[1], 175, 8, 20, 20);

            pdf.setFontSize(11);
            pdf.text(
                'CLUB DE CONQUISTADORES',
                105, 13, { align: 'center' }
            );

            pdf.setFontSize(15);
            pdf.text(
                'RENACER',
                105, 20, { align: 'center' }
            );

            pdf.setFontSize(10);
            pdf.text(
                'HOJA COMPLEMENTARIA',
                105, 26, { align: 'center' }
            );

            pdf.setDrawColor(190, 190, 190);
            pdf.line(15, 30, 195, 30);

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);

            const nombre = pdf.splitTextToSize(
                'Conquistador: ' + String(identidad.nombre || ''),
                anchoUtil
            );

            const documento = pdf.splitTextToSize(
                'Documento: ' + String(identidad.documento || ''),
                anchoUtil
            );

            let cabeceraY = 36;

            [...nombre, ...documento].forEach(linea => {
                if (cabeceraY > 52) {
                    throw new Error(
                        'Identificacion demasiado extensa para el anexo.'
                    );
                }

                pdf.text(linea, 15, cabeceraY);
                cabeceraY += 5;
            });

            pdf.setDrawColor(190, 190, 190);
            pdf.line(15, 56, 195, 56);

            pdf.line(15, 278, 195, 278);

            pdf.setFontSize(8);
            pdf.setTextColor(100, 100, 100);

            pdf.text(
                'Documento confidencial - Uso institucional',
                15, 283
            );

            pdf.text(
                'Anexo ' + paginas,
                195, 283, { align: 'right' }
            );

            pdf.setTextColor(30, 30, 30);

            y = CONFIG.inicioContenido;
        }

        function escribirTitulo(titulo) {
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);

            const lineas = pdf.splitTextToSize(
                titulo, anchoUtil
            );

            const altura = lineas.length * 5;

            if (y + altura + 10 > CONFIG.limiteContenido) {
                nuevaPagina();
            }

            if (y + altura + 10 > CONFIG.limiteContenido) {
                throw new Error('Titulo complementario demasiado extenso.');
            }

            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(11);

            lineas.forEach(linea => {
                pdf.text(linea, 15, y);
                y += 5;
            });

            y += 2;
        }

        nuevaPagina();

        campos.forEach((campo, indice) => {
            const titulo =
                (indice + 1) + '. ' + String(campo.etiqueta || 'Campo');

            escribirTitulo(titulo);

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);

            const lineas = pdf.splitTextToSize(
                String(campo.texto || ''),
                anchoUtil
            );

            lineas.forEach(linea => {
                if (y > CONFIG.limiteContenido) {
                    nuevaPagina();

                    escribirTitulo(titulo + ' (continuación)');

                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(10);
                }

                pdf.text(linea, 15, y);
                y += CONFIG.interlineado;
            });

            y += 7;
        });

        return paginas;
    }

    return Object.freeze({ agregar, cargarLogos });
})();
