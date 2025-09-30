document.addEventListener('DOMContentLoaded', () => {
    const dni = document.getElementById('dni'),
        nombre = document.getElementById('nombre'),
        btn = document.getElementById('buscarDni'),
        form = document.getElementById('formReserva'),
        msg = document.createElement('div');

    msg.id = 'dni-error-msg';
    msg.className = 'text-danger small mt-1';
    dni.closest('.mb-3').appendChild(msg);

    const error = t => { dni.classList.add('is-invalid'); msg.textContent = t; },
        limpiar = () => { dni.classList.remove('is-invalid'); msg.textContent = ''; };

    btn.onclick = async () => {
        limpiar();
        if (!/^\d{8}$/.test(dni.value)) return error('Ingrese un DNI válido de 8 dígitos.');
        nombre.value = 'Consultando...';

        try {
            const formData = new FormData();
            formData.append('dni', dni.value);

            // Llama al mismo archivo
            const r = await fetch('./api/api-dni.php', { method: 'POST', body: formData });
            const d = await r.json();

            if (d.nombreCompleto) {
                nombre.value = d.nombreCompleto;
            } else if (d.error) {
                error(d.error);
                nombre.value = '';
            } else {
                error('No se encontró el DNI.');
                nombre.value = '';
            }
        } catch {
            error('Error al consultar el DNI.');
            nombre.value = '';
        }
    };

    dni.oninput = limpiar;

    form.onsubmit = e => {
        e.preventDefault();
        const esp = document.getElementById('especialidad').value,
            f = document.getElementById('fecha').value,
            h = document.getElementById('hora').value;
        if (!nombre.value.trim() || !dni.value.trim() || !esp || !f || !h) {
            return mostrar('Por favor, complete todos los campos.', true);
        }
        // Guardar la cita en localStorage
        let citas = [];
        try {
            citas = JSON.parse(localStorage.getItem('citas')) || [];
        } catch { citas = []; }
        citas.push({
            nombre: nombre.value,
            dni: dni.value,
            especialidad: esp,
            fecha: f,
            hora: h
        });
        localStorage.setItem('citas', JSON.stringify(citas));
        mostrar(`<strong>¡Reserva exitosa!</strong><br><b>Nombre:</b> ${nombre.value}<br><b>DNI:</b> ${dni.value}<br><b>Especialidad:</b> ${esp}<br><b>Fecha:</b> ${f}<br><b>Hora:</b> ${h}`);
        setTimeout(function () {
            window.location.href = 'citas.html';
        }, 1200);
        form.reset();
    };

    function mostrar(m, err) {
        const c = document.getElementById('confirmacion');
        c.className = `alert ${err ? 'alert-danger' : 'alert-success'}`;
        c.classList.remove('d-none');
        c.innerHTML = m;
    }
});