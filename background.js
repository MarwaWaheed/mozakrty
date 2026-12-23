'use strict';
/* خلفية الرئيسية: صورة جاهزة من Unsplash، أو صورة من الجهاز، أو المشهد المرسوم */
const PHOTOS = [['نجوم وجبال', '1519681393784-d120267933ba'], ['سما بنفسجي', '1419242902214-272b3f66ee7a'], ['بحيرة', '1501785888041-af3ef285b470'], ['لافندر', '1499002238440-d264edd596ec'], ['زهر الكرز', '1522383225653-ed111181a951'], ['بحر', '1507525428034-b723cf961d3e'], ['فوق السحاب', '1506905925346-21bda4d32df4'], ['قباب مسجد', '1466442929976-97f336a657be']];
const pic = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
if (S.bgv !== 2) { if (S.bg !== 'mine') S.bg = 'scene'; S.bgv = 2; save(); }
const isPhoto = () => S.bg !== 'scene' && S.bg !== 'stars';
let mine = null, bgSeq = 0, bgFail = false;
const photoOn = () => isPhoto() && !bgFail && !tadOn;
const store = async (mode, f) => { const d = await db; if (!d) throw Error('no storage'); return new Promise((ok, no) => { const q = f(d.transaction('k', mode).objectStore('k')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
async function applyBg() {
  const my = ++bgSeq, sc = $('#scene'); bgFail = false;
  if (isPhoto()) {
    if (S.bg === 'mine' && !mine) { const b = await store('readonly', s => s.get('bg')).catch(() => null); if (b) mine = URL.createObjectURL(b); }
    const src = S.bg === 'mine' ? mine : pic(PHOTOS[+S.bg.slice(1)][1], Math.min(2400, Math.max(1000, Math.round(innerWidth * Math.min(2, devicePixelRatio)))));
    if (my !== bgSeq) return;
    sc.classList.add('photo'); drawScene();
    try { const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = src; }); if (my !== bgSeq) return; const n = document.createElement('div'); n.className = 'ph'; n.style.backgroundImage = `url("${src}")`; $('#photo').append(n); setTimeout(() => { while ($('#photo').children.length > 1) $('#photo').firstChild.remove(); }, 1200); }
    catch { if (my !== bgSeq) return; bgFail = true; }
  }
  if (!photoOn()) { sc.classList.remove('photo'); $('#photo').innerHTML = ''; drawScene(); }
}
function bgDialog() {
  const d = $('#bgDlg'), t = (v, name, art) => `<button class="th" data-act="bg" data-v="${v}" aria-pressed="${S.bg === v}"><span style="${art}"></span>${name}</button>`;
  d.innerHTML = `<div class="split"><h2>خلفية الرئيسية</h2><button class="quiet" data-act="bgClose">إغلاق</button></div><label class="up"><input type="file" accept="image/*" id="bgFile"><b>صورة من جهازك</b><small>بتتحفظ على الجهاز ده بس</small></label><div class="ths">${t('scene', 'السما حسب الوقت', 'background:linear-gradient(90deg,#5aaccd,#e8835f 50%,#152c54)')}${t('stars', 'سما النجوم دايمًا', 'background:radial-gradient(circle at 30% 30%,#fff 1px,transparent 2px) 0 0/22px 26px,radial-gradient(circle at 70% 60%,#ffe39a 1px,transparent 2px) 0 0/34px 30px,linear-gradient(#0a1233,#4a3f86)')}${mine ? t('mine', 'صورتك', `background-image:url('${mine}')`) : ''}${PHOTOS.map((p, i) => t('p' + i, p[0], `background-image:url('${pic(p[1], 320)}')`)).join('')}</div><p class="hint">الصور الجاهزة من Unsplash ومحتاجة نت.</p>`;
  if (!d.open) d.showModal();
}
ACT.bgOpen = async () => { if (!mine) { const b = await store('readonly', s => s.get('bg')).catch(() => null); if (b) mine = URL.createObjectURL(b); } bgDialog(); };
ACT.bgClose = () => $('#bgDlg').close();
ACT.bg = async d => { S.bg = d.v; save(); $$('#bgDlg .th').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); await applyBg(); if (bgFail) toast('الصورة ما اتحملتش، ممكن النت يكون فاصل'); };
document.addEventListener('change', async e => {
  if (e.target.id !== 'bgFile' || !e.target.files[0]) return;
  try {
    const b = await createImageBitmap(e.target.files[0]), k = Math.min(1, 2200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); await store('readwrite', s => s.put(blob, 'bg'));
    if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(blob); S.bg = 'mine'; save(); await applyBg(); $('#bgDlg').close(); say(`خلفية جميلة${nm()}!`, 'happy');
  } catch { toast('الصورة دي ما اتفتحتش. JPG أو PNG هيشتغلوا.'); }
});
