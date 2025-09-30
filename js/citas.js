function cargarCitas() {
    const tbody = document.querySelector('#tablaCitas tbody');
    tbody.innerHTML = '';
    let citas = [];
    try {
        citas = JSON.parse(localStorage.getItem('citas')) || [];
    } catch { citas = []; }
    if (citas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay citas reservadas.</td></tr>';
        return;
    }
    citas.forEach((cita, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${i + 1}</td><td>${cita.nombre}</td><td>${cita.dni}</td><td>${cita.especialidad}</td><td>${cita.fecha}</td><td>${cita.hora}</td>`;
        tbody.appendChild(tr);
    });
}
window.addEventListener('DOMContentLoaded', cargarCitas);