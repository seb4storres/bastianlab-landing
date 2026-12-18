/* ============================================================
   MOVIMIENTO (GSAP + ScrollTrigger + SplitText + Lenis)
   - Solo corre si el visitante no pidió reducir movimiento.
   - Si las librerías no cargan, la página se ve completa sin efectos.
   - Efecto principal: "De la idea a tu web publicada" se fija y avanza con el scroll.
   ============================================================ */
(() => {
  const root = document.documentElement;
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { gsap, ScrollTrigger, SplitText } = window;
  const showHero = () => root.classList.add("hero-ready");
  if (quiet || !gsap || !ScrollTrigger || !SplitText) return showHero();

  gsap.registerPlugin(ScrollTrigger, SplitText);
  window.__motion = true;

  const ease = "expo.out";
  const fine = matchMedia("(pointer: fine)").matches;
  const once = (trigger, start = "top 85%") => ({ trigger, start, once: true });

  /* ---------- Scroll suave (solo mouse o trackpad; en celular, el nativo) ---------- */
  if (fine && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -80 }, prevent: (n) => n.closest?.("dialog") });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    const modal = document.getElementById("lead-modal");
    if (modal) new MutationObserver(() => (modal.open ? lenis.stop() : lenis.start())).observe(modal, { attributes: true, attributeFilter: ["open"] });
  }

  /* ---------- Inicio: el título se arma por líneas ---------- */
  const hero = document.querySelector(".hero");
  const intro = gsap.timeline({ defaults: { ease } });
  SplitText.create(hero.querySelector("h1"), {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit(self) {
      return intro.from(self.lines, { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.05);
    },
  });
  intro.from(hero.querySelectorAll(".lead, .hero__ctas, .hero__meta"), { opacity: 0, y: 24, duration: 1.1, stagger: 0.1 }, 0.45);
  showHero();

  /* ---------- Trabajos: la ventana se abre y la captura se desliza dentro ---------- */
  gsap.from(".works__head > *", { opacity: 0, y: 20, duration: 1, stagger: 0.08, ease, scrollTrigger: once(".works") });
  gsap.utils.toArray(".work").forEach((work) => {
    const frame = work.querySelector(".frame");
    gsap.fromTo(frame,
      { clipPath: "inset(8% 6% 8% 6% round 18px)" },
      { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none", scrollTrigger: { trigger: work, start: "top 98%", end: "top 45%", scrub: 0.6 } }
    );
    gsap.fromTo(work.querySelector(".frame__img img"),
      { scale: 1.12, yPercent: -4 },
      { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: work, start: "top bottom", end: "bottom 40%", scrub: true } }
    );
    gsap.from(work.querySelector("figcaption"), { opacity: 0, y: 16, duration: 1, ease, scrollTrigger: once(work, "top 60%") });
  });

  /* ---------- Títulos de sección: las líneas suben desde una máscara ---------- */
  document.querySelectorAll(".sec-head").forEach((head) => {
    SplitText.create(head.querySelector("h2"), {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.1, ease, scrollTrigger: once(head) });
      },
    });
    gsap.from(head.querySelectorAll("h2 ~ p"), { opacity: 0, y: 16, duration: 1, delay: 0.15, ease, scrollTrigger: once(head) });
  });

  /* ---------- Servicios: el texto entra y el celular sube más lento que la página ---------- */
  gsap.utils.toArray(".offer").forEach((offer) => {
    gsap.from(offer.querySelector(".offer__copy").children, { opacity: 0, y: 26, duration: 1, stagger: 0.07, ease, scrollTrigger: once(offer, "top 75%") });
    const art = offer.querySelector(".offer__art");
    gsap.fromTo(art,
      { clipPath: "inset(10% 8% 10% 8% round 28px)" },
      { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: art, start: "top 95%", end: "top 50%", scrub: 0.6 } }
    );
    gsap.fromTo(art.firstElementChild, { yPercent: 12 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: art, start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.from(".extras", { opacity: 0, y: 16, duration: 1, ease, scrollTrigger: once(".extras", "top 92%") });

  /* ---------- Cómo trabajamos ---------- */
  ScrollTrigger.batch(".how__item", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.from(els, { opacity: 0, y: 40, duration: 1, stagger: 0.1, ease }),
  });
  const review = document.querySelector(".how__art--review");
  if (review) {
    gsap.timeline({ scrollTrigger: once(review, "top 70%") })
      .from(review.querySelector(".note--a"), { opacity: 0, y: 14, scale: 0.96, duration: 0.6, ease: "back.out(1.6)" }, 0.3)
      .from(review.querySelector(".note--b"), { opacity: 0, y: 14, scale: 0.96, duration: 0.6, ease: "back.out(1.6)" }, 1.1)
      .from(review.querySelector(".stamp"), { opacity: 0, scale: 1.6, duration: 0.45, ease: "power3.in" }, 1.8);
  }
  gsap.from(".owned li", { opacity: 0, x: -14, duration: 0.7, stagger: 0.08, ease, scrollTrigger: once(".owned", "top 85%") });

  /* ---------- PROCESO (efecto principal): la sección se fija y avanza con el scroll ---------- */
  const proceso = document.getElementById("proceso");
  const steps = gsap.utils.toArray("#proceso .step");
  const bar = proceso.querySelector(".steps__bar span");
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1021px) and (min-height: 700px)", () => {
    proceso.classList.add("is-pinned");
    const gap = 0.92;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: proceso, start: "top top", end: "+=" + steps.length * 50 + "%", pin: true, scrub: 0.8, anticipatePin: 1 },
    });
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: steps.length * gap }, 0);
    steps.forEach((step, i) => {
      tl.fromTo(step, { opacity: 0.25, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, i * gap)
        .fromTo(step.querySelector(".step__n"), { backgroundColor: "rgba(34,211,238,0.1)", color: "#22D3EE" }, { backgroundColor: "#22D3EE", color: "#0A1222", duration: 0.3 }, i * gap + 0.3);
    });
    return () => proceso.classList.remove("is-pinned");
  });
  mm.add("(max-width: 1020px), (max-height: 699px)", () => {
    gsap.from(steps, { opacity: 0, y: 40, duration: 1, stagger: 0.1, ease, scrollTrigger: once(proceso.querySelector(".steps")) });
  });

  /* ---------- Contacto y preguntas ---------- */
  gsap.from(".contact__copy > *", { opacity: 0, y: 24, duration: 1, stagger: 0.07, ease, scrollTrigger: once(".contact", "top 70%") });
  gsap.from(".contact .form", { opacity: 0, y: 50, duration: 1.2, ease, scrollTrigger: once(".contact", "top 70%") });
  gsap.from(".faq details", { opacity: 0, y: 18, duration: 0.8, stagger: 0.05, ease, scrollTrigger: once(".faq") });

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

  /* Recalcular cuando cargan las fuentes y las imágenes */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();
