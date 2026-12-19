(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
const G = window.gsap;
if (G) G.registerPlugin(...[window.ScrollTrigger, window.SplitText, window.MotionPathPlugin].filter(Boolean));
const seen = (node, cb) => new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold: .35 }).observe(node);

// лента фраз
const ph = ['Ich heiße Anna.', 'Ich komme aus Kasachstan.', 'Können Sie das bitte wiederholen?', 'Wo finde ich die Milch?', 'Ich hätte gern einen Kaffee.', 'Fährt dieser Zug nach Bonn?'];
$('.mq').innerHTML = [...ph, ...ph].map(t => `<span>${t}</span>`).join('');

// лунки первого экрана
const way = $('#way'), len = way.getTotalLength();
for (let i = 0; i < 14; i++) { const p = way.getPointAtLength(len * i / 14); el('ellipse', { cx: p.x, cy: p.y, rx: 6, ry: 3, fill: '#111', class: 'hole' }, $('#holes')); }

// таймер
const parts = [5, 7, 5, 3], texts = [
  ['Повтори вчерашние фразы', 'пять минут, без новых тем'],
  ['Послушай короткое аудио', 'по теме дня, семь минут'],
  ['Скажи вслух три свои фразы', 'например: Ich heiße Anna.'],
  ['Запиши, что не получилось', 'таймер прозвенел, тетрадь закрыла']];
const C = 2 * Math.PI * 100;
let from = 0;
const arcs = parts.map((m, i) => {
  const a = el('circle', { cx: 120, cy: 120, r: 100, class: 'arc', 'stroke-dasharray': `${C * m / 20 - 5} ${C}`, 'stroke-dashoffset': -C * from / 20 }, $('#arcs'));
  from += m; a.addEventListener('click', () => { stop(); set(i, true); }); return a;
});
const tabs = $$('#tabs button'), run = $('#run');
let cur = 0, sec = 1200, iv;
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const show = () => $('#time').textContent = fmt(sec);
function set(i, jump) {
  cur = i;
  if (jump) { sec = 1200 - parts.slice(0, i).reduce((a, b) => a + b, 0) * 60; show(); }
  arcs.forEach((a, k) => a.classList.toggle('on', k === i));
  tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#tt').textContent = texts[i][0]; $('#ts').textContent = texts[i][1];
  if (G && !still) G.fromTo('.task', { scale: .94 }, { scale: 1, duration: .45, ease: 'back.out(2)' });
}
function stop() { clearInterval(iv); iv = 0; run.textContent = 'Старт'; }
run.addEventListener('click', () => {
  if (iv) return stop();
  if (!sec) set(0, true);
  run.textContent = 'Пауза';
  iv = setInterval(() => { // показ ускорен: минута за секунду
    sec = Math.max(0, sec - 6); show();
    const done = 20 - sec / 60; let s = 0, i = 0;
    while (i < 3 && done >= (s += parts[i])) i++;
    if (i !== cur) set(i);
    if (!sec) stop();
  }, 100);
});
tabs.forEach((b, i) => b.addEventListener('click', () => { stop(); set(i, true); }));
set(0);

// календарь: 21 день, после 14 тропинка кончается
const pos = i => { const row = Math.floor(i / 7), col = i % 7; return [28 + (row % 2 ? 6 - col : col) * 44, 30 + row * 76]; };
$('#road').setAttribute('d', 'M' + Array.from({ length: 15 }, (_, i) => pos(i).join(' ')).join('L'));
const cells = Array.from({ length: 21 }, (_, i) => {
  const [x, y] = pos(i), g = el('g', {}, $('#cells'));
  el('circle', { cx: x, cy: y, r: 18, fill: i < 14 ? '#fff' : i === 14 ? '#ffcc00' : '#4a9a2c' }, g);
  el('text', { x, y: y + 4.5, 'text-anchor': 'middle', fill: i > 14 ? '#cfe8c4' : '#111' }, g).textContent = i > 14 ? '?' : i + 1;
  return g;
});
const rb = $('#rb'), end = pos(14);
rb.setAttribute('transform', `translate(${end[0]} ${end[1] - 24})`);

// экраны Notion и карты
const tabbed = (btns, figs, ms, host) => {
  let n = 0, t, touched = false;
  const go = i => { n = i; figs.forEach((f, k) => f.classList.toggle('on', k === i)); btns.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('on', k === i); }); };
  btns.forEach((b, i) => b.addEventListener('click', () => { touched = true; clearInterval(t); go(i); }));
  if (!still) seen(host, v => { clearInterval(t); if (v && !touched) t = setInterval(() => go((n + 1) % figs.length), ms); });
  return go;
};
tabbed($$('#seg button'), $$('#win figure'), 2800, $('#win'));
tabbed($$('#weeks i'), $$('#screens img'), 2600, $('#phones'));

