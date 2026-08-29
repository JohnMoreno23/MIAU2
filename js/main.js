(() => {
  "use strict";

  document.documentElement.classList.remove("no-js");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const initNav = () => {
    const nav = $("#nav");
    const toggle = $("#navToggle");
    const menu = $("#navMenu");

    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const lockBody = (lock) => {
      document.body.style.overflow = lock ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      lockBody(open);
    });

    $$(".nav__link", menu).forEach((link) =>
      link.addEventListener("click", () => {
        menu.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        lockBody(false);
      })
    );
  };

  const initReveal = () => {
    const targets = $$(".reveal");
    if (reducedMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  };

  const initMarquee = () => {
    const track = $("#marqueeTrack");
    if (!track) return;
    Array.from(track.children).forEach((child) => {
      track.appendChild(child.cloneNode(true));
    });
  };

  const initCounters = () => {
    const counters = $$("[data-count]");
    if (reducedMotion) {
      counters.forEach((el) => {
        el.textContent = el.dataset.count;
      });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.count);
          const dur = 1400;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => io.observe(el));
  };

  const initCarousel = () => {
    const track = $("#breedTrack");
    const dots = $("#breedDots");
    const slides = $$(".breed-card", track);
    const prev = $("#prevBreed");
    const next = $("#nextBreed");
    if (!track || slides.length === 0) return;

    let index = 0;
    let timer = null;

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      $$(".carousel__dot", dots).forEach((dot, d) => {
        dot.classList.toggle("is-active", d === index);
        dot.setAttribute("aria-selected", String(d === index));
      });
    };

    const autoplay = () => {
      if (reducedMotion) return;
      timer = setInterval(() => go(index + 1), 5000);
    };

    const stop = () => {
      if (timer) clearInterval(timer);
    };

    const jump = (i) => {
      stop();
      go(i);
      autoplay();
    };

    slides.forEach((slide, d) => {
      const btn = document.createElement("button");
      btn.className = "carousel__dot" + (d === 0 ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", "Ir para slide " + (d + 1));
      btn.setAttribute("aria-selected", String(d === 0));
      btn.addEventListener("click", () => jump(d));
      dots.appendChild(btn);
    });

    prev.addEventListener("click", () => jump(index - 1));
    next.addEventListener("click", () => jump(index + 1));

    const carousel = $("#breedCarousel");
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", autoplay);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", autoplay);

    carousel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        jump(index - 1);
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        jump(index + 1);
      }
    });

    autoplay();
  };

  const initGallery = () => {
    const filters = $$(".galeria__filter");
    const items = $$(".galeria__item");

    const apply = (filter) => {
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.cats.includes(filter);
        item.classList.toggle("is-shown", show);
      });
    };
    apply("all");

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        filters.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        apply(btn.dataset.filter);
      });
    });
  };

  const initLightbox = () => {
    const lightbox = $("#lightbox");
    const img = $("#lightboxImg");
    const caption = $("#lightboxCaption");
    const prevBtn = $("#lbPrev");
    const nextBtn = $("#lbNext");
    if (!lightbox) return;

    let currentIndex = 0;
    let lastTrigger = null;
    const visible = () => $$(".galeria__item.is-shown .galeria__card");

    const show = (i) => {
      const list = visible();
      if (list.length === 0) return;
      currentIndex = (i + list.length) % list.length;
      const card = list[currentIndex];
      img.src = card.dataset.full;
      img.alt = card.getAttribute("aria-label").replace(/^Ampliar foto:/, "").trim();
      caption.textContent = card.dataset.caption;
    };

    const close = () => {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger) lastTrigger.focus();
    };

    const open = () => {
      lastTrigger = document.activeElement;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      const closeBtn = $(".lightbox__close");
      closeBtn.focus();
    };

    $$(".galeria__card").forEach((card) => {
      card.addEventListener("click", () => {
        const list = visible();
        currentIndex = list.indexOf(card);
        show(currentIndex);
        open();
      });
    });

    $$("[data-close]").forEach((btn) => btn.addEventListener("click", close));

    prevBtn.addEventListener("click", () => show(currentIndex - 1));
    nextBtn.addEventListener("click", () => show(currentIndex + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(currentIndex - 1);
      if (e.key === "ArrowRight") show(currentIndex + 1);
    });
  };

  const initYear = () => {
    const el = $("#year");
    if (el) el.textContent = new Date().getFullYear();
  };

  initNav();
  initReveal();
  initMarquee();
  initCounters();
  initCarousel();
  initGallery();
  initLightbox();
  initYear();
})();