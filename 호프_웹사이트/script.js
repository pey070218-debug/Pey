/* 인물을 바꾸거나 추가하려면 이 목록만 고치면 됩니다. */
const people = [
  { name: '범석', actor: '황정민', role: '호포항 출장소장', image: 'images/char-beomseok.jpg',
    text: '평온이 깨진 마을을 지켜야 하는 출장소장.<br>믿기 어려운 현실을 가장 먼저 마주한다.' },
  { name: '성기', actor: '조인성', role: '산으로 향한 사냥꾼', image: 'images/char-seonggi.jpg',
    text: '청년들을 이끌고 짐승의 흔적을 쫓는다.<br>그 끝에서, 자신이 쫓기고 있음을 안다.' },
  { name: '성애', actor: '정호연', role: '호포항 출장소 순경', image: 'images/char-seongae.jpg',
    text: '어떤 상황에서도 제 할 일을 해낸다.<br>위기의 순간, 망설임 없이 총을 든다.' },
];

document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mod = (n, m) => ((n % m) + m) % m;

/* ---------- 스크롤 위치에 따라 메뉴 표시 바꾸기 ---------- */
let page = 'home';
const pages = $$('.page');
function mark() {
  const mid = innerHeight / 2;
  const now = pages.find(p => { const r = p.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
  if (!now) return;
  page = now.id;
  $$('[data-nav]').forEach(a => {
    const on = a.dataset.nav === page;
    a.classList.toggle('on', on);
    on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
mark();

const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
}), { threshold: .2 });
pages.forEach(p => seen.observe(p));

/* ---------- 캐릭터 넘기기 ---------- */
const stage = $('#stage'), info = $('#charInfo'), dots = $('#dots');
const total = people.length;
const copies = Math.ceil(6 / total) * total;          // 양옆이 비지 않게 카드를 반복해서 둠
const cards = Array.from({ length: copies }, (_, i) => {
  const p = people[i % total], c = document.createElement('div');
  c.className = 'card';
  c.innerHTML = `<img src="${p.image}" alt="" draggable="false">`;
  stage.append(c);
  return c;
});
people.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', `${p.name} 보기`);
  b.onclick = () => goTo(i);
  dots.append(b);
});

let current = 0;
function draw() {
  cards.forEach((c, i) => {
    let d = mod(i - current, copies);
    if (d > copies / 2) d -= copies;
    const a = Math.abs(d), side = Math.sign(d);
    const last = c.dataset.d;
    c.classList.toggle('jump', last !== undefined && Math.abs(last - d) > 2);   // 반대편으로 돌아가는 카드는 바로 이동
    c.dataset.d = d;
    c.classList.toggle('mid', a === 0);
    const set = { '--x': a === 0 ? 0 : side * (a === 1 ? 126 : a === 2 ? 222 : 300), '--s': a === 0 ? 1 : a === 1 ? .86 : .76,
      '--b': a === 0 ? 0 : a === 1 ? 9 : 15, '--l': a === 0 ? 1 : a === 1 ? .62 : .36, '--o': a > 2 ? 0 : 1, '--z': 5 - a };
    for (const k in set) c.style.setProperty(k, set[k]);
    $('img', c).alt = a === 0 ? `${people[i % total].name} 역 ${people[i % total].actor}` : '';
  });
  const n = mod(current, total), p = people[n];
  info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  info.innerHTML = `<div class="char-name"><b>${p.name}</b><span>${p.actor}</span><i>0${n + 1} / 0${total}</i></div><h3>${p.role}</h3><p>${p.text}</p>`;
  [...dots.children].forEach((b, i) => b.classList.toggle('on', i === n));
}
const move = step => { current += step; draw(); };
function goTo(n) {
  let step = mod(n - current, total);
  if (step > total / 2) step -= total;
  if (step) move(step);
}
draw();
$('.characters .prev').onclick = () => move(-1);
$('.characters .next').onclick = () => move(1);
$$('[data-char]').forEach(a => a.addEventListener('click', () => goTo(+a.dataset.char)));

/* 마우스로 끌거나 손가락으로 밀어서 넘기기, 옆 카드 눌러서 넘기기 */
const area = $('#characters');
let startX = null;
area.addEventListener('pointerdown', e => { startX = e.target.closest('button') ? null : e.clientX; });
addEventListener('pointerup', e => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  startX = null;
  if (Math.abs(dx) > 50) return move(dx < 0 ? 1 : -1);
  if (Math.abs(dx) > 6) return;
  const r = stage.getBoundingClientRect();
  if (e.clientY < r.top || e.clientY > r.bottom) return;
  if (e.clientX < r.left) move(-1);
  else if (e.clientX > r.right) move(1);
});
addEventListener('pointercancel', () => { startX = null; });

/* ---------- 스틸컷 크게 보기 ---------- */
const viewer = $('#viewer'), big = $('#viewer img'), shots = $$('#grid img');
let shot = 0;
function show(n) {
  shot = mod(n, shots.length);
  big.src = shots[shot].src;
  big.alt = shots[shot].alt;
  $('#viewer p').textContent = `${shot + 1} / ${shots.length}`;
}
shots.forEach((img, i) => { img.parentElement.onclick = () => { show(i); viewer.showModal(); }; });
$('#viewer .prev').onclick = () => show(shot - 1);
$('#viewer .next').onclick = () => show(shot + 1);
$('#viewer .close').onclick = () => viewer.close();
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

/* ---------- 키보드 ← → ---------- */
addEventListener('keydown', e => {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  if (viewer.open) show(shot + step);
  else if (page === 'characters') move(step);
});
