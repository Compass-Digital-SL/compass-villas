/* Midula Villas, a Compass Digital concept.
   Enquiries go to Compass Digital (Harsha, 2026-12-13: use Compass Digital's details on every landing page).
   Instagram stays empty until Compass Digital has a real profile link (see PROJECT-HANDOVER.md). */
const CONFIG = {
  whatsapp: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
  instagram: '',
};

(() => {
  'use strict';

  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- header turns solid once the hero is left ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- contact line from CONFIG ---------- */
  const contactText = document.querySelector('[data-contact-text]');
  const contacts = [CONFIG.whatsapp && `WhatsApp ${CONFIG.whatsapp}`, CONFIG.email, CONFIG.phone !== CONFIG.whatsapp && CONFIG.phone, CONFIG.address]
    .filter(Boolean);
  if (contactText && contacts.length) contactText.textContent = contacts.join(' · ');

  /* ---------- ask form: builds a message the visitor sends themselves ---------- */
  const form = document.getElementById('ask-form');
  if (form) {
    const status = document.getElementById('form-status');
    const handoff = document.getElementById('handoff');
    const out = document.getElementById('handoff-text');
    const wa = document.getElementById('send-wa');
    const mail = document.getElementById('send-mail');
    const dateFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

    const setError = (input, msg) => {
      const err = document.getElementById('e-' + input.name);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) {
        err.textContent = msg || '';
        err.hidden = !msg;
        if (msg) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = form.elements;
      const checks = [
        [f.arrive, !f.arrive.value && 'Pick the day you would arrive'],
        [f.nights, !(+f.nights.value >= 1 && +f.nights.value <= 60) && 'Enter between 1 and 60 nights'],
        [f.guests, !(+f.guests.value >= 1 && +f.guests.value <= 10) && 'Enter between 1 and 10 guests'],
        [f.name, !f.name.value.trim() && 'Add your name so the reply can greet you'],
      ];
      let first = null;
      for (const [input, msg] of checks) {
        setError(input, msg || '');
        if (msg && !first) first = input;
      }
      if (first) {
        status.textContent = 'A few details are missing.';
        handoff.hidden = true;
        first.focus();
        return;
      }

      const arrive = new Date(f.arrive.value + 'T12:00:00');
      const nights = +f.nights.value;
      const leave = new Date(arrive.getTime() + nights * 86400000);
      const lines = [
        'Hello Midula, I would like to ask about dates.',
        '',
        `House: ${f.house.value}`,
        `Arriving: ${dateFmt.format(arrive)}`,
        `Leaving: ${dateFmt.format(leave)} (${nights} night${nights === 1 ? '' : 's'})`,
        `Guests: ${+f.guests.value}`,
        `Name: ${f.name.value.trim()}`,
      ];
      const note = f.note.value.trim();
      if (note) lines.push(`Note: ${note}`);
      const text = lines.join('\n');

      out.textContent = text;
      const phone = CONFIG.whatsapp.replace(/[^\d]/g, '');
      wa.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
      mail.href = `mailto:${encodeURIComponent(CONFIG.email)}?subject=${encodeURIComponent('Dates at Midula')}&body=${encodeURIComponent(text)}`;
      handoff.hidden = false;
      status.textContent = CONFIG.whatsapp || CONFIG.email
        ? 'Your message is ready. Send it to Compass Digital on WhatsApp or by email.'
        : 'Your message is ready. This is a concept, so no recipient is filled in yet.';
    });
  }

  /* ---------- depth rigs: CSS 3D planes moved by a camera value ---------- */
  const PERSPECTIVE = 1000;

  function makeRig(world) {
    const planes = [...world.querySelectorAll('.plane')].map((el) => ({ el, z: +el.dataset.z || 0 }));
    const state = { cam: 0, x: 0, y: 0 };
    let last = '';
    function render() {
      const key = `${state.cam.toFixed(1)}|${state.x.toFixed(1)}|${state.y.toFixed(1)}`;
      if (key === last) return;
      last = key;
      for (const p of planes) {
        const z = p.z + state.cam;
        let o = 1;
        if (z > PERSPECTIVE * 0.5) o = 1 - clamp((z - PERSPECTIVE * 0.5) / (PERSPECTIVE * 0.38), 0, 1);
        if (z < -1900) o = Math.min(o, clamp((z + 2700) / 800, 0, 1));
        if (o <= 0.002) {
          if (p.el.style.visibility !== 'hidden') p.el.style.visibility = 'hidden';
          continue;
        }
        p.el.style.visibility = 'visible';
        p.el.style.opacity = o.toFixed(3);
        p.el.style.transform = `translate3d(${(-state.x).toFixed(1)}px, ${(-state.y).toFixed(1)}px, ${z.toFixed(1)}px)`;
      }
    }
    return { state, render };
  }

  const supportsDepth =
    (CSS.supports('mask-composite', 'exclude') || CSS.supports('-webkit-mask-composite', 'xor')) &&
    CSS.supports('transform-style', 'preserve-3d');
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 && innerWidth < 768;

  const heroWorld = document.querySelector('.hero-world');
  const hero = heroWorld ? makeRig(heroWorld) : null;
  if (hero) hero.render();

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* pointer: a small sideways step of the camera, desktop only */
  const pointer = { x: 0, y: 0 };
  const finePointer = matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const walkSection = document.querySelector('.walk');
  const walkWorld = document.querySelector('.walk-world');
  const walk = walkWorld ? makeRig(walkWorld) : null;
  const rooms = [...document.querySelectorAll('.room')];
  const planRooms = [...document.querySelectorAll('.plan-room[data-plan]')];
  const planName = document.querySelector('.plan-name');
  const planWhere = document.querySelector('.plan-where');

  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) en.isIntersecting ? visible.add(en.target) : visible.delete(en.target);
  });
  const heroEl = document.querySelector('.hero');
  if (heroEl) io.observe(heroEl);
  if (walkSection) io.observe(walkSection);

  let current = -1;
  function setRoom(i) {
    if (i === current) return;
    current = i;
    rooms.forEach((r, k) => r.classList.toggle('is-current', k === i));
    planRooms.forEach((r) => r.classList.toggle('is-here', +r.dataset.plan === i));
    if (planName && rooms[i]) {
      planName.textContent = rooms[i].dataset.name;
      planWhere.textContent = (i === 0 || i === 3) ? 'You are at' : 'You are in';
    }
  }

  const mm = gsap.matchMedia();
  mm.add(
    {
      full: '(prefers-reduced-motion: no-preference) and (min-width: 768px)',
      lite: '(prefers-reduced-motion: no-preference) and (max-width: 767px)',
    },
    (ctx) => {
      if (!supportsDepth) return;
      const { full } = ctx.conditions;

      /* hero: enters once, a step towards the doorway */
      gsap.fromTo(hero.state, { cam: -320 }, { cam: 0, duration: 1.2, ease: 'power3.out', onUpdate: hero.render });
      gsap.from('.hero-copy > *', { y: 18, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'all' });

      if (lowPower || !walk) return;

      /* walk: pinned, scroll moves the camera through four doorways */
      walkSection.classList.add('is-3d');
      setRoom(0);
      const DOOR = 1400;
      walk.state.cam = -260;
      const tl = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: {
          trigger: '.walk-pin',
          start: 'top top',
          end: () => '+=' + innerHeight * (full ? 5.5 : 4),
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(walk.state, { cam: 0, duration: 0.5 })
        .to({}, { duration: 0.35 });
      for (let i = 1; i < 4; i++) {
        tl.to(walk.state, { cam: DOOR * i, duration: 1 })
          .to({}, { duration: 0.35 });
      }
      tl.to(walk.state, { cam: DOOR * 3 + 160, duration: 0.4 });
      walk.render();

      const tick = () => {
        const tx = finePointer && full ? pointer.x * 34 : 0;
        const ty = finePointer && full ? pointer.y * 18 : 0;
        for (const rig of [hero, walk]) {
          rig.state.x += (tx - rig.state.x) * 0.08;
          rig.state.y += (ty - rig.state.y) * 0.08;
        }
        if (visible.has(heroEl)) hero.render();
        if (visible.has(walkSection)) {
          setRoom(clamp(Math.floor((walk.state.cam + 700) / DOOR), 0, rooms.length - 1));
          walk.render();
        }
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        walkSection.classList.remove('is-3d');
        rooms.forEach((r) => r.classList.remove('is-current'));
        current = -1;
        for (const p of walkWorld.querySelectorAll('.plane')) p.removeAttribute('style');
      };
    }
  );
})();
