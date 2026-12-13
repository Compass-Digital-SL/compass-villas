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
        'Hello, this is a booking request for Midula Villas.',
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
      mail.href = `mailto:${encodeURIComponent(CONFIG.email)}?subject=${encodeURIComponent('Booking request: Midula Villas')}&body=${encodeURIComponent(text)}`;
      handoff.hidden = false;
      status.textContent = CONFIG.whatsapp || CONFIG.email
        ? 'Your booking request is ready. Send it to Compass Digital on WhatsApp or by email.'
        : 'Your booking request is ready. This is a concept, so no recipient is filled in yet.';
    });
  }


  /* ---------- album: a strip of photos (a 3D ring on wide screens) and a lightbox ---------- */
  const album = (() => {
    const section = document.querySelector('.album');
    if (!section) return null;
    const stage = section.querySelector('.album-stage');
    const ring = section.querySelector('.album-ring');
    const cards = [...ring.querySelectorAll('.album-card')];
    const opens = cards.map((c) => c.querySelector('.album-open'));
    const num = section.querySelector('.album-num');
    const name = section.querySelector('.album-name');
    const box = document.getElementById('lightbox');
    const N = cards.length;
    const wrap = (i) => ((i % N) + N) % N;
    const api = { section, stage, ring, cards, N, front: 0, ringOn: false, go: null, dragged: false };

    api.show = (i) => {
      api.front = wrap(i);
      num.textContent = `${api.front + 1} / ${N}`;
      name.textContent = opens[api.front].dataset.cap;
      cards.forEach((c, k) => c.classList.toggle('is-front', k === api.front));
    };

    /* strip: arrows scroll the row, the counter follows the scroll */
    const stripTo = (i) => {
      const k = clamp(i, 0, N - 1);
      stage.scrollTo({ left: cards[k].offsetLeft - cards[0].offsetLeft, behavior: reduceQuery.matches ? 'auto' : 'smooth' });
    };
    stage.addEventListener('scroll', () => {
      if (api.ringOn) return;
      const x = stage.scrollLeft;
      let best = 0;
      cards.forEach((c, k) => {
        if (Math.abs(c.offsetLeft - cards[0].offsetLeft - x) < Math.abs(cards[best].offsetLeft - cards[0].offsetLeft - x)) best = k;
      });
      if (best !== api.front) api.show(best);
    }, { passive: true });

    const step = (d) => (api.ringOn && api.go ? api.go(api.front + d) : stripTo(api.front + d));
    section.querySelectorAll('.album-step').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));

    /* lightbox */
    let boxAt = 0;
    const boxImg = box && box.querySelector('.lightbox-img');
    const boxCap = box && box.querySelector('.lightbox-cap');
    const openBox = (i) => {
      boxAt = wrap(i);
      const b = opens[boxAt];
      if (!box || typeof box.showModal !== 'function') { location.href = b.dataset.full; return; }
      boxImg.src = b.dataset.full;
      boxImg.alt = b.querySelector('img').alt;
      boxCap.textContent = `${boxAt + 1} / ${N}. ${b.dataset.cap}. Stock photo of another villa, not Midula.`;
      if (!box.open) box.showModal();
    };
    if (box) {
      box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
      box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
      box.querySelectorAll('.lightbox-step').forEach((b) => b.addEventListener('click', () => openBox(boxAt + +b.dataset.step)));
      box.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') openBox(boxAt + 1);
        if (e.key === 'ArrowLeft') openBox(boxAt - 1);
      });
      box.addEventListener('close', () => {
        if (api.ringOn && api.go) api.go(boxAt); else stripTo(boxAt);
        opens[boxAt].focus({ preventScroll: true });
      });
    }

    opens.forEach((b, k) => {
      b.addEventListener('click', (e) => {
        if (api.dragged) { e.preventDefault(); return; }
        if (api.ringOn && k !== api.front) { api.go(k); return; }
        openBox(k);
      });
      b.addEventListener('focus', () => { if (api.ringOn && k !== api.front) api.go(k); });
    });

    api.show(0);
    return api;
  })();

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

  /* album ring: six photos on a turning cylinder, scroll and drag turn it (wide screens only) */
  if (album && CSS.supports('transform-style', 'preserve-3d')) {
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      const { section, stage, ring, cards, N } = album;
      const STEP = 360 / N;
      const st = { scroll: 0, drag: 0, angle: 0 };
      let radius = 0;
      section.classList.add('is-ring');
      album.ringOn = true;
      stage.scrollLeft = 0;

      const measure = () => {
        const w = cards[0].offsetWidth;
        radius = (w / 2) / Math.tan(Math.PI / N) * 1.12;
        ring.style.setProperty('--r', radius.toFixed(1) + 'px');
      };
      measure();

      const turnTo = (target) => {
        /* shortest way round to the angle that puts card i in front */
        const now = st.scroll + st.drag;
        let d = (target - now) % 360;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        gsap.to(st, { drag: st.drag + d, duration: 0.7, ease: 'power3.out', overwrite: true });
      };
      album.go = (i) => turnTo(-((((i % N) + N) % N)) * STEP);

      ScrollTrigger.create({
        trigger: section.querySelector('.album-pin'),
        start: 'top top',
        end: () => '+=' + innerHeight * 2.2,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: measure,
        snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.15, ease: 'power2.out' },
        onUpdate: (self) => { st.scroll = -self.progress * STEP * (N - 1); },
      });

      /* drag to turn */
      let downX = 0, downDrag = 0, dragging = false;
      const onDown = (e) => {
        if (e.button !== 0) return;
        dragging = true; album.dragged = false;
        downX = e.clientX; downDrag = st.drag;
        gsap.killTweensOf(st);
      };
      const onMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - downX;
        if (Math.abs(dx) > 6) { album.dragged = true; stage.classList.add('is-dragging'); }
        if (album.dragged) st.drag = downDrag + dx * 0.2;
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove('is-dragging');
        const total = st.scroll + st.drag;
        gsap.to(st, { drag: Math.round(total / STEP) * STEP - st.scroll, duration: 0.5, ease: 'power3.out' });
        setTimeout(() => { album.dragged = false; }, 0);
      };
      stage.addEventListener('pointerdown', onDown);
      addEventListener('pointermove', onMove, { passive: true });
      addEventListener('pointerup', onUp);
      addEventListener('pointercancel', onUp);

      let onScreen = false;
      const seen = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; });
      seen.observe(section);

      const tick = () => {
        if (!onScreen) return;
        st.angle += (st.scroll + st.drag - st.angle) * 0.14;
        ring.style.transform = `translateZ(${(-radius).toFixed(1)}px) rotateY(${st.angle.toFixed(2)}deg)`;
        const f = (((Math.round(-st.angle / STEP)) % N) + N) % N;
        if (f !== album.front) album.show(f);
        cards.forEach((c, k) => {
          const cos = Math.cos(((st.angle + k * STEP) * Math.PI) / 180);
          c.style.opacity = (0.3 + 0.7 * Math.max(0, cos)).toFixed(3);
        });
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        seen.disconnect();
        stage.removeEventListener('pointerdown', onDown);
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerup', onUp);
        removeEventListener('pointercancel', onUp);
        section.classList.remove('is-ring');
        album.ringOn = false; album.go = null;
        ring.removeAttribute('style');
        cards.forEach((c) => c.style.removeProperty('opacity'));
        album.show(0);
      };
    });
  }
})();
