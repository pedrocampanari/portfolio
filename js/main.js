/* Pedro Campanari — interações do site */

/* Preencha seus contatos aqui: o formulário e os botões usam estes dados.
   whatsapp: só números com DDI e DDD, ex.: "5567999999999". */
const CONTACT = {
  whatsapp: "",
  email: "",
};

(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Header, progresso e voltar ao topo ---------- */
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".progress");
  const toTop = document.querySelector(".to-top");
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle("scrolled", y > 20);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop?.classList.toggle("show", y > 700);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  toggle?.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  document.querySelectorAll(".mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth >= 960) setMenu(false); });

  /* ---------- Revelar ao rolar (com escalonamento) ---------- */
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const step = parseFloat(group.dataset.stagger) || 0.08;
    [...group.children].forEach((child, i) => {
      if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
      child.style.setProperty("--d", `${i * step}s`);
    });
  });

  const revealables = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealables.forEach((el) => io.observe(el));
  }

  /* ---------- Contadores ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const prefix = el.dataset.prefix || "";
    if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  } else counters.forEach(runCounter);

  /* ---------- Texto rotativo (máquina de escrever) ---------- */
  const typed = document.querySelector("[data-typed]");
  if (typed) {
    const words = typed.dataset.typed.split("|");
    if (reduceMotion) {
      typed.textContent = words[0];
    } else {
      let w = 0, c = 0, deleting = false;
      const loop = () => {
        const word = words[w];
        c += deleting ? -1 : 1;
        typed.textContent = word.slice(0, c);
        let delay = deleting ? 38 : 75;
        if (!deleting && c === word.length) { delay = 1800; deleting = true; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
        setTimeout(loop, delay);
      };
      loop();
    }
  }

  /* ---------- Brilho que segue o cursor nos cards ---------- */
  if (finePointer) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    /* Inclinação 3D da foto do topo */
    const photo = document.querySelector(".hero-photo");
    const visual = document.querySelector(".hero-visual");
    if (photo && visual && !reduceMotion) {
      visual.addEventListener("pointermove", (e) => {
        const r = visual.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        photo.style.setProperty("--ry", `${x * 10}deg`);
        photo.style.setProperty("--rx", `${y * -10}deg`);
      });
      visual.addEventListener("pointerleave", () => {
        photo.style.setProperty("--ry", "0deg");
        photo.style.setProperty("--rx", "0deg");
      });
    }
  }

  /* ---------- Filtro de projetos ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".project-item");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
      items.forEach((item) => {
        const show = f === "all" || item.dataset.category.split(" ").includes(f);
        item.classList.toggle("is-hidden", !show);
        if (show && !reduceMotion) {
          item.animate([{ opacity: 0, transform: "translateY(16px) scale(.98)" }, { opacity: 1, transform: "none" }],
            { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
        }
      });
    });
  });

  /* ---------- Links de contato ---------- */
  const waLink = (text) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
  document.querySelectorAll("[data-whatsapp]").forEach((a) => {
    if (CONTACT.whatsapp) a.href = waLink(a.dataset.whatsapp || "Olá, Pedro! Vim pelo seu site e quero conversar sobre um projeto.");
    else a.closest("[data-contact-optional]")?.remove();
  });
  document.querySelectorAll("[data-email]").forEach((a) => {
    if (CONTACT.email) { a.href = `mailto:${CONTACT.email}`; a.querySelector("[data-email-text]")?.replaceChildren(CONTACT.email); }
    else a.closest("[data-contact-optional]")?.remove();
  });

  /* Pré-seleciona o serviço vindo de ?servico= */
  const params = new URLSearchParams(location.search);
  const pre = params.get("servico");
  if (pre) {
    const input = document.querySelector(`.chips input[value="${CSS.escape(pre)}"]`);
    if (input) input.checked = true;
  }

  /* ---------- Formulário: monta a mensagem e abre WhatsApp ou e-mail ---------- */
  const form = document.querySelector("#contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const services = data.getAll("servico").join(", ") || "Não informado";
    const msg =
      `Olá, Pedro! Vim pelo seu site.\n\n` +
      `Nome: ${data.get("nome")}\n` +
      (data.get("empresa") ? `Empresa: ${data.get("empresa")}\n` : "") +
      `Contato: ${data.get("contato")}\n` +
      `Interesse: ${services}\n` +
      `Prazo: ${data.get("prazo")}\n\n` +
      `${data.get("mensagem")}`;
    const status = form.querySelector(".form-status");
    const via = e.submitter?.value || "whatsapp";

    if (via === "whatsapp" && CONTACT.whatsapp) {
      window.open(waLink(msg), "_blank", "noopener");
    } else if (CONTACT.email) {
      location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Projeto via site — " + data.get("nome"))}&body=${encodeURIComponent(msg)}`;
    } else if (CONTACT.whatsapp) {
      window.open(waLink(msg), "_blank", "noopener");
    } else {
      navigator.clipboard?.writeText(msg);
      if (status) status.textContent = "Mensagem copiada! Cole no Instagram ou LinkedIn do Pedro (links ao lado).";
      return;
    }
    if (status) status.textContent = "Tudo certo! Sua mensagem foi preparada. Respondo o quanto antes.";
  });

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
