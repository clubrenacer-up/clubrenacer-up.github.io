/* Club Renacer - Resumen de revision */

const RenacerReview = (() => {
    'use strict';

    const $ = id => document.getElementById(id);

    function valor(id) {
        const campo = $(id);

        if (!campo) {
            throw new Error('Campo no encontrado: ' + id);
        }

        if (campo.tagName === 'SELECT') {
            return campo.value
                ? campo.selectedOptions[0].textContent.trim()
                : '';
        }

        return campo.value.trim();
    }

    function respuesta(nombre) {
        return document.querySelector(
            '#registration-app input[name="' + nombre + '"]:checked'
        )?.value || '';
    }

    function fila(contenedor, etiqueta, dato) {
        const elemento = document.createElement('div');
        elemento.className = 'reg-summary-row';

        const titulo = document.createElement('span');
        titulo.className = 'reg-summary-label';
        titulo.textContent = etiqueta;

        const contenido = document.createElement('span');
        contenido.className = 'reg-summary-value';
        contenido.textContent = dato || 'No informado';

        elemento.append(titulo, contenido);
        contenedor.appendChild(elemento);
    }

    function campos(contenedor, lista) {
        lista.forEach(([etiqueta, id]) => {
            fila(contenedor, etiqueta, valor(id));
        });
    }

    function generarPersonal() {
        const c = $('reg-summary-personal');
        c.replaceChildren();

        campos(c, [
            ['Nombre y apellido', 'reg-name'],
            ['Sexo', 'reg-sex']
        ]);

        const fecha = valor('reg-birth');

        fila(c, 'Fecha de nacimiento',
            fecha ? fecha.split('-').reverse().join('/') : '');

        campos(c, [
            ['Documento', 'reg-document'],
            ['Organismo expedidor', 'reg-issuer'],
            ['Telefono', 'reg-phone'],
            ['Correo electronico', 'reg-email'],
            ['Direccion', 'reg-address'],
            ['Barrio', 'reg-neighborhood'],
            ['Ciudad', 'reg-city'],
            ['Departamento', 'reg-department'],
            ['Codigo postal', 'reg-postal'],
            ['Referencia', 'reg-reference'],
            ['Talla de camiseta', 'reg-shirt'],
            ['Estado civil', 'reg-civil'],
            ['Bautizado', 'reg-baptized'],
            ['Profesional de salud', 'reg-professional']
        ]);

        if ($('reg-professional').value === 'Si') {
            campos(c, [
                ['Documento profesional',
                    'reg-professional-document'],
                ['Profesion', 'reg-profession']
            ]);

            if ($('reg-profession').value === 'otro') {
                fila(c, 'Otra profesion',
                    valor('reg-other-profession'));
            }
        }
    }

    function generarFamilia() {
        const c = $('reg-summary-family');
        c.replaceChildren();

        campos(c, [
            ['Nombre del padre', 'reg-father-name'],
            ['Telefono del padre', 'reg-father-phone'],
            ['Correo del padre', 'reg-father-email'],
            ['Nombre de la madre', 'reg-mother-name'],
            ['Telefono de la madre', 'reg-mother-phone'],
            ['Correo de la madre', 'reg-mother-email'],
            ['Responsable legal', 'reg-guardian-type']
        ]);

        if ($('reg-guardian-type').value === 'other') {
            campos(c, [
                ['Nombre del tutor', 'reg-guardian-name'],
                ['Telefono del tutor', 'reg-guardian-phone'],
                ['Correo del tutor', 'reg-guardian-email']
            ]);
        }

        fila(c, 'Cedula del responsable',
            valor('reg-guardian-document'));
    }

    function generarSalud() {
        const c = $('reg-summary-health');
        c.replaceChildren();

        campos(c, [
            ['Plan de salud', 'reg-health-plan'],
            ['Organismo de salud', 'reg-health-organization']
        ]);

        const enfermedades = [...document.querySelectorAll(
            '#registration-app .reg-disease:checked'
        )].map(campo => campo.value);

        fila(c, 'Enfermedades anteriores',
            $('reg-no-diseases').checked
                ? 'Ninguna'
                : enfermedades.join(', '));

        for (let n = 2; n <= 14; n++) {
            const pregunta = $('reg-question-' + n);
            const titulo = pregunta.querySelector('legend');
            const contestacion = respuesta('reg-q' + n);

            fila(c, titulo.textContent.trim(), contestacion);

            const detalle = $('reg-q' + n + '-text');

            if (contestacion === 'Sí' && detalle) {
                fila(c, 'Informacion complementaria',
                    detalle.value.trim());
            }

            if (n === 9 && contestacion === 'Sí') {
                fila(c, 'Seguimiento profesional',
                    respuesta('reg-q9s'));
            }
        }

        campos(c, [
            ['Hospitalizaciones', 'reg-hospitalization'],
            ['Grupo sanguineo', 'reg-blood-type'],
            ['Factor RH', 'reg-rh']
        ]);
    }

    function generarAutorizacion() {
        const c = $('reg-summary-consent');
        c.replaceChildren();

        fila(c, 'Autorizacion del responsable',
            $('consentimiento').checked
                ? 'Aceptada'
                : 'Pendiente');

        fila(c, 'Firma del responsable',
            'Se realizara presencialmente');
    }

    function generar() {
        generarPersonal();
        generarFamilia();
        generarSalud();
        generarAutorizacion();
    }

    return Object.freeze({
        generar
    });

})();
