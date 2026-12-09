const RenacerOverflow = (() => {
    'use strict';

    const MINIMO = 12;

    function ajustar(documento) {
        const paginas = [
            ...documento.querySelectorAll('#doc .page')
        ];

        if (paginas.length !== 2) {
            throw new Error('Cantidad inesperada de fichas PDF.');
        }

        const complementarios = [];
        const errores = [];
        const ventana = documento.defaultView;

        paginas.forEach((pagina, p) => {
            const campos = [...pagina.querySelectorAll('.tv')];
            const esperado = p === 0 ? 29 : 20;

            if (campos.length !== esperado) {
                throw new Error(
                    'Cantidad inesperada de campos en pagina ' + (p + 1)
                );
            }

            campos.forEach((campo, indice) => {
                const textoOriginal = campo.textContent;

                if (!textoOriginal.trim()) return;

                const definicion = RenacerPDFFields.obtener(
                    p + 1, indice
                );

                let tamano = parseFloat(
                    ventana.getComputedStyle(campo).fontSize
                );

                if (
                    campo.clientWidth <= 0 ||
                    !Number.isFinite(tamano)
                ) {
                    throw new Error(
                        'No se pudo medir: ' + definicion.etiqueta
                    );
                }

                while (
                    campo.scrollWidth > campo.clientWidth &&
                    tamano > MINIMO
                ) {
                    tamano = Math.max(MINIMO, tamano - 0.25);
                    campo.style.fontSize = tamano + 'px';
                }

                if (campo.scrollWidth <= campo.clientWidth) {
                    return;
                }

                if (!definicion.permiteAnexo) {
                    errores.push(definicion.etiqueta);
                    return;
                }

                const numero = complementarios.length + 1;
                const referencia = 'Ver anexo [' + numero + ']';

                campo.textContent = referencia;
                campo.style.fontSize = MINIMO + 'px';
                campo.style.fontWeight = 'bold';

                if (campo.scrollWidth > campo.clientWidth) {
                    campo.textContent = '[' + numero + ']';
                }

                if (campo.scrollWidth > campo.clientWidth) {
                    errores.push(definicion.etiqueta);
                    return;
                }

                complementarios.push({
                    numero,
                    codigo: definicion.codigo,
                    pagina: definicion.pagina,
                    indice: definicion.indice,
                    etiqueta: definicion.etiqueta,
                    texto: textoOriginal
                });
            });
        });

        if (errores.length) {
            const error = new Error(
                'Campos sin espacio suficiente: ' +
                errores.join('; ')
            );

            error.codigo = 'PDF_TEXTO_EXCEDIDO';
            throw error;
        }

        return complementarios;
    }

    return Object.freeze({ ajustar });
})();
