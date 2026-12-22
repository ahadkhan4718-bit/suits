// Mark JS as available so scroll-reveal styles only apply when they can be undone
document.documentElement.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Mobile menu ---------- */
const burger = $('#burger');
const menu = $('#menu');
burger.addEventListener('click', () => {
  menu.classList.toggle('open');
  burger.classList.toggle('active');
});
$$('a', menu).forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  burger.classList.remove('active');
}));

/* ---------- Header shrink, back-to-top ---------- */
const header = $('#header');
const toTop = $('#toTop');
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  toTop.classList.toggle('show', y > 700);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- Active nav link ---------- */
const navLinks = $$('.menu a:not(.btn)');
const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => navObserver.observe(s));

/* ---------- Scroll reveal with stagger ---------- */
const revealEls = $$('.reveal, .reveal-left, .reveal-right');
// stagger siblings inside grids
$$('.cards, .steps, .why-grid').forEach(grid => {
  $$('.reveal', grid).forEach((el, i) => el.style.setProperty('--d', `${(i % 4) * 0.12}s`));
});
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObserver.observe(el));

/* ---------- Animated counters ---------- */
const counters = $$('[data-count]');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.count;
    const duration = 1800;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    reduceMotion ? (el.textContent = target) : requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(c => countObserver.observe(c));

/* ---------- Hero slideshow ---------- */
const slides = $$('.slides img');
const slideDots = $$('.slide-dots i');
let slideIndex = 0;
if (!reduceMotion && slides.length > 1) {
  setInterval(() => {
    slides[slideIndex].classList.remove('active');
    slideDots[slideIndex].classList.remove('active');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('active');
    slideDots[slideIndex].classList.add('active');
  }, 5000);
}

/* ---------- Topbar announcement rotator ---------- */
const notes = $$('.topbar-rotator p');
let noteIndex = 0;
if (!reduceMotion) {
  setInterval(() => {
    const current = notes[noteIndex];
    current.classList.remove('active');
    current.classList.add('out');
    setTimeout(() => current.classList.remove('out'), 700);
    noteIndex = (noteIndex + 1) % notes.length;
    notes[noteIndex].classList.add('active');
  }, 3500);
}

/* ---------- Collection filters ---------- */
const filters = $$('.filter');
const cards = $$('.card');
filters.forEach(btn => btn.addEventListener('click', () => {
  filters.forEach(b => b.classList.toggle('active', b === btn));
  const f = btn.dataset.filter;
  let i = 0;
  cards.forEach(card => {
    const show = f === 'all' || card.dataset.cat === f;
    card.classList.remove('pop');
    card.classList.toggle('hide', !show);
    if (show) {
      card.classList.add('in-view');
      card.style.setProperty('--pd', `${i++ * 0.08}s`);
      void card.offsetWidth; // restart animation
      card.classList.add('pop');
    }
  });
}));

/* ---------- Testimonial slider ---------- */
const track = $('#sliderTrack');
const quotes = $$('blockquote', track);
const dotsWrap = $('#sliderDots');
let q = 0;
quotes.forEach((_, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', `Show testimonial ${i + 1}`);
  b.addEventListener('click', () => { goTo(i); restart(); });
  dotsWrap.appendChild(b);
});
const qDots = $$('button', dotsWrap);
function goTo(i) {
  q = i;
  track.style.transform = `translateX(-${i * 100}%)`;
  qDots.forEach((d, k) => d.classList.toggle('active', k === i));
}
let qTimer;
function restart() {
  clearInterval(qTimer);
  if (!reduceMotion) qTimer = setInterval(() => goTo((q + 1) % quotes.length), 6000);
}
goTo(0);
restart();

/* ---------- Contact form (demo only) ---------- */
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  $('.form-msg', form).hidden = false;
  form.reset();
});

/* ---------- Year ---------- */
$('#year').textContent = new Date().getFullYear();
