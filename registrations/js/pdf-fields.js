const RenacerPDFFields = (() => {
    'use strict';

    const inscripcion = [
        'Nombre y apellido',
        'Fecha de nacimiento - Día',
        'Fecha de nacimiento - Mes',
        'Fecha de nacimiento - Año',
        'Teléfono/Celular',
        'Correo electrónico',
        'Dirección',
        'Barrio',
        'Ciudad',
        'Departamento',
        'Código Postal',
        'Referencia',
        'Documento de Identificación',
        'Órgano Expedidor',
        'Documento profesional',
        'Otra profesión',
        'Nombre del padre',
        'Teléfono del padre',
        'Correo electrónico del padre',
        'Nombre de la madre',
        'Teléfono de la madre',
        'Correo electrónico de la madre',
        'Nombre del responsable',
        'Teléfono del responsable',
        'Correo electrónico del responsable',
        'Tamaño de la camiseta',
        'Firma del responsable',
        'Aclaración del responsable',
        'Cédula de identidad del responsable'
    ];

    const salud = [
        'Nombre y apellido',
        'Plan de Salud',
        'Organismo Nacional de Salud',
        'Fecha - Día',
        'Fecha - Mes',
        'Fecha - Año',
        '2. Problemas cardíacos - Medicamentos',
        '3. Alergia a medicamentos - Medicamentos utilizados',
        '4. Intolerancia a la lactosa - Medicamentos',
        '5. Discapacidad - Descripción',
        '7. Alergia en la piel - Medicamentos',
        '8. Desmayos o convulsiones - Medicamentos',
        '10. Alergias - Medicamentos',
        '11. Diabetes - Medicamentos',
        '13. Fracturas recientes - Descripción',
        '14. Cirugías - Descripción',
        '15. Motivo de hospitalización en los últimos cinco años',
        'Firma del responsable',
        'Aclaración del responsable',
        'Cédula de identidad del responsable'
    ];

    const protegidos = {
        1: new Set([0, 1, 2, 3, 12, 14, 26, 27, 28]),
        2: new Set([0, 3, 4, 5, 17, 18, 19])
    };

    const catalogo = Object.freeze(
        [inscripcion, salud].flatMap((campos, p) =>
            campos.map((nombre, indice) =>
                Object.freeze({
                    pagina: p + 1,
                    indice,
                    codigo: 'P' + (p + 1) + 'C' + indice,
                    etiqueta:
                        (p === 0
                            ? 'Ficha de inscripción'
                            : 'Ficha de salud') +
                        ' - ' + nombre,
                    permiteAnexo:
                        !protegidos[p + 1].has(indice)
                })
            )
        )
    );

    function obtener(pagina, indice) {
        const campo = catalogo.find(c =>
            c.pagina === pagina && c.indice === indice
        );

        if (!campo) {
            throw new Error('Campo PDF no identificado.');
        }

        return campo;
    }

    function listar() {
        return catalogo;
    }

    return Object.freeze({ obtener, listar });
})();
