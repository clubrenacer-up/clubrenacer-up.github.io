/* Club Renacer - Sincronizacion con fichas PDF */

const RenacerPDF = (() => {
    'use strict';

    const $ = id => document.getElementById(id);

    function valor(id) {
        const campo = $(id);

        if (!campo) {
            throw new Error('Campo no encontrado: ' + id);
        }

        return campo.value.trim();
    }

    function respuesta(nombre) {
        return document.querySelector(
            '#registration-app input[name="' + nombre + '"]:checked'
        )?.value || '';
    }

    function obtenerResponsable() {
        const prefijos = {
            father: 'reg-father',
            mother: 'reg-mother',
            other: 'reg-guardian'
        };

        const tipo = valor('reg-guardian-type');
        const prefijo = prefijos[tipo];

        if (!prefijo) {
            throw new Error('Responsable legal no seleccionado.');
        }

        return {
            tipo,
            nombre: valor(prefijo + '-name'),
            telefono: valor(prefijo + '-phone'),
            correo: valor(prefijo + '-email'),
            documento: valor('reg-guardian-document')
        };
    }

    function sincronizarTextos() {
        const paginas = [...document.querySelectorAll('#doc .page')];

        if (paginas.length !== 2) {
            throw new Error('Cantidad inesperada de fichas PDF.');
        }

        const p1 = [...paginas[0].querySelectorAll('input[type=text]')];
        const p2 = [...paginas[1].querySelectorAll('input[type=text]')];

        if (p1.length !== 29 || p2.length !== 20) {
            throw new Error('Estructura de fichas PDF inesperada.');
        }

        const responsable = obtenerResponsable();
        const nacimiento = valor('reg-birth').split('-');

        const fecha = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'America/Asuncion',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(new Date()).split('/');

        const profesional = valor('reg-professional') === 'Si';

        const datos1 = {
            0: valor('reg-name'),
            1: nacimiento[2] || '',
            2: nacimiento[1] || '',
            3: nacimiento[0] || '',
            4: valor('reg-phone'),
            5: valor('reg-email'),
            6: valor('reg-address'),
            7: valor('reg-neighborhood'),
            8: valor('reg-city'),
            9: valor('reg-department'),
            10: valor('reg-postal'),
            11: valor('reg-reference'),
            12: valor('reg-document'),
            13: valor('reg-issuer'),

            14: profesional
                ? valor('reg-professional-document') : '',

            15: profesional && valor('reg-profession') === 'otro'
                ? valor('reg-other-profession') : '',

            16: valor('reg-father-name'),
            17: valor('reg-father-phone'),
            18: valor('reg-father-email'),

            19: valor('reg-mother-name'),
            20: valor('reg-mother-phone'),
            21: valor('reg-mother-email'),

            22: responsable.tipo === 'other'
                ? responsable.nombre : '',

            23: responsable.tipo === 'other'
                ? responsable.telefono : '',

            24: responsable.tipo === 'other'
                ? responsable.correo : '',

            25: valor('reg-shirt'),

            26: '',
            27: responsable.nombre,
            28: responsable.documento
        };

        function detalle(numero) {
            return respuesta('reg-q' + numero) === 'Sí'
                ? valor('reg-q' + numero + '-text')
                : '';
        }

        const datos2 = {
            0: valor('reg-name'),
            1: valor('reg-health-plan'),
            2: valor('reg-health-organization'),

            3: fecha[0],
            4: fecha[1],
            5: fecha[2],

            6: detalle(2),
            7: detalle(3),
            8: detalle(4),
            9: detalle(5),
            10: detalle(7),
            11: detalle(8),
            12: detalle(10),
            13: detalle(11),
            14: detalle(13),
            15: detalle(14),

            16: valor('reg-hospitalization'),

            17: '',
            18: responsable.nombre,
            19: responsable.documento
        };

        Object.entries(datos1).forEach(([i, dato]) => {
            p1[Number(i)].value = dato;
        });

        Object.entries(datos2).forEach(([i, dato]) => {
            p2[Number(i)].value = dato;
        });

        return {
            inscripcion: p1.length,
            salud: p2.length,
            total: p1.length + p2.length,
            firmasVacias: p1[26].value === '' &&
                          p2[17].value === ''
        };
    }


    function sincronizarOpciones() {
        const paginas = [...document.querySelectorAll('#doc .page')];

        if (paginas.length !== 2) {
            throw new Error('Cantidad inesperada de fichas.');
        }

        const p1 = paginas[0];
        const p2 = paginas[1];

        function seleccionar(pagina, nombre, dato) {
            const opciones = [...pagina.querySelectorAll(
                'input[type="radio"]'
            )].filter(campo => campo.name === nombre);

            if (!opciones.length) {
                throw new Error('Grupo PDF no encontrado: ' + nombre);
            }

            const coincidencia = opciones.find(
                campo => campo.value === dato
            );

            if (dato && !coincidencia) {
                throw new Error('Opcion PDF invalida: ' + nombre);
            }

            opciones.forEach(campo => {
                campo.checked = campo === coincidencia;
            });
        }

        // Ficha de inscripcion.
        seleccionar(p1, 'sexo', valor('reg-sex'));
        seleccionar(p1, 'prof', valor('reg-professional'));
        seleccionar(p1, 'ec', valor('reg-civil'));
        seleccionar(p1, 'bau', valor('reg-baptized'));

        const profesional = valor('reg-professional') === 'Si';
        const profesion = profesional ? valor('reg-profession') : '';

        seleccionar(
            p1,
            'pf',
            profesion === 'otro' ? '' : profesion
        );

        if (profesional && profesion === 'otro') {
            const otro = p1.querySelector('#pfo');

            if (!otro) {
                throw new Error('Opcion Otra profesion no encontrada.');
            }

            otro.checked = true;
        }

        // Enfermedades de la ficha de salud.
        const enfermedadesWeb = [...document.querySelectorAll(
            '#registration-app .reg-disease'
        )];

        const enfermedadesPDF = [...p2.querySelectorAll('.dc')];

        if (
            enfermedadesWeb.length !== 19 ||
            enfermedadesPDF.length !== 19
        ) {
            throw new Error('Cantidad inesperada de enfermedades.');
        }

        const seleccionadas = new Set(
            enfermedadesWeb
                .filter(campo => campo.checked)
                .map(campo => campo.value.trim())
        );

        const ninguna = $('reg-no-diseases').checked;

        if (ninguna && seleccionadas.size > 0) {
            throw new Error('Seleccion contradictoria de enfermedades.');
        }

        enfermedadesPDF.forEach(campo => {
            const etiqueta = campo.closest('label');

            if (!etiqueta) {
                throw new Error('Etiqueta de enfermedad no encontrada.');
            }

            const copia = etiqueta.cloneNode(true);

            copia.querySelectorAll('input, i').forEach(
                elemento => elemento.remove()
            );

            const enfermedad = copia.textContent.trim();

            if (!enfermedadesWeb.some(
                web => web.value.trim() === enfermedad
            )) {
                throw new Error('Enfermedad sin correspondencia.');
            }

            campo.checked = !ninguna &&
                            seleccionadas.has(enfermedad);
        });

        // Preguntas medicas del 2 al 14.
        for (let n = 2; n <= 14; n++) {
            seleccionar(
                p2,
                'q' + n,
                respuesta('reg-q' + n)
            );
        }

        // Seguimiento psicologico.
        seleccionar(
            p2,
            'q9s',
            respuesta('reg-q9') === 'Sí'
                ? respuesta('reg-q9s')
                : ''
        );

        // Grupo sanguineo y factor RH.
        const grupo = valor('reg-blood-type');
        const rh = valor('reg-rh');

        seleccionar(
            p2,
            'abo',
            grupo === 'desconocido' ? '' : grupo
        );

        seleccionar(
            p2,
            'rh',
            rh === 'desconocido' ? '' : rh
        );

        return {
            enfermedades: enfermedadesPDF.length,
            enfermedadesMarcadas: enfermedadesPDF.filter(
                campo => campo.checked
            ).length,
            preguntasMedicas: 13
        };
    }

    function sincronizarTodo() {
        const textos = sincronizarTextos();
        const opciones = sincronizarOpciones();

        return {
            textos,
            opciones
        };
    }

    return Object.freeze({
        sincronizarTextos,
        sincronizarOpciones,
        sincronizarTodo
    });

})();
