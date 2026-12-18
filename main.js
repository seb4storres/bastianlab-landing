/* ============================================================
   CONFIGURACIÓN: cambia aquí tu número de WhatsApp
   (código de país + número, sin "+", espacios ni guiones)
   ============================================================ */
const WHATSAPP = "573186596349";

document.documentElement.classList.remove("no-js");

/* Enlaces de WhatsApp con mensaje precargado */
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
});

/* Menú móvil */
const burger = document.querySelector(".nav__burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  menu.classList.toggle("open", !open);
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    menu.classList.remove("open");
  })
);

/* Borde del menú al hacer scroll */
const nav = document.querySelector(".nav");
addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > 10), { passive: true });

/* Animación de aparición (respaldo si motion.js no se activa) */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
if (!window.__motion) document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* Cuadro de diálogo de captura de datos */
const modal = document.getElementById("lead-modal");
const modalInteres = modal.querySelector('input[name="interes"]');

function openLead(interes) {
  modalInteres.value = interes || "General";
  if (typeof modal.showModal === "function") {
    modal.showModal(); // el foco inicial lo pone el atributo autofocus
  } else {
    location.hash = "#contacto";
  }
}
document.querySelectorAll("[data-open-lead]").forEach((el) =>
  el.addEventListener("click", (ev) => {
    ev.preventDefault();
    openLead(el.dataset.interes);
  })
);
/* Respaldo para navegadores sin command="close" (Invoker Commands) */
if (!("commandForElement" in HTMLButtonElement.prototype)) {
  modal.querySelector("[data-close]").addEventListener("click", () => modal.close());
}
/* Respaldo para navegadores sin closedby="any" (cerrar al tocar fuera).
   Se mide la posición del puntero: el propio <dialog> también es el target
   de los clics en su relleno, así que comparar e.target lo cerraría por error. */
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const fuera = (e) => {
    const r = modal.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pulsoFuera = false;
  modal.addEventListener("pointerdown", (e) => (pulsoFuera = fuera(e)));
  modal.addEventListener("pointerup", (e) => pulsoFuera && fuera(e) && modal.close());
}

/* Envío de formularios a Netlify Forms sin recargar la página */
document.querySelectorAll("[data-lead-form]").forEach((form) => {
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const note = form.querySelector(".form__note");
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    note.className = "form__note";
    note.textContent = "Enviando…";
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (!res.ok) throw new Error(res.status);
      const nombre = (form.querySelector('[name="nombre"]').value || "").split(" ")[0];
      form.classList.add("is-sent");
      note.classList.add("ok");
      note.textContent = `¡Gracias${nombre ? ", " + nombre : ""}! Te contactaremos en menos de 24 horas.`;
      window.dataLayer?.push({ event: "lead_enviado", formulario: form.getAttribute("name") });
    } catch (err) {
      note.classList.add("err");
      note.innerHTML = `No pudimos enviar tus datos. Escríbenos por <a href="https://wa.me/${WHATSAPP}">WhatsApp</a>.`;
      btn.disabled = false;
    }
  });
});

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
