/* ============================================================
   MOVIMIENTO (GSAP + ScrollTrigger + SplitText + Lenis)
   - Solo corre si el visitante no pidió reducir movimiento.
   - Si las librerías no cargan, main.js usa la aparición simple.
   - Estrella de la página: el Proceso fijo que avanza con el scroll.
   ============================================================ */
(() => {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { gsap, ScrollTrigger, SplitText } = window;
  if (quiet || !gsap || !ScrollTrigger || !SplitText) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);
  const root = document.documentElement;
  root.classList.add("gsap-on");
  window.__motion = true; // main.js no arma la aparición simple

  const ease = "expo.out";
  const fine = matchMedia("(pointer: fine)").matches;

  /* ---------- Scroll suave (solo mouse o trackpad; en celular, el nativo) ---------- */
  let lenis = null;
  if (fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, anchors: { offset: -80 }, prevent: (n) => n.closest?.("dialog") });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    const modal = document.getElementById("lead-modal");
    if (modal) {
      new MutationObserver(() => (modal.open ? lenis.stop() : lenis.start())).observe(modal, { attributes: true, attributeFilter: ["open"] });
    }
  }

  /* ---------- Hero: entrada al cargar ---------- */
  const hero = document.querySelector(".hero");
  const heroCopy = hero.querySelector(".hero__copy");
  const heroArt = hero.querySelector(".hero__art");
  gsap.set([heroCopy, heroArt], { opacity: 1, y: 0 });

  const intro = gsap.timeline({ defaults: { ease } });
  SplitText.create(hero.querySelector("h1"), {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit(self) {
      return intro.from(self.lines, { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.1);
    },
  });
  intro
    .from(heroCopy.querySelectorAll(".eyebrow, .lead, .hero__ctas, .hero__checks"), { opacity: 0, y: 24, duration: 1, stagger: 0.08 }, 0.35)
    .from(heroArt, { opacity: 0, y: 60, rotate: 2.5, duration: 1.4 }, 0.25)
    // el código "se escribe" línea por línea
    .fromTo(heroArt.querySelector(".editor__code"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.6, ease: "steps(11)" }, 0.9);

  /* ---------- Hero: capas con distinta velocidad al bajar ---------- */
  const heroScroll = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
  gsap.to(heroArt.querySelector(".editor"), { yPercent: -14, ease: "none", scrollTrigger: heroScroll });
  gsap.to(hero.querySelector(".hero__grid-bg"), { yPercent: 18, ease: "none", scrollTrigger: heroScroll });
  gsap.to(heroCopy, { yPercent: 8, opacity: 0.35, ease: "none", scrollTrigger: { ...heroScroll, start: "20% top" } });

  /* ---------- Tecnologías: entran una tras otra ---------- */
  gsap.from(".stack li", {
    opacity: 0, y: 14, duration: 0.8, stagger: 0.05, ease,
    scrollTrigger: { trigger: ".stack", start: "top 90%", once: true },
  });

  /* ---------- Títulos de sección: las líneas suben desde una máscara ---------- */
  document.querySelectorAll(".sec-head").forEach((head) => {
    gsap.set(head, { opacity: 1, y: 0 });
    const h2 = head.querySelector("h2");
    const rest = head.querySelectorAll(".kicker, h2 ~ p");
    SplitText.create(h2, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 105, duration: 1.1, stagger: 0.1, ease,
          scrollTrigger: { trigger: head, start: "top 85%", once: true },
        });
      },
    });
    gsap.from(rest, { opacity: 0, y: 16, duration: 0.9, stagger: 0.08, ease, scrollTrigger: { trigger: head, start: "top 85%", once: true } });
  });

  /* ---------- Los dos servicios: la tarjeta se "abre" con el scroll ---------- */
  gsap.utils.toArray(".pillar").forEach((card) => {
    gsap.set(card, { opacity: 1, y: 0 });
    gsap.fromTo(card,
      { clipPath: "inset(9% 7% 9% 7% round 24px)" },
      { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger: { trigger: card, start: "top 95%", end: "top 45%", scrub: 0.6 } }
    );
    gsap.from(card.children, {
      opacity: 0, y: 30, duration: 1, stagger: 0.06, ease,
      scrollTrigger: { trigger: card, start: "top 70%", once: true },
    });
  });

  /* ---------- Grupos de tarjetas: entran en cascada ---------- */
  const batch = (sel, vars = {}) =>
    ScrollTrigger.batch(sel, {
      start: "top 88%",
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, x: 0, duration: 1, stagger: 0.09, ease, overwrite: true, ...vars }),
    });
  batch(".card");
  batch(".why__item");
  batch(".plan");
  batch(".faq details", { duration: 0.8, stagger: 0.05 });

  /* ---------- Producto: los módulos llegan desde la derecha ---------- */
  gsap.set(".product__copy", { opacity: 1, y: 0 });
  gsap.from(".product__copy > *", { opacity: 0, y: 24, duration: 1, stagger: 0.08, ease, scrollTrigger: { trigger: ".product", start: "top 75%", once: true } });
  const feats = document.querySelector(".product__feats");
  gsap.set(feats, { opacity: 1, y: 0 });
  gsap.from(feats.children, { opacity: 0, x: 60, duration: 1.1, stagger: 0.1, ease, scrollTrigger: { trigger: feats, start: "top 80%", once: true } });

  /* ---------- Contacto ---------- */
  batch(".contact__copy, .contact .form");

  /* ---------- PROCESO (efecto principal): la sección se fija y avanza con el scroll ---------- */
  const proceso = document.getElementById("proceso");
  const steps = gsap.utils.toArray("#proceso .step");
  const bar = proceso.querySelector(".steps__bar span");
  gsap.set(steps, { opacity: 1, y: 0 });

  const mm = gsap.matchMedia();
  mm.add("(min-width: 1000px) and (min-height: 700px)", () => {
    proceso.classList.add("is-pinned");
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: proceso, start: "top top", end: "+=" + steps.length * 55 + "%", pin: true, scrub: 0.8, anticipatePin: 1 },
    });
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: steps.length }, 0);
    steps.forEach((step, i) => {
      tl.fromTo(step, { opacity: 0.25, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, i * 0.92)
        .fromTo(step.querySelector(".step__n"), { backgroundColor: "rgba(34,211,238,0.1)", color: "#22D3EE" }, { backgroundColor: "#22D3EE", color: "#0A1222", duration: 0.3 }, i * 0.92 + 0.3);
    });
    return () => proceso.classList.remove("is-pinned");
  });
  mm.add("(max-width: 999px), (max-height: 699px)", () => {
    gsap.from(steps, {
      opacity: 0, y: 40, duration: 1, stagger: 0.12, ease,
      scrollTrigger: { trigger: proceso.querySelector(".steps"), start: "top 85%", once: true },
    });
  });

  /* ---------- Botones principales "magnéticos" (solo con mouse) ---------- */
  if (fine) {
    document.querySelectorAll(".btn--primary:not(.btn--block)").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px");
        btn.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });
  }

  /* Recalcular cuando cargan las fuentes (cambian la altura de los textos) */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
