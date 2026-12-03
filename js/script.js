/* Venix Technologies: all interactions, no dependencies. */
(() => {
  'use strict';

  /* ---------- Configuration: edit these ---------- */
  const CONFIG = {
    // URL that accepts a JSON POST. Leave empty until a real backend exists.
    formEndpoint: '',
    requestTimeoutMs: 15000,
    // Add full https:// profile URLs to turn the placeholder icons into links.
    social: { linkedin: '', github: '', instagram: '', facebook: '' },
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 64em)');

  document.documentElement.classList.add('js');

  /* ---------- Toast ---------- */
  let toastTimer;
  const toast = (message) => {
    const el = $('#toast');
    el.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.textContent = ''; }, 4000);
  };

  /* ---------- Mobile navigation ---------- */
  function initMenu() {
    const burger = $('.burger');
    const nav = $('#nav');
    const header = $('#header');
    const outside = [$('main'), $('footer')];

    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      header.classList.toggle('menu-open', open);
      document.body.classList.toggle('is-locked', open);
      outside.forEach((el) => { el.inert = open; }); // keeps keyboard focus in the menu
      updateHeader();
    };
    const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

    burger.addEventListener('click', () => setOpen(!isOpen()));
    // Close on any link in the header (menu items, CTA, logo).
    header.addEventListener('click', (event) => {
      if (isOpen() && event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { setOpen(false); burger.focus(); }
    });
    desktop.addEventListener('change', () => { if (isOpen()) setOpen(false); });
  }

  /* ---------- Header state, active link, back to top ---------- */
  const updateHeader = () => {
    const header = $('#header');
    header.classList.toggle('is-solid', window.scrollY > 20 || header.classList.contains('menu-open'));
  };

  function initScrollState() {
    const links = $$('.nav__link');
    const sections = links.map((link) => $(link.getAttribute('href')));
    const toTop = $('.to-top');
    let queued = false;

    const update = () => {
      queued = false;
      updateHeader();
      toTop.hidden = window.scrollY < window.innerHeight;

      // The active link is the last navigation target above 35% of the viewport.
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= line) active = i;
      });
      if (atEnd) active = sections.length - 1;
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const schedule = () => {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      $('main').focus({ preventScroll: true });
    });
    update();
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;

    // Pause looping animations while their section is out of view.
    const pauser = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting));
    });
    $$('.hero, .why, #benefits, .cta').forEach((el) => pauser.observe(el));

    if (reducedMotion.matches) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        // Also reveal anything already scrolled past (e.g. after jumping to a section).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    $$('.reveal').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('is-pending');
        observer.observe(el);
      }
    });
  }

  /* ---------- Detail dialog for services and projects ---------- */
  function initDialog() {
    const dialog = $('#modal');
    const content = $('.modal__content', dialog);
    const cta = $('.modal__cta', dialog);
    if (typeof dialog.showModal !== 'function') return; // links still lead to the form
    let service = '';

    const open = (nodes, serviceKey, ctaLabel) => {
      content.replaceChildren(...nodes);
      service = serviceKey;
      cta.textContent = ctaLabel;
      document.body.classList.add('is-locked');
      dialog.showModal();
    };
    const make = (tag, text) => {
      const el = document.createElement(tag);
      el.textContent = text;
      return el;
    };
    const title = (text) => Object.assign(make('h2', text), { id: 'modal-title' });

    const openService = (card) => open([
      title($('.service__title', card).textContent),
      $('p', card).cloneNode(true),
      $('.service__list', card).cloneNode(true),
    ], card.dataset.service, 'Ask about this service');

    const openProject = (card) => {
      const image = $('img', card).cloneNode();
      image.loading = 'eager';
      const category = { websites: 'web', applications: 'mobile', software: 'software', 'ui-ux': 'design' };
      open([
        title($('h3', card).textContent),
        image,
        make('p', `${$('.project__industry', card).textContent}. Illustrative demo project, not client work.`),
        make('p', $('.project__body > p:not(.project__industry)', card).textContent),
        make('p', `Technologies: ${$$('.chips li', card).map((li) => li.textContent).join(', ')}`),
      ], category[card.dataset.category], 'Discuss a similar project');
    };

    document.addEventListener('click', (event) => {
      const more = event.target.closest('.service__more');
      const view = event.target.closest('.project__view');
      const footer = event.target.closest('[data-open-service]');
      if (!more && !view && !footer) return;
      event.preventDefault();
      if (more) openService(more.closest('.service'));
      else if (view) openProject(view.closest('.project'));
      else openService($(`[data-service="${footer.dataset.openService}"]`));
    });

    $('.modal__close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      // A click on the backdrop targets the dialog itself and lands outside its box.
      const box = dialog.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right
        && event.clientY >= box.top && event.clientY <= box.bottom;
      if (event.target === dialog && !inside) dialog.close();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('is-locked'));
    cta.addEventListener('click', (event) => {
      event.preventDefault();
      dialog.close();
      document.body.classList.remove('is-locked');
      $('#service').value = service;
      $('#contact').scrollIntoView();
      $('#fullName').focus({ preventScroll: true });
    });
  }

  /* ---------- Portfolio filter ---------- */
  function initFilter() {
    const buttons = $$('.filter');
    const projects = $$('.project');
    buttons.forEach((button) => button.addEventListener('click', () => {
      const { filter } = button.dataset;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      let count = 0;
      projects.forEach((project) => {
        const show = filter === 'all' || project.dataset.category === filter;
        project.hidden = !show;
        if (show) count += 1;
      });
      $('#filter-status').textContent = `Showing ${count} ${count === 1 ? 'project' : 'projects'}`;
    }));
  }

  /* ---------- Testimonial carousel (manual; no auto-play) ---------- */
  function initCarousel() {
    const root = $('.carousel');
    const track = $('.carousel__track', root);
    const slides = $$('.slide', root);
    const dotsBox = $('.carousel__dots', root);
    let index = 0;

    const go = (next) => {
      index = (next + slides.length) % slides.length;
      track.style.transform = `translateX(${-100 * index}%)`;
      slides.forEach((slide, i) => { slide.inert = i !== index; });
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    };

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
      dot.addEventListener('click', () => go(i));
      dotsBox.append(dot);
      return dot;
    });
    $$('[data-dir]', root).forEach((button) => {
      button.addEventListener('click', () => go(index + Number(button.dataset.dir)));
    });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') go(index - 1);
      if (event.key === 'ArrowRight') go(index + 1);
    });

    // Swipe support
    let startX = null;
    const viewport = $('.carousel__viewport', root);
    viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    viewport.addEventListener('pointerup', (e) => {
      if (startX !== null && Math.abs(e.clientX - startX) > 40) go(index + (e.clientX < startX ? 1 : -1));
      startX = null;
    });
    viewport.addEventListener('pointercancel', () => { startX = null; });
    viewport.style.touchAction = 'pan-y';
    go(0);
  }

  /* ---------- FAQ accordion ---------- */
  function initAccordion() {
    const buttons = $$('.faq__q');
    const set = (button, open) => {
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).classList.toggle('is-closed', !open);
    };
    buttons.forEach((button, i) => {
      set(button, i === 0);
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        buttons.forEach((other) => set(other, other === button && open));
      });
    });
  }

  /* ---------- Contact form ---------- */
  function initForm() {
    const form = $('#contact-form');
    const status = $('#form-status');
    const submit = $('[type="submit"]', form);
    const copy = $('#copy-inquiry');
    const label = submit.textContent;
    const fields = $$('input, select, textarea', form).filter((el) => el.name !== 'website');
    let sending = false;

    const messages = {
      fullName: 'Enter your full name.',
      email: 'Enter your email address.',
      service: 'Choose a service.',
      details: 'Describe your project.',
    };
    const validate = (field) => {
      const value = field.value.trim();
      let error = '';
      if (field.required && !value) error = messages[field.name];
      else if (field.name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        error = 'Enter an email address like name@example.com.';
      } else if (field.name === 'phone' && value
        && (!/^\+?[\d\s().-]+$/.test(value) || value.replace(/\D/g, '').length < 7)) {
        error = 'Enter at least 7 digits, or leave this empty.';
      } else if (field.name === 'details' && value.length < 20) {
        error = 'Add a little more detail (at least 20 characters).';
      }
      field.setAttribute('aria-invalid', String(Boolean(error)));
      document.getElementById(`${field.name}-error`).textContent = error;
      return !error;
    };

    const report = (type, message) => {
      status.className = `form__status is-${type}`;
      status.textContent = message;
      status.focus();
    };
    const payload = () => Object.fromEntries(fields.map((f) => [f.name, f.value.trim()]));

    fields.forEach((field) => {
      field.addEventListener('blur', () => { if (field.value) validate(field); });
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validate(field);
        status.textContent = '';
        status.className = 'form__status';
        copy.hidden = true;
      });
    });

    copy.addEventListener('click', async () => {
      const text = fields.filter((f) => f.value.trim())
        .map((f) => `${f.labels[0].firstChild.textContent.trim()}: ${f.value.trim()}`).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        toast('Inquiry copied. Paste it into an email.');
      } catch {
        toast('Copying is blocked in this browser. Select and copy your text instead.');
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending) return; // blocks double submission

      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) {
        status.className = 'form__status is-error';
        status.textContent = `Please fix ${invalid.length} ${invalid.length === 1 ? 'field' : 'fields'} above.`;
        invalid[0].focus();
        return;
      }
      if (form.elements.website.value) return; // honeypot filled: likely a bot

      if (!CONFIG.formEndpoint) {
        report('warning', 'Your message has not been sent. This form is not connected to a server yet. Your text is still here, so you can copy it.');
        copy.hidden = false;
        return;
      }

      sending = true;
      submit.disabled = true;
      submit.textContent = 'Sending…';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
      try {
        const response = await fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload()),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        report('success', 'Thank you. Your project inquiry was sent.');
      } catch {
        report('error', 'We could not confirm that your inquiry was sent. Your text is still here. Try again, or contact us by email.');
        copy.hidden = false;
      } finally {
        clearTimeout(timer);
        sending = false;
        submit.disabled = false;
        submit.textContent = label;
      }
    });
  }

  /* ---------- Social links and footer year ---------- */
  function initMisc() {
    $('#year').textContent = new Date().getFullYear();
    $$('[data-social]').forEach((button) => {
      const url = CONFIG.social[button.dataset.social];
      const name = button.getAttribute('aria-label').replace(/ \(.*\)$/, '');
      if (!url) {
        button.addEventListener('click', () => toast(`The ${name} link has not been added yet.`));
        return;
      }
      const link = Object.assign(document.createElement('a'), {
        href: url, target: '_blank', rel: 'noopener noreferrer', className: button.className,
      });
      link.setAttribute('aria-label', name);
      link.append(...button.childNodes);
      button.replaceWith(link);
    });
  }

  // The script loads in <head>; wait for the document before wiring it up.
  document.addEventListener('DOMContentLoaded', () => {
    [initMenu, initScrollState, initReveal, initDialog, initFilter,
      initCarousel, initAccordion, initForm, initMisc].forEach((init) => init());
  });
})();