// веер гайдов: видео играет только у верхней видимой карты
const cards = $$('#deck .g'); let top = 0, vis = false, gt;
const play = () => cards.forEach((c, i) => { const v = $('video', c); if (!v) return; if (vis && !still && i === top) v.play().catch(() => {}); else v.pause(); });
const turn = () => { top = (top + 1) % cards.length; cards.forEach((c, i) => c.dataset.p = (i - top + cards.length) % cards.length); $('#gname').textContent = cards[top].dataset.n; play(); };
const auto = () => { clearInterval(gt); if (vis && !still) gt = setInterval(turn, 4200); };
[$('#deck'), $('#gnext')].forEach(b => b.addEventListener('click', () => { turn(); auto(); }));
seen($('#deck'), v => { vis = v; play(); auto(); });

if (!G || still) return;

// первый экран: мяч идёт по лункам, таймер тикает, мяч моргает
const hb = { t: 0 };
G.to(hb, { t: 1, duration: 9, ease: 'none', repeat: -1, onUpdate() { const p = way.getPointAtLength(len * hb.t), hop = Math.abs(Math.sin(hb.t * Math.PI * 14)) * 12; $('#hb').setAttribute('transform', `translate(${p.x} ${p.y - 9 - hop})`); $('#htime').textContent = fmt(Math.round(1200 * (1 - hb.t))); } });
G.to('.eye', { scaleY: .1, duration: .08, yoyo: true, repeat: 1, repeatDelay: 0, onComplete() { this.restart(true); }, delay: 2.4 });
G.to('.flag', { skewY: 9, scaleX: .85, transformOrigin: '0 50%', duration: .7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
G.from('.phone', { y: 90, rotate: 6, duration: 1, ease: 'back.out(1.4)' });
G.from('.fc', { scale: 0, duration: .6, stagger: .15, delay: .5, ease: 'back.out(2)' });
G.to('.fc', { y: -9, duration: 2.4, stagger: 1, yoyo: true, repeat: -1, ease: 'sine.inOut' });

const st = (trigger, start = 'top 80%') => ({ trigger, start, once: true });
// заголовки по словам
if (window.SplitText) $$('h1,.split').forEach(h => {
  const s = new SplitText(h, { type: 'words' });
  G.from(s.words, { opacity: 0, yPercent: 70, rotate: 4, duration: .6, stagger: .05, ease: 'back.out(1.6)', scrollTrigger: st(h, 'top 92%') });
});
G.from('.arc', { opacity: 0, scale: .6, svgOrigin: '120 120', stagger: .12, duration: .6, ease: 'back.out(2)', scrollTrigger: st('.dialbox') });

// прокрутка ведёт мяч по дням
const pts = Array.from({ length: 15 }, (_, i) => pos(i)), o = { d: 0 };
const move = () => {
  const i = Math.min(13, Math.floor(o.d)), f = o.d - i, a = pts[i], b = pts[i + 1];
  rb.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f - 24 * Math.min(1, o.d / 14 + .5) - Math.sin(f * Math.PI) * 14})`);
  cells.forEach((c, k) => c.style.opacity = k > 14 || k <= o.d + .2 ? 1 : .55);
};
move();
G.to(o, { d: 14, ease: 'none', onUpdate: move, scrollTrigger: { trigger: '.cal', start: 'top 85%', end: 'center 40%', scrub: .5 } });
G.from('.lost', { scale: .7, opacity: 0, duration: .5, ease: 'back.out(2)', scrollTrigger: { trigger: '.lost', start: 'top 88%', once: true } });
G.from('#win', { rotate: -4, y: 40, duration: .8, ease: 'back.out(1.5)', scrollTrigger: st('#win', 'top 85%') });
G.fromTo('.ph.back', { x: 70, rotate: 0 }, { x: 0, rotate: -8, ease: 'none', scrollTrigger: { trigger: '#phones', start: 'top 90%', end: 'top 30%', scrub: true } });
G.fromTo('.ph.front', { y: 80 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '#phones', start: 'top 90%', end: 'top 30%', scrub: true } });
G.from('#deck', { scale: .7, duration: .8, ease: 'back.out(1.6)', scrollTrigger: st('#deck') });
$$('.fact b').forEach(b => {
  const v = { n: 0 }, s = b.dataset.s || '';
  G.to(v, { n: +b.dataset.n, duration: 1.3, ease: 'power2.out', onUpdate: () => b.textContent = Math.round(v.n) + s, scrollTrigger: st(b, 'top 92%') });
});
G.from('.r1', { x: -90, rotate: -7, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: st('.r1') });
G.from('.r2', { x: 90, rotate: 5, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: st('.r2', 'top 90%') });
G.from('.plan', { rotateX: -55, opacity: 0, transformPerspective: 700, transformOrigin: '50% 0', stagger: .14, duration: .8, ease: 'back.out(1.4)', clearProps: 'all', scrollTrigger: st('.plans', 'top 85%') });
G.from('details', { x: -30, opacity: 0, stagger: .09, duration: .5, scrollTrigger: st('details', 'top 90%') });
addEventListener('load', () => ScrollTrigger.refresh());
})();
