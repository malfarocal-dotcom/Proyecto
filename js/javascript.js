/* =========================================================
   LIKE: contador (simple)
   =======================================================*/
function darLike(id) {
  const span = document.getElementById(`contador-${id}`);
  if (!span) return;
  span.textContent = parseInt(span.textContent || "0", 10) + 1;
}

/* =========================================================
   MODAL: carga de contenido desde data-*
   =======================================================*/
const postModal = document.getElementById("postModal");
if (postModal) {
  postModal.addEventListener("show.bs.modal", (event) => {
    const btn = event.relatedTarget;
    if (!btn) return;

    const id = btn.getAttribute("data-post-id") || "";
    const title = btn.getAttribute("data-title") || "";
    const country = btn.getAttribute("data-country") || "";
    const img = btn.getAttribute("data-img") || "";
    const summary = btn.getAttribute("data-summary") || "";
    const content = btn.getAttribute("data-content") || "";

    postModal.querySelector("#postId").textContent = id;
    postModal.querySelector("#postTitle").textContent = title;
    postModal.querySelector("#postCountry").textContent = country;
    postModal.querySelector("#postImage").src = img;
    postModal.querySelector("#postSummary").textContent = summary;
    postModal.querySelector("#postContent").textContent = content;
  });
}

/* =========================================================
   TOAST FAVORITOS
   =======================================================*/
document.addEventListener("DOMContentLoaded", () => {
  const saveBtn = document.getElementById("saveFavBtn");
  const toastFav = document.getElementById("toastReserva"); // reutilizamos posicion
  if (saveBtn && toastFav) {
    const toast = new bootstrap.Toast(toastFav);
    saveBtn.addEventListener("click", () => {
      const modal = bootstrap.Modal.getInstance(document.getElementById("postModal"));
      modal && modal.hide();
      toast.show();
    });
  }
});

/* ================== COMENTARIOS (modal) ================== */
(function () {
  const STORAGE_KEY = "lbm-comments";
  const getAll = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } };
  const saveAll = (data) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { } };
  const sanitize = (s) => s.replace(/[<>]/g, "");

  const renderComments = (postId, listEl) => {
    const db = getAll();
    const items = db[postId] || [];
    listEl.innerHTML = items.map(c => `
          <li class="list-group-item">
            <strong>${c.name}</strong>: ${c.text}
            <div class="text-muted small">${new Date(c.ts).toLocaleString()}</div>
          </li>`).join("") || `<li class="list-group-item text-muted">Sin comentarios aún</li>`;
  };

  const modal = document.getElementById("postModal");
  if (!modal) return;
  let currentPostId = null;

  modal.addEventListener("show.bs.modal", (e) => {
    const btn = e.relatedTarget;
    if (!btn) return;
    currentPostId = btn.getAttribute("data-post-id") || "";
    const list = modal.querySelector("#commentsList");
    if (list) renderComments(currentPostId, list);
    const form = modal.querySelector("#commentForm");
    if (form) { form.classList.remove("was-validated"); form.reset(); }
  });

  modal.addEventListener("shown.bs.modal", () => {
    const nameInput = modal.querySelector("#commentName");
    nameInput && nameInput.focus();
  });

  const form = modal.querySelector("#commentForm");
  if (form) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }
      const name = sanitize(modal.querySelector("#commentName").value.trim());
      const text = sanitize(modal.querySelector("#commentText").value.trim());
      if (!name || !text || !currentPostId) return;

      const db = getAll();
      db[currentPostId] = db[currentPostId] || [];
      db[currentPostId].push({ name, text, ts: Date.now() });
      saveAll(db);

      const list = modal.querySelector("#commentsList");
      renderComments(currentPostId, list);
      form.reset();
      form.classList.remove("was-validated");
    });
  }
})();

/* =========================================================
   CONTACTO: validación + toast
   =======================================================*/
(function () {
  const form = document.getElementById("contactForm");
  const toastNode = document.getElementById("toastForm");
  if (!form || !toastNode) return;
  const toast = new bootstrap.Toast(toastNode);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    form.reset();
    form.classList.remove("was-validated");
    toast.show();
  });
})();

/* =========================================================
   RESERVAS: validación + toast de confirmación
   =======================================================*/
(function () {
  const form = document.getElementById("reservaForm");
  const toastEl = document.getElementById("toastReserva");
  if (!form || !toastEl) return;
  const toast = new bootstrap.Toast(toastEl);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // validaciones básicas
    const nombre = document.getElementById("resNombre");
    const fecha = document.getElementById("resFecha");
    const hora = document.getElementById("resHora");
    const personas = document.getElementById("resPersonas");

    const hoy = new Date().toISOString().split("T")[0];
    if (fecha && fecha.value && fecha.value < hoy) {
      fecha.setCustomValidity("La fecha no puede ser pasada.");
    } else {
      fecha.setCustomValidity("");
    }

    const hpers = parseInt(personas.value || "0", 10);
    if (isNaN(hpers) || hpers < 1 || hpers > 20) {
      personas.setCustomValidity("Número de personas inválido.");
    } else {
      personas.setCustomValidity("");
    }

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    // Aquí podrías enviar a backend con fetch(...)
    form.reset();
    form.classList.remove("was-validated");
    toast.show();
  });
})();