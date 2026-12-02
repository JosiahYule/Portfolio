/* =============================================================
   Portfolio JS: footer year, the Specs switch, and the contact
   form.
   Everything on the page is readable without this file.
   ============================================================= */

document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Hero: the draft line's size tag =====
   The tag under the selection box gives the draft line's real
   width and height, measured from the page, so it changes as the
   window does. */
const draft = document.querySelector('.hero__draft');
const sizeTag = document.querySelector('.hero__frame .tag--size');

function measureDraft() {
  if (!draft || !sizeTag) return;
  const r = draft.getBoundingClientRect();
  sizeTag.textContent = `${Math.round(r.width)} \u00d7 ${Math.round(r.height)}`;
}

/* ===== Specs =====
   The switch draws the page's own measurements over it. Nothing is
   typed in by hand: every number is read from the live page with
   getComputedStyle and getBoundingClientRect, so the spec layer can
   only show what was actually built. */
const root = document.documentElement;
const toggles = [...document.querySelectorAll('.specs-toggle')];
const layer = document.querySelector('.spec-layer');

const px = (v) => `${Math.round(parseFloat(v))}px`;

function typeSpec(el) {
  const s = getComputedStyle(el);
  const family = s.fontFamily.split(',')[0].replace(/['"]/g, '');
  const width = s.fontStretch && s.fontStretch !== '100%' ? ` / width ${s.fontStretch}` : '';
  const lh = s.lineHeight === 'normal' ? '' : ` / line ${px(s.lineHeight)}`;
  return `${family} ${s.fontWeight}${width} / ${px(s.fontSize)}${lh}`;
}

function tag(text, extra = '') {
  const t = document.createElement('span');
  t.className = `tag ${extra}`.trim();
  t.textContent = text;
  return t;
}

function box(r, label, inside) {
  const b = document.createElement('div');
  b.className = 'spec-box';
  Object.assign(b.style, {
    left: `${r.left + scrollX}px`,
    top: `${r.top + scrollY}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  });
  b.appendChild(tag(label, inside ? 'tag--in' : ''));
  return b;
}

function drawSpecs() {
  if (!layer || !root.classList.contains('specs-on')) return;
  const out = document.createDocumentFragment();
  layer.style.height = `${document.documentElement.scrollHeight}px`;

  document.querySelectorAll('[data-spec]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (el.dataset.spec === 'size') {
      out.appendChild(box(r, `${Math.round(r.width)} \u00d7 ${Math.round(r.height)}`, true));
    } else {
      out.appendChild(box(r, typeSpec(el)));
    }
  });

  // The space between blocks, drawn in the left margin
  const edge = document.querySelector('main .wrap').getBoundingClientRect().left;
  const x = edge > 40 ? edge - 20 : 6;
  document.querySelectorAll('[data-spec-gap]').forEach((el) => {
    const prev = el.previousElementSibling;
    if (!prev) return;
    const a = prev.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const gap = b.top - a.bottom;
    if (gap < 12) return;
    const g = document.createElement('div');
    g.className = 'spec-gap';
    Object.assign(g.style, { left: `${x + scrollX}px`, top: `${a.bottom + scrollY}px`, height: `${gap}px` });
    g.appendChild(tag(`${Math.round(gap)}`));
    out.appendChild(g);
  });

  layer.replaceChildren(out);
}

function setSpecs(on) {
  root.classList.toggle('specs-on', on);
  toggles.forEach((t) => t.setAttribute('aria-pressed', String(on)));
  if (on) drawSpecs();
  else if (layer) layer.replaceChildren();
}

toggles.forEach((t) => t.addEventListener('click', () => {
  setSpecs(!root.classList.contains('specs-on'));
}));

// Keep the tag and the spec layer true when anything moves: a resize,
// a late font, or a lazy image arriving.
let queued = false;
function refresh() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    measureDraft();
    drawSpecs();
  });
}
measureDraft();
if (document.fonts) document.fonts.ready.then(refresh);
if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
else window.addEventListener('resize', refresh);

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
