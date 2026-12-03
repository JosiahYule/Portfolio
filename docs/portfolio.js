/* =============================================================
   Portfolio JS: footer year, the hero's resize handle, the page's
   live measurements, and the contact form.
   Everything on the page is readable without this file.
   ============================================================= */

document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Hero =====
   The first line of the headline sits in a selection box, like a
   text layer in a design tool. On load it is stretched out from
   narrow to full width (a CSS animation on font-stretch, in
   portfolio.css), and the handle on the right edge can be dragged
   to do the same by hand.

   Archivo is a variable font: its width is a dial from 62% to 125%,
   not a set of separate files, so any value in between is real
   type. The two tags read the line's actual width and size from
   the page, so they can only show what is on screen. */
const draft = document.querySelector('.hero__draft');
const styleTag = document.querySelector('.hero__frame .tag--style');
const sizeTag = document.querySelector('.hero__frame .tag--size');
const grip = document.querySelector('.hero__grip');
const stage = document.querySelector('.hero__stage');

const MIN = 62;
const MAX = 125;

// Browsers report some widths by name ("expanded" is 125%), so map
// the names back to numbers.
const named = {
  'ultra-condensed': 50, 'extra-condensed': 62.5, condensed: 75, 'semi-condensed': 87.5,
  normal: 100, 'semi-expanded': 112.5, expanded: 125, 'extra-expanded': 150, 'ultra-expanded': 200,
};
const stretchOf = (el) => {
  const v = getComputedStyle(el).fontStretch;
  return v in named ? named[v] : parseFloat(v);
};

function measureHero() {
  if (!draft) return;
  const r = draft.getBoundingClientRect();
  const w = Math.round(stretchOf(draft));
  if (sizeTag) sizeTag.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
  if (styleTag) styleTag.textContent = `h1 / Archivo 800 / width ${w}%`;
  if (grip && stage) {
    // The handle sits on the middle of the box's right edge
    const frame = draft.querySelector('.hero__frame').getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    grip.style.left = `${frame.right - s.left}px`;
    grip.style.top = `${frame.top + frame.height / 2 - s.top}px`;
    grip.setAttribute('aria-valuenow', String(w));
    grip.setAttribute('aria-valuetext', `${w}%`);
  }
}

// While the intro runs, read the tags every frame so the numbers
// climb with the type.
function followIntro() {
  if (!draft) return;
  const running = () => draft.getAnimations().some((a) => a.playState === 'running');
  const tick = () => {
    measureHero();
    if (running()) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function setStretch(v) {
  const clamped = Math.min(MAX, Math.max(MIN, v));
  // Dragging ends the intro if it is still playing
  draft.getAnimations().forEach((a) => a.finish());
  draft.style.setProperty('--stretch', `${clamped}%`);
  measureHero();
}

if (draft && grip) {
  // Drag: move the right edge to where the pointer is. Width grows
  // almost in step with the stretch value, so scale by the ratio.
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    grip.classList.add('is-dragging');
  });
  grip.addEventListener('pointermove', (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return;
    const r = draft.getBoundingClientRect();
    const target = e.clientX - r.left;
    if (target <= 0) return setStretch(MIN);
    setStretch(stretchOf(draft) * (target / r.width));
  });
  const release = (e) => {
    if (grip.hasPointerCapture(e.pointerId)) grip.releasePointerCapture(e.pointerId);
    grip.classList.remove('is-dragging');
  };
  grip.addEventListener('pointerup', release);
  grip.addEventListener('pointercancel', release);

  // Keyboard: it is a slider, so it answers the slider keys
  grip.addEventListener('keydown', (e) => {
    const now = stretchOf(draft);
    const step = { ArrowRight: 3, ArrowUp: 3, ArrowLeft: -3, ArrowDown: -3, PageUp: 15, PageDown: -15 }[e.key];
    if (step) setStretch(now + step);
    else if (e.key === 'Home') setStretch(MIN);
    else if (e.key === 'End') setStretch(MAX);
    else return;
    e.preventDefault();
  });
}

/* ===== Measurements =====
   The redline marks that stay on the page: the space between
   projects, drawn in the left margin, and the size of a screenshot
   while you point at it. Every number is read from the live page. */
