'use strict';
/* ---------- بيانات صاحبة الموقع: كل المطلوب يتغير هنا ----------
   photo: اسم ملف الصورة جنب index.html، مثلًا 'me.jpg'
   أي خانة فاضية مش بتظهر في الكارت.
   phone: رقم الموبايل، مثلًا '01000000000' (بيفتح واتساب) */
const ME = {
  name: 'Marwa Waheed',
  about: 'طالبة ذكاء اصطناعي، قسم الروبوتات، جامعة حورس',
  photo: 'https://avatars.githubusercontent.com/u/221654888?v=4&s=240',
  phone: '01014978899',
  linkedin: 'https://www.linkedin.com/in/marwa-waheed-33a249326',
  github: 'https://github.com/MarwaWaheed'
};

const ICON = {
  phone: '<path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm5.300 13.900c-.2.600-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.500-3.900-4.700-4.100-.1-.2-1.100-1.500-1.100-2.800s.7-2 .9-2.200c.3-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 1.900c.1.200.1.300 0 .5l-.8 1c-.1.200-.2.300-.1.600.2.300.8 1.200 1.600 2 1.100 1 2 1.300 2.300 1.400.3.100.4.100.6-.1l.8-1c.2-.3.400-.2.700-.1l1.800.9c.3.100.4.200.5.300 0 .1 0 .6-.2 1Z"/>',
  linkedin: '<path d="M4.500 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3 9h3v12H3V9Zm6 0h2.900v1.700c.5-.9 1.600-2 3.500-2 3.700 0 4.600 2.300 4.600 5.400V21h-3v-6.200c0-1.500 0-3.300-2-3.300s-2.900 1.600-2.900 3.200V21H9V9Z"/>',
  github: '<path d="M12 2a10 10 0 0 0-3.200 19.500c.5.100.7-.2.700-.5v-1.700c-2.800.6-3.400-1.300-3.400-1.300-.4-1.200-1.100-1.500-1.100-1.500-.9-.6.100-.6.100-.6 1 .1 1.500 1 1.500 1 .9 1.600 2.400 1.100 2.900.9.100-.7.400-1.100.6-1.400-2.200-.2-4.600-1.100-4.600-5 0-1.100.4-2 1-2.700-.1-.2-.4-1.200.1-2.600 0 0 .8-.3 2.800 1a9.400 9.400 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.600.6.700 1 1.600 1 2.700 0 3.900-2.300 4.700-4.600 5 .4.300.7.900.7 1.900V21c0 .3.200.6.700.5A10 10 0 0 0 12 2Z"/>'
};
const wa = p => { let d = p.replace(/[^\d+]/g, ''); d = d.startsWith('+') ? d.slice(1) : d.startsWith('00') ? d.slice(2) : /^01\d{9}$/.test(d) ? '2' + d : d; return 'https://wa.me/' + d; };
const face = () => ME.photo ? `<img src="${esc(ME.photo)}" alt="" onerror="this.replaceWith((ME.name || 'م').trim()[0])">` : `<span>${esc((ME.name || 'م').trim()[0])}</span>`;
function meCard() {
  const link = (k, t, sub, href) => { if (!/^https:\/\//.test(href)) return ''; const ok = true; return `<${ok ? `a href="${esc(href)}" target="_blank" rel="noopener noreferrer"` : 'div'} class="ml ${ok ? '' : 'off'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${t}<small dir="ltr">${esc(sub || '…')}</small></span></${ok ? 'a' : 'div'}>`; };
  const short = u => u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  $('#meDlg').innerHTML = `<button class="quiet mx" data-act="meClose">إغلاق</button><div class="face big">${face()}</div><h2>${esc(ME.name || 'الاسم هنا')}</h2>${ME.about ? `<p class="hint">${esc(ME.about)}</p>` : ''}<div class="mls">${link('phone', 'واتساب', ME.phone, ME.phone ? wa(ME.phone) : '')}${link('linkedin', 'لينكدإن', short(ME.linkedin), ME.linkedin)}${link('github', 'جيت هاب', short(ME.github), ME.github)}</div>`;
}
ACT.me = () => { meCard(); $('#meDlg').showModal(); };
ACT.meClose = () => $('#meDlg').close();
$('#meDlg').addEventListener('click', e => { if (e.target.id === 'meDlg') e.target.close(); });
$('#meBtn').innerHTML = `<span class="face">${face()}</span><span>${ME.name ? 'عمل ' + esc(ME.name) : 'تواصل ودعم'}</span>`;
