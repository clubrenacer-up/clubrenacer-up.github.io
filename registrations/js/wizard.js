/* Club Renacer - Control de etapas */

const RenacerWizard = (() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const app = $('registration-app');

    let etapa = 1;
    const totalEtapas = 5;

    function mostrarEtapa(numero) {
        // Impedir cambios de etapa durante el procesamiento.
        if (app.dataset.bloqueado === 'true') {
            return;
        }

        if (!Number.isInteger(numero)) return;
        if (numero < 1 || numero > totalEtapas) return;

        if (numero === totalEtapas) {
            try {
                RenacerReview.generar();
            } catch (error) {
                $('reg-feedback').textContent =
                    'No se pudo generar el resumen. Revisá los datos.';
                console.error('[Renacer] Error al generar el resumen.');
                return;
            }
        }

        etapa = numero;

        app.querySelectorAll('.reg-panel').forEach(panel => {
            panel.hidden = Number(panel.dataset.step) !== etapa;
        });

        app.querySelectorAll('.reg-steps span').forEach((item, i) => {
            item.classList.toggle('active', i + 1 === etapa);
            item.classList.toggle('completed', i + 1 < etapa);

            if (i + 1 === etapa) {
                item.setAttribute('aria-current', 'step');
            } else {
                item.removeAttribute('aria-current');
            }
        });

        $('reg-step-label').textContent =
            `Paso ${etapa} de ${totalEtapas}`;

        const porcentaje = etapa * 20;

        $('reg-percent').textContent = porcentaje + '%';
        $('reg-progress-fill').style.width = porcentaje + '%';

        $('reg-prev').hidden = etapa === 1;
        $('reg-next').hidden = etapa === totalEtapas;

        $('reg-next').textContent =
            etapa === 4 ? 'Continuar a revisión' : 'Continuar';

        $('reg-feedback').textContent = '';

        if (!app.hidden) {
            window.scrollTo({top: 0, behavior: 'smooth'});
        }
    }

    function controlarProfesional() {
        const profesional = $('reg-professional').value === 'Si';

        $('reg-professional-details').hidden = !profesional;

        $('reg-other-profession-field').hidden =
            !profesional || $('reg-profession').value !== 'otro';
    }

    function controlarResponsable() {
        $('reg-other-guardian').hidden =
            $('reg-guardian-type').value !== 'other';
    }

    function controlarEnfermedades() {
        const ninguna = $('reg-no-diseases').checked;

        app.querySelectorAll('.reg-disease').forEach(campo => {
            if (ninguna) campo.checked = false;
            campo.disabled = ninguna;
        });
    }

    function respuesta(nombre) {
        return app.querySelector(
            `input[name="${nombre}"]:checked`
        )?.value || '';
    }

    function controlarPreguntasMedicas() {
        for (let numero = 2; numero <= 14; numero++) {
            const afirmativa =
                respuesta('reg-q' + numero) === 'Sí';

            const detalle = $('reg-q' + numero + '-details');

            if (detalle) {
                detalle.hidden = !afirmativa;
            }

            if (numero === 9) {
                $('reg-q9-followup').hidden = !afirmativa;
            }
        }
    }


    function valor(id) {
        return $(id).value.trim();
    }

    function errorValidacion(mensaje, campo) {
        const panel = campo?.closest('.reg-panel');

        if (panel && Number(panel.dataset.step) !== etapa) {
            mostrarEtapa(Number(panel.dataset.step));
        }

        $('reg-feedback').textContent = mensaje;

        if (campo) {
            campo.focus();
            campo.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }

        return false;
    }

    function validarEtapa(numero) {
        $('reg-feedback').textContent = '';

        const panel = app.querySelector(
            `.reg-panel[data-step="${numero}"]`
        );

        if (!panel) return false;

        // Validacion de campos visibles y habilitados.
        for (const campo of panel.querySelectorAll(
            'input, select, textarea'
        )) {
            if (campo.disabled) {
                continue;
            }

            // Ignorar campos condicionales ocultos,
            // pero no la etapa completa.
            let oculto = campo.hidden;
            let padre = campo.parentElement;

            while (padre && padre !== panel) {
                if (padre.hidden) {
                    oculto = true;
                    break;
                }

                padre = padre.parentElement;
            }

            if (oculto) {
                continue;
            }

            if (!campo.checkValidity()) {
                return errorValidacion(
                    campo.validationMessage ||
                    'Verificá los campos obligatorios.',
                    campo
                );
            }

            if (
                campo.required &&
                campo.type !== 'radio' &&
                campo.type !== 'checkbox' &&
                !campo.value.trim()
            ) {
                return errorValidacion(
                    'Completá este campo obligatorio.',
                    campo
                );
            }
        }

        // Datos personales.
        if (numero === 1) {
            if (valor('reg-name').length < 3) {
                return errorValidacion(
                    'Ingresá el nombre y apellido completos.',
                    $('reg-name')
                );
            }

            const fecha = valor('reg-birth');
            const hoy = new Date();

            const fechaLocal = [
                hoy.getFullYear(),
                String(hoy.getMonth() + 1).padStart(2, '0'),
                String(hoy.getDate()).padStart(2, '0')
            ].join('-');

            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
                fecha > fechaLocal ||
                fecha < '1900-01-01'
            ) {
                return errorValidacion(
                    'Ingresá una fecha de nacimiento válida.',
                    $('reg-birth')
                );
            }

            if (valor('reg-professional') === 'Si') {
                if (!valor('reg-profession')) {
                    return errorValidacion(
                        'Seleccioná la profesión.',
                        $('reg-profession')
                    );
                }

                if (
                    valor('reg-profession') === 'otro' &&
                    !valor('reg-other-profession')
                ) {
                    return errorValidacion(
                        'Especificá la profesión.',
                        $('reg-other-profession')
                    );
                }
            }
        }

        // Datos familiares.
        if (numero === 2) {
            const tipo = valor('reg-guardian-type');

            const prefijos = {
                father: 'reg-father',
                mother: 'reg-mother',
                other: 'reg-guardian'
            };

            const prefijo = prefijos[tipo];

            if (!prefijo) {
                return errorValidacion(
                    'Seleccioná al responsable legal.',
                    $('reg-guardian-type')
                );
            }

            if (valor(prefijo + '-name').length < 3) {
                return errorValidacion(
                    'Ingresá el nombre completo del responsable.',
                    $(prefijo + '-name')
                );
            }

            const telefono = valor(prefijo + '-phone');
            const digitos = telefono.replace(/\D/g, '');

            if (
                !/^[+\d\s().-]+$/.test(telefono) ||
                digitos.length < 7 ||
                digitos.length > 15
            ) {
                return errorValidacion(
                    'Ingresá un teléfono válido del responsable.',
                    $(prefijo + '-phone')
                );
            }
        }

        // Ficha de salud.
        if (numero === 3) {
            const enfermedades = app.querySelectorAll(
                '.reg-disease:checked'
            ).length;

            if (
                enfermedades === 0 &&
                !$('reg-no-diseases').checked
            ) {
                return errorValidacion(
                    'Seleccioná las enfermedades o indicá ninguna.',
                    $('reg-no-diseases')
                );
            }

            for (let n = 2; n <= 14; n++) {
                if (!respuesta('reg-q' + n)) {
                    return errorValidacion(
                        'Respondé todas las preguntas médicas.',
                        app.querySelector(
                            `input[name="reg-q${n}"]`
                        )
                    );
                }

                const detalle = $('reg-q' + n + '-text');

                if (
                    respuesta('reg-q' + n) === 'Sí' &&
                    detalle &&
                    !detalle.value.trim()
                ) {
                    return errorValidacion(
                        'Completá la información médica solicitada. ' +
                        'Si no utiliza medicamentos o no conoce ' +
                        'el dato, indicalo expresamente.',
                        detalle
                    );
                }
            }

            if (
                respuesta('reg-q9') === 'Sí' &&
                !respuesta('reg-q9s')
            ) {
                return errorValidacion(
                    'Indicá si realiza seguimiento profesional.',
                    app.querySelector('input[name="reg-q9s"]')
                );
            }
        }

        // Autorizacion.
        if (numero === 4) {
            if (!$('consentimiento').checked) {
                return errorValidacion(
                    'Debés aceptar la autorización del responsable.',
                    $('consentimiento')
                );
            }
        }

        return true;
    }



    function validarTodo() {
        controlarProfesional();
        controlarResponsable();
        controlarEnfermedades();
        controlarPreguntasMedicas();

        for (let numero = 1; numero <= 4; numero++) {
            if (!validarEtapa(numero)) {
                return false;
            }
        }

        return true;
    }

    function integrarConsentimiento() {
        const consentimiento = $('consentimiento');
        const destino = $('reg-consent-slot');

        if (!consentimiento || !destino) {
            throw new Error(
                'No se encontro el campo de consentimiento.'
            );
        }

        const contenedor = consentimiento.closest('.consentimiento');

        if (!contenedor) {
            throw new Error(
                'Contenedor de consentimiento no encontrado.'
            );
        }

        if (document.querySelectorAll('#consentimiento').length !== 1) {
            throw new Error(
                'Se detectaron campos de consentimiento duplicados.'
            );
        }

        destino.appendChild(contenedor);

        consentimiento.required = true;

        return {
            integrado: destino.contains(consentimiento),
            identificadorConservado: consentimiento.id === 'consentimiento'
        };
    }

    function iniciar() {
        $('reg-prev').addEventListener('click', () => {
            mostrarEtapa(etapa - 1);
        });

        $('reg-next').addEventListener('click', () => {
            if (validarEtapa(etapa)) {
                mostrarEtapa(etapa + 1);
            }
        });

        app.querySelectorAll('[data-edit-step]').forEach(boton => {
            boton.addEventListener('click', () => {
                mostrarEtapa(Number(boton.dataset.editStep));
            });
        });

        $('reg-professional').addEventListener(
            'change', controlarProfesional
        );

        $('reg-profession').addEventListener(
            'change', controlarProfesional
        );

        $('reg-guardian-type').addEventListener(
            'change', controlarResponsable
        );

        $('reg-no-diseases').addEventListener(
            'change', controlarEnfermedades
        );

        app.querySelectorAll(
            '.reg-medical-question input[type="radio"]'
        ).forEach(campo => {
            campo.addEventListener(
                'change', controlarPreguntasMedicas
            );
        });

        controlarProfesional();
        controlarResponsable();
        controlarEnfermedades();
        controlarPreguntasMedicas();

        mostrarEtapa(1);

        console.info('[Renacer] Control de etapas inicializado.');
    }

    iniciar();

    return Object.freeze({
        mostrarEtapa,
        integrarConsentimiento,
        validarTodo,
        obtenerEtapa: () => etapa
    });

})();