const layer = document.querySelector('.spec-layer');

function drawGaps() {
  if (!layer) return;
  const out = document.createDocumentFragment();
  const edge = document.querySelector('main .wrap').getBoundingClientRect().left;
  const x = edge > 40 ? edge - 20 : 6;
  document.querySelectorAll('.project + .project').forEach((el) => {
    const a = el.previousElementSibling.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const gap = b.top - a.bottom;
    if (gap < 24) return;
    const g = document.createElement('div');
    g.className = 'spec-gap';
    Object.assign(g.style, { left: `${x + scrollX}px`, top: `${a.bottom + scrollY}px`, height: `${gap}px` });
    const t = document.createElement('span');
    t.className = 'tag';
    t.textContent = Math.round(gap);
    g.appendChild(t);
    out.appendChild(g);
  });
  layer.replaceChildren(out);
}

function sizeShots() {
  document.querySelectorAll('.shot').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width) el.dataset.size = `${Math.round(r.width)} × ${Math.round(r.height)}`;
  });
}

// Keep everything true when anything moves: a resize, a late font,
// or a lazy image arriving.
let queued = false;
function refresh() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    measureHero();
    drawGaps();
    sizeShots();
  });
}
measureHero();
followIntro();
if (document.fonts) document.fonts.ready.then(refresh);
if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
else window.addEventListener('resize', refresh);
window.addEventListener('load', refresh);

/* ===== Contact form ===== */
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

const messages = {
  firstName: { valueMissing: 'Please add your first name.' },
  lastName:  { valueMissing: 'Please add your last name.' },
  email:     { valueMissing: 'Please add your email so I can reply.', typeMismatch: 'That email address looks incomplete.' },
  service:   { valueMissing: 'Please choose what you need.' },
  message:   { valueMissing: 'Please tell me a little about the project.', tooShort: 'A little more detail would help. Twenty characters or more.' },
};

function errorFor(field) {
  const v = field.validity;
  const m = messages[field.name] || messages[field.id] || {};
  if (v.valueMissing) return m.valueMissing || 'This field is required.';
  if (v.typeMismatch) return m.typeMismatch || 'Please check this field.';
  if (v.tooShort) return m.tooShort || 'Please add a little more.';
  return '';
}

function showError(field) {
  const wrap = field.closest('.field');
  const id = `${field.id}-error`;
  let el = document.getElementById(id);
  const text = errorFor(field);

  if (!text) {
    wrap.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    if (el) el.remove();
    const describedBy = (field.getAttribute('aria-describedby') || '').split(' ').filter((t) => t && t !== id);
    if (describedBy.length) field.setAttribute('aria-describedby', describedBy.join(' '));
    else field.removeAttribute('aria-describedby');
    return true;
  }

  wrap.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  if (!el) {
    el = document.createElement('p');
    el.className = 'field__error';
    el.id = id;
    wrap.appendChild(el);
    const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    describedBy.add(id);
    field.setAttribute('aria-describedby', [...describedBy].join(' '));
  }
  el.textContent = text;
  return false;
}

if (form) {
  const fields = [...form.querySelectorAll('input:not([name="_gotcha"]), select, textarea')];

  // Validate a field once the visitor leaves it, then live while they fix it.
  fields.forEach((field) => {
    field.addEventListener('blur', () => { if (field.value || field.closest('.is-invalid')) showError(field); });
    field.addEventListener('input', () => { if (field.closest('.is-invalid')) showError(field); });
    field.addEventListener('change', () => { if (field.closest('.is-invalid')) showError(field); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = '';

    const invalid = fields.filter((field) => !showError(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const label = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Form service returned ${res.status}`);

      const done = document.createElement('div');
      done.className = 'form-done';
      done.tabIndex = -1;
      done.innerHTML = `
        <h3 class="form-done__title">Message sent.</h3>
        <p>Thanks for reaching out. I&rsquo;ll get back to you within a couple of business days.</p>
      `;
      form.replaceWith(done);
      done.focus();
    } catch (_) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = label;
      formStatus.textContent = 'Your message didn’t send. Please try again, or message me on LinkedIn.';
    }
  });
}
