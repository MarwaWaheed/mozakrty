'use strict';
/* مشهد الشاشة الرئيسية: السما والجبال والمسجد والبحيرة والشجرة */
const PAL = {
  dawn: { sky: ['#2c3567', '#9a5f88', '#ffc09a'], ink: '#fff', r: ['#8f6c92', '#64557f', '#454469'], w: ['#d29a9c', '#4d5277'], f: ['#2a4a5c', '#183240'] },
  day: { sky: ['#5aaccd', '#a9d9df', '#f8eed4'], ink: '#0f2d33', r: ['#a6cccd', '#7db1ab', '#558f82'], w: ['#b5dfdf', '#58a0a6'], f: ['#2f7a5b', '#1c5341'] },
  sunset: { sky: ['#2e2456', '#a0466a', '#ffab6b'], ink: '#fff', r: ['#93506b', '#61385c', '#40304f'], w: ['#e08f6d', '#503757'], f: ['#2c3148', '#1a2233'] },
  night: { sky: ['#070b26', '#1c2a63', '#51528f'], ink: '#fff', r: ['#28496f', '#1b3555', '#132842'], w: ['#2d5378', '#10243f'], f: ['#0f2c37', '#0a1c26'] }
};
let arc, geo, prevPts = 0, introAt = 0, demoing;

function drawScene() {
  const box = $('#scene'), w = box.clientWidth, h = box.clientHeight; if (!w) return;
  if (photoOn()) { document.documentElement.style.setProperty('--sk', '#fff'); $('#sky').innerHTML = ''; arc = null; drawTree(); return moveOrb(); }
  const ph = tadOn || S.bg === 'stars' ? 'night' : phase(), P = PAL[ph], wide = w > 760, dark = ph === 'night' || ph === 'dawn', now = performance.now();
  document.documentElement.style.setProperty('--sk', P.ink);
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = Math.round;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  if (!introAt) introAt = now;
  const el = now - introAt, lay = (k, d, s) => `<g class="px" style="--k:${k}"><g ${el < 2600 && !calm ? `class="rise" style="animation-delay:${R(d - el)}ms"` : ''}>${s}</g></g>`;
  const Y = h * (wide ? .72 : .655), u = Math.min(w, 1500);
  const shape = (f, fill) => { let d = `M-60 ${h + 40}`; for (let x = -60; x <= w + 70; x += 10) d += `L${x} ${R(f(x) * 10) / 10}`; return `<path d="${d}V${h + 40}Z" fill="${fill}"/>`; };
  const ridge = (b, a, p, q) => x => Y - b - a * (.55 * Math.abs(Math.sin(x / u * q + p)) + .3 * Math.abs(Math.sin(x / u * q * 2.3 + p * 2)) + .08 * Math.sin(x / u * q * 9 + p));
  const tx = wide ? w * .19 : w * .27;
  const near = x => h * (wide ? .85 : .755) - (wide ? 46 : 20) * Math.exp(-(((x - tx) / (w * .2)) ** 2)) + 9 * Math.sin(x / 170);
  const front = x => h * (wide ? .9 : .785) + 8 * Math.sin(x / 210 + 2);

  const stars = dark ? many(wide ? 130 : 70, () => `<circle ${rnd() < .35 ? `class="star" style="animation-delay:-${(rnd() * 5).toFixed(1)}s"` : ''} cx="${R(rnd() * w)}" cy="${R(rnd() * Y * .85)}" r="${(.4 + rnd() * 1.3).toFixed(1)}" fill="#fff" opacity="${(.35 + rnd() * .65).toFixed(2)}"/>`) : '';
  const shoot = ph === 'night' ? '' : ph === 'dawn' ? many(1, i => `<g transform="translate(${w * (.75 - i * .4)} ${40 + i * 50}) rotate(155)"><path class="shoot" style="animation-delay:${3 + i * 6}s" d="M0 0H110" stroke="url(#tail)" stroke-width="2.200" stroke-linecap="round"/></g>`) : '';
  const cloud = (y, s, t, d) => `<g class="cloud" style="--t:${t}s;animation-delay:-${d}s"><g transform="translate(0 ${y}) scale(${s})" fill="#fff" opacity="${ph === 'night' ? .07 : ph === 'day' ? .75 : .24}"><path d="M8 40a18 18 0 0 1 14-31 30 30 0 0 1 54-6 24 24 0 0 1 38 10 16 16 0 0 1 8 27Z"/></g></g>`;
  const birds = ph === 'night' ? '' : many(2, f => `<g class="flock" style="animation-delay:-${f * 21 + 6}s">${many(5, i => `<g transform="translate(${i * 26} ${Y * (.42 + f * .13) + Math.abs(i - 2) * 11}) scale(${.8 - f * .2})"><path class="wing" style="animation-delay:-${i * .13}s" d="M-11 -5Q-5 -7 0 0Q5 -7 11 -5" fill="none" stroke="${P.ink}" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`)}</g>`);
  const lit = ph === 'day' ? P.r[1] : '#ffd98a', c = P.r[2];
  const minaret = x => `<path d="M${x - 5} 0V-92h-3v-5h16v5h-3V0ZM${x - 4} -97v-20h8v20ZM${x - 5} -117Q${x} -124 ${x} -136Q${x} -124 ${x + 5} -117Z"/><path d="M${x} -136v-7" stroke="${c}"/><rect x="${x - 1.500}" y="-111" width="3" height="8" rx="1.500" fill="${lit}"/><rect x="${x - 1.500}" y="-70" width="3" height="9" rx="1.500" fill="${lit}"/>`;
  const dome = (x, y, r) => `<path d="M${x - r} ${y}C${x - r * 1.25} ${y - r * .9} ${x - r * .3} ${y - r * 1.1} ${x} ${y - r * 1.6}C${x + r * .3} ${y - r * 1.1} ${x + r * 1.25} ${y - r * .9} ${x + r} ${y}Z"/><path d="M${x} ${y - r * 1.6}v-9" stroke="${c}" stroke-width="1.500"/>`;
  const mosque = `<g fill="${c}"><rect x="-74" y="-34" width="148" height="36"/><rect x="-36" y="-48" width="72" height="16"/>${dome(0, -48, 32)}${dome(-54, -34, 15)}${dome(54, -34, 15)}${minaret(-92)}${minaret(92)}${[-60, -40, -20, 0, 20, 40, 60].map(x => `<path d="M${x - 4} -6v-12q4 -8 8 0v12Z" fill="${lit}"/>`).join('')}</g>`;
  const mx = w * (wide ? .81 : .77), ms = wide ? Math.min(1.35, w / 1000) : .62;

  const ripples = many(wide ? 26 : 12, () => { const y = Y + 8 + rnd() * h * .15, l = 18 + (y - Y) * .9 * rnd(); return `<path class="rip" style="animation-delay:-${(rnd() * 6).toFixed(1)}s" d="M${R(rnd() * w)} ${R(y)}h${R(l)}" stroke="#fff" stroke-opacity=".34" stroke-width="1.500" stroke-linecap="round"/>`; });
  const glint = many(9, i => `<path class="glint" style="animation-delay:-${i * .4}s" d="M${-(5 + i * 4)} ${Y + 7 + i * 12}h${10 + i * 8}" stroke="${ph === 'night' ? '#fdf3cf' : '#ffe3a0'}" stroke-width="${2 + i * .3}" stroke-linecap="round"/>`);
  const grass = (f, n, col, H) => many(n, () => { const x = rnd() * w, t = H * (.5 + rnd()), b = (rnd() - .5) * 9; return `<g transform="translate(${R(x)} ${R(f(x) + 3)})"><path class="blade" style="animation-delay:-${(rnd() * 4).toFixed(1)}s" d="M-1.500 0Q0 ${-t / 2} ${b} ${-t}Q2 ${-t / 2} 1.500 0Z" fill="${col}"/></g>`; });
  const flowers = many(wide ? 16 : 8, i => { const x = rnd() * w; return `<g transform="translate(${R(x)} ${R(front(x) + 2)})"><g class="blade" style="animation-delay:-${(rnd() * 4).toFixed(1)}s"><path d="M0 0V-20" stroke="${P.f[0]}" stroke-width="1.500"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-24" rx="2.400" ry="4" fill="${i % 3 ? '#e2607f' : '#ffd98a'}" transform="rotate(${a} 0 -20)"/>`).join('')}</g></g>`; });
  const flies = ph === 'night' ? many(18, () => `<circle class="fly" style="animation-delay:-${(rnd() * 7).toFixed(1)}s" cx="${R(rnd() * w)}" cy="${R(h * .72 + rnd() * h * .2)}" r="2.300" fill="#ffe28a"/>`) : '';

  const rx = w * .46, ry = Y - (wide ? 84 : 96), cx = w / 2, A = `M${cx + rx} ${Y}A${rx} ${ry} 0 0 0 ${cx - rx} ${Y}`;
  const orb = ph === 'night' ? starOrb : `<circle r="26" fill="${ph === 'day' ? '#ffdc6b' : '#ffcf8f'}"/>`;
  const stops = (a, o = [0, .5, 1]) => a.map((s, i) => `<stop offset="${o[i]}" stop-color="${s}"/>`).join('');
  const sky = $('#sky'); sky.setAttribute('viewBox', `0 0 ${w} ${h}`);
  sky.innerHTML = `<defs><linearGradient id="g" x2="0" y2="1">${stops(P.sky, [0, .42, .74])}</linearGradient><linearGradient id="wt" x2="0" y2="1">${stops(P.w, [0, .8])}</linearGradient><linearGradient id="tail"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="halo"><stop stop-color="${ph === 'night' ? '#cfe0ff' : '#fff0bd'}" stop-opacity=".6"/><stop offset=".45" stop-color="#fff0bd" stop-opacity=".16"/><stop offset="1" stop-color="#fff0bd" stop-opacity="0"/></radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/><g class="px" style="--k:3">${stars}${shoot}</g>${ph === 'night' ? nightSky(w, Y, wide, tadOn, rnd) : ''}
  <path d="${A}" fill="none" stroke="${P.ink}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="1 10" stroke-linecap="round"/>
  <path id="arc" d="${A}" fill="none" stroke="#ffd98a" stroke-width="3.500" stroke-linecap="round"/>
  <g id="orb"><circle class="halo" r="${wide ? 150 : 105}" fill="url(#halo)"/><g transform="scale(${wide ? 1 : .72})">${orb}</g></g>
  <g class="px" style="--k:7">${cloud(Y * .2, 1.1, 110, 20)}${cloud(Y * .5, .8, 150, 95)}${cloud(Y * .34, .6, 130, 60)}</g>${birds}
  ${lay(5, 0, shape(ridge(h * .07, h * .2, .9, 5), P.r[0]))}${lay(9, 130, shape(ridge(h * .025, h * .14, 2.2, 7), P.r[1]))}
  ${lay(13, 260, shape(ridge(2, h * .035, .4, 9), c) + `<g transform="translate(${mx} ${Y - 3}) scale(${ms})">${mosque}</g>`)}
  <rect x="-60" y="${Y}" width="${w + 120}" height="${h - Y}" fill="url(#wt)"/><g transform="translate(${mx} ${Y}) scale(${ms} ${-ms * .55})" opacity=".28">${mosque}</g>${ripples}<g id="glint">${glint}</g>
  ${lay(20, 420, grass(near, wide ? 90 : 36, P.f[0], 17) + shape(near, P.f[0]) + `<g transform="translate(${tx} ${near(tx) + 5}) scale(${wide ? Math.max(.75, Math.min(1.25, w / 1080)) : .7})"><g id="tree"></g></g>`)}
  ${lay(32, 560, grass(front, wide ? 120 : 45, P.f[1], 24) + flowers + shape(front, P.f[1]))}${flies}`;
  arc = $('#arc'); geo = arc.getTotalLength(); drawTree(); moveOrb();
}
function drawTree(p = studyPts() + pageCount() * .5, f = Math.floor(pageCount() / 2)) {
  const t = [$('#tree'), $('#tree2')].filter(Boolean);
  const n = calm ? 0 : Math.min(7, Math.floor(p / 2)), H = 90 + Math.min(1, p / 40) * 130;
  const html = treeSvg(p, f, prevPts) + Array.from({ length: n }, (_, i) => `<g transform="translate(${(i * 53 % 160) - 80} ${-H + i * 37 % 60})"><path class="fall" style="--h:${H}px;animation-delay:-${i * 2.3}s" d="M0 0C-5 -4 -4 -10 0 -14C4 -10 5 -4 0 0Z" fill="${i % 3 ? '#5cb894' : '#e2607f'}"/></g>`).join('');
  t.forEach(x => x.innerHTML = html); prevPts = p;
}
function moveOrb() {
  $('#tprog i').style.width = (1 - left() / S.timer.dur) * 100 + '%';
  if (!arc) return; const T = S.timer, p = .14 + .72 * (T ? 1 - left() / T.dur : 0), q = arc.getPointAtLength(geo * p);
  $('#orb').setAttribute('transform', `translate(${q.x} ${q.y})`); $('#glint').setAttribute('transform', `translate(${q.x} 0)`); arc.style.strokeDasharray = `${geo * p} ${geo}`;
}
function demo() {
  if (demoing) return; $('#treeBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); let i = 0; prevPts = 0;
  demoing = setInterval(() => {
    i++; drawTree(i * i * .55, i);
    if (i === 10) { clearInterval(demoing); petals(40); setTimeout(() => { demoing = null; prevPts = 0; drawTree(); say('دي شجرتنا بعد كام أسبوع. كل جلسة بتكبّرها.', 'happy'); }, 3500); }
  }, 750);
}
/* أرقام الساعة بتتقلب لما تتغير */
function setClock(t) {
  const c = $('#clock'); if (c.dataset.t === t) return; const old = c.dataset.t || ''; c.dataset.t = t; c.setAttribute('aria-label', t);
  if (c.children.length !== t.length) c.innerHTML = [...t].map(x => `<span class="${x === ':' ? 'col' : 'dg'}"><b>${x}</b></span>`).join('');
  else [...t].forEach((x, i) => { if (x !== old[i]) c.children[i].innerHTML = `<i>${old[i]}</i><b class="in">${x}</b>`; });
}
function strip() {
  const p = S.prayers; let nx = '';
  if (p) {
    let x = PR.find(([k]) => p.t[k] > now5()), add = 0; if (!x) { x = PR[0]; add = 1440; }
    const n = new Date(), [h, m] = p.t[x[0]].split(':'), d = h * 60 + +m + add - n.getHours() * 60 - n.getMinutes(), H = d / 60 | 0, M = d % 60;
    nx = `<div><small>${x[1]} بعد</small><b>${[H ? ar(H) + ' س' : '', M ? ar(M) + ' د' : ''].filter(Boolean).join(' و')}</b></div>`;
  }
  $('#strip').innerHTML = nx;
  const h = new Date().getHours(); $('#hello').textContent = h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير'; $('#hello').textContent += nm();
}
function zen(on) {
  document.body.classList.toggle('zen', on); $('#zenBtn').textContent = on ? 'خروج من التركيز' : 'وضع التركيز'; scrollTo(0, 0);
  if (on) document.documentElement.requestFullscreen?.().catch(() => { }); else if (document.fullscreenElement) document.exitFullscreen();
  drawScene();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('zen')) zen(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('zen')) zen(false); });
addEventListener('scroll', () => $('.top').classList.toggle('solid', scrollY > 30), { passive: true });
if (!calm) $('#scene').addEventListener('pointermove', e => { const r = e.currentTarget.getBoundingClientRect(), s = $('#sky').style; s.setProperty('--mx', (.5 - (e.clientX - r.left) / r.width).toFixed(3)); s.setProperty('--my', (.5 - (e.clientY - r.top) / r.height).toFixed(3)); });
if (!calm) { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { threshold: .08 }); $$('#today .panel').forEach(p => { p.classList.add('wait'); io.observe(p); }); }
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawScene, 150); });

/* ---------- البداية ---------- */
theme(S.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'));
$('#city').innerHTML = cityOpts();
/* #study:exams بيفتح القسم على طول، و#quran:dhikr:sabah بيفتح الأذكار نفسها */
function openHash() {
  const [h, id, sub] = location.hash.slice(1).split(':'), v = pendingRoom ? 'together' : ['today', 'study', 'quran', 'together'].includes(h) ? h : 'today';
  if (v === h && Object.hasOwn(SECS[v], id || '')) CUR[v] = id; tab(v); if (CUR.quran === 'dhikr' && v === 'quran' && Object.hasOwn(ADN, sub || '')) openAdh(sub);
}
initSecs(); initMizo(); renderAll(); openHash();
loadPrayers().then(drawScene); tick(); setInterval(tick, 500); applyBg();
