(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
root.classList.add(mobile ? 'mobile' : 'pc');
if (navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium')) root.classList.add('chromium');

// 전화: 모바일에서만 연결, PC에서는 번호만 표시
if (!mobile) $$('[data-tel]').forEach(a => { a.removeAttribute('href'); a.dataset.tip = '전화번호 (휴대폰에서 누르면 연결됩니다)'; });

// 툴팁
const tip = document.body.appendChild(Object.assign(document.createElement('div'), {className: 'tip', id: 'tip'})); tip.setAttribute('role', 'tooltip');
let tipFor, tt;
const showTip = el => { clearTimeout(tt); if (el.closest('.di')) return;   // 서브메뉴에 설명이 함께 보임
  tipFor?.removeAttribute('aria-describedby'); tipFor = el; tip.textContent = el.dataset.tip; el.setAttribute('aria-describedby', 'tip');
  (el.closest('dialog[open]') || document.body).append(tip);
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; let x, y;
  if (el.closest('.dock')) { x = r.left - w - 16; y = r.top + (r.height - h) / 2; }
  else if (el.closest('.has-sub ul')) { x = r.right + 12; y = r.top + (r.height - h) / 2; if (x + w > innerWidth - 8) x = r.left - w - 12; }
  else if (el.closest('.gnb')) { x = r.left + (r.width - w) / 2; y = r.top - 4; }
  else { x = r.left + Math.min(r.width, 420) / 2 - w / 2; y = r.top - h - 9; if (y < 86) y = Math.min(r.bottom + 9, innerHeight - h - 8); }
  tip.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; tip.style.top = Math.max(4, y) + 'px'; tip.classList.add('show'); };
const hideTip = () => { clearTimeout(tt); tip.classList.remove('show'); tipFor?.removeAttribute('aria-describedby'); tipFor = null; };
if (!mobile) {
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tip]'); if (el === tipFor) return; hideTip(); if (el) tt = setTimeout(showTip, 220, el); });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); el && el.matches(':focus-visible') ? showTip(el) : hideTip(); });
  addEventListener('scroll', hideTip, {passive: true}); addEventListener('keydown', e => e.key === 'Escape' && hideTip());
  document.addEventListener('pointerdown', hideTip);
}

// 유리 메뉴의 서브메뉴: Esc로 닫기
$$('.di').forEach(d => {
  d.addEventListener('pointerenter', () => d.classList.remove('shut'));
  d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) d.classList.remove('shut'); });
});
addEventListener('keydown', e => { if (e.key !== 'Escape') return; $$('.di').forEach(d => { if (d.contains(document.activeElement)) $('a', d).focus(); if (d.matches(':hover, :focus-within')) d.classList.add('shut'); }); });

// 창 열고 닫기
$$('[data-open-menu]').forEach(b => b.onclick = () => $('#drawer').showModal());
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
$$('[data-talk-pending]').forEach(a => a.onclick = e => { e.preventDefault(); $('#talkbox').showModal(); });

// 첫 화면: 왼쪽에서 오른쪽으로 흐르는 소리
const cv = $('#flow');
if (cv) {
  const c = cv.getContext('2d'); let W, H, on = true, raf;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const draw = t => { c.clearRect(0, 0, W, H); const wide = W > 767, mid = H * (wide ? .52 : .7), g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(134,134,172,0)'); g.addColorStop(.3, 'rgba(134,134,172,.3)'); g.addColorStop(.62, 'rgba(200,200,226,.85)'); g.addColorStop(1, 'rgba(134,134,172,.35)'); c.strokeStyle = g;
    for (let i = 0; i < 15; i++) { const o = i - 7; c.lineWidth = i % 5 === 2 ? 2.2 : 1; c.beginPath();
      for (let x = 0; x <= W + 6; x += 6) { const u = x / W, p = u * 9 - t * .00095 - i * .05;      // 오른쪽으로 이동하는 위상
        const pulse = .35 + .65 * Math.pow(.5 + .5 * Math.sin(u * 5.5 - t * .0013), 2), env = (.12 + u * .95) * H * (wide ? .17 : .06) * pulse;
        const y = mid + o * (wide ? 5 + u * 13 : 3 + u * 6) + Math.sin(p * 1.9) * env + Math.sin(p * 4.3 + i * .35) * env * .32; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } };
  const loop = t => { draw(t); raf = on && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!calm && on && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
  size(); draw(900); new ResizeObserver(() => { size(); draw(performance.now()); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting && !cv.dataset.off; kick(); }).observe(cv); document.addEventListener('visibilitychange', kick);
  cv.toggle = off => { off ? cv.dataset.off = 1 : delete cv.dataset.off; on = !off; kick(); };
}
// 첫 화면: 제품이 커졌다 작아지며 바뀜
const st = $('.stage');
if (st) {
  const S = $$('.slide', st), D = $$('.dots button', st), pp = $('.pp', st); let k = 0, tm, stop = calm;
  const go = n => { k = (n + S.length) % S.length; S.forEach((s, i) => { s.classList.toggle('on', i === k); i === k ? (s.removeAttribute('tabindex'), s.removeAttribute('aria-hidden')) : (s.tabIndex = -1, s.setAttribute('aria-hidden', 'true')); });
    D.forEach((d, i) => i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); run(); };
  const run = () => { clearTimeout(tm); if (!stop) tm = setTimeout(() => go(k + 1), 5200); };
  const paint = () => { st.classList.toggle('paused', stop); pp.setAttribute('aria-label', stop ? '자동 전환 재생' : '자동 전환 멈춤'); $('path', pp).setAttribute('d', stop ? 'M9 6l9 6-9 6z' : 'M9 6v12M15 6v12'); };
  D.forEach((d, i) => d.onclick = () => go(i)); pp.onclick = () => { stop = !stop; paint(); cv?.toggle(stop); stop ? clearTimeout(tm) : go(k); }; paint(); run();
}
// 보청기 종류: 회전
const ring = $('.ring');
if (ring) {
  let L = $$('ul:not([hidden]) li', ring), n = L.length, a = 0, goal = 0, auto = !calm, hold = false, last = 0;
  const paint = () => { const R = Math.min(ring.clientWidth * .36, 400); L.forEach((l, i) => { const th = a + i * 2 * Math.PI / n, z = Math.cos(th), s = .56 + .22 * (z + 1); l.style.transform = `translate3d(${Math.sin(th) * R}px,${(1 - z) * -8}px,0) scale(${s})`; l.style.zIndex = Math.round(z * 100) + 100; l.style.opacity = .4 + .3 * (z + 1); l.style.setProperty('--lab', z < -.45 ? 0 : 1); }); };
  const step = t => { const dt = Math.min(t - last, 50); last = t; if (auto && !hold) goal -= dt * .00032; a += (goal - a) * (calm ? 1 : Math.min(1, dt * .009)); paint(); requestAnimationFrame(step); };
  requestAnimationFrame(step);
  ring.addEventListener('pointerenter', e => e.pointerType === 'mouse' && (hold = true)); ring.addEventListener('pointerleave', () => hold = false);
  ring.addEventListener('focusin', e => { hold = true; const i = L.indexOf(e.target.closest('li')), q = 2 * Math.PI / n; if (i >= 0 && e.target.matches(':focus-visible')) goal = Math.round((goal + i * q) / (2 * Math.PI)) * 2 * Math.PI - i * q; }); ring.addEventListener('focusout', () => hold = false);
  let sx = null; ring.addEventListener('touchstart', e => sx = e.touches[0].clientX, {passive: true}); ring.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); });
  const stopBtn = $('[data-r="0"]'), turn = d => { const q = 2 * Math.PI / n; goal = (Math.round(goal / q) - d) * q; if (auto) flip(); };
  const label = () => { stopBtn.setAttribute('aria-label', auto ? '회전 멈춤' : '회전 재생'); $('path', stopBtn).setAttribute('d', auto ? 'M9 6v12M15 6v12' : 'M9 6l9 6-9 6z'); }, flip = () => { auto = !auto; label(); }; label();
  $$('.pick button').forEach(b => b.onclick = () => {
    $$('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('ul', ring).forEach(u => u.hidden = u.dataset.b !== b.dataset.b);
    L = $$('ul:not([hidden]) li', ring); n = L.length; a = .9; goal = 0;
  });
  $$('[data-r]').forEach(b => b.onclick = () => +b.dataset.r ? turn(+b.dataset.r) : flip());
}
// 센터 사진 크게 보기
const lb = $('#lb');
if (lb) { const F = $$('figure', lb); let k = 0; const show = i => { k = (i + F.length) % F.length; F.forEach((f, j) => f.hidden = j !== k); };
  $$('[data-full]').forEach((b, i) => b.onclick = () => { show(i); lb.showModal(); }); $('.lb-p').onclick = () => show(k - 1); $('.lb-n').onclick = () => show(k + 1);
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); }); F.forEach(f => f.onclick = e => e.target === f && lb.close()); }
// 질문 분류
$$('.filter button').forEach(b => b.onclick = () => { $$('.filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.fg').forEach(g => g.hidden = b.dataset.c && g.dataset.g !== b.dataset.c); });
// 주소의 #항목 열기
const hit = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (hit?.tagName === 'DETAILS') hit.open = true;

// 상담예약
const f = $('#rsv');
if (f) {
  const E = f.elements, out = $('#result'), btn = $('[type=submit]', f), pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = new Date(), max = new Date(now); max.setMonth(max.getMonth() + 3); E.date.min = iso(now); E.date.max = iso(max);
  const off = ['01-01', '03-01', '05-05', '06-06', '08-15', '10-03', '10-09', '12-25'];
  const day = v => new Date(v + 'T00:00').getDay();
  const slots = v => { const r = [], end = day(v) === 6 ? 14 * 60 : 17 * 60, n = new Date(), cur = v === iso(n) ? n.getHours() * 60 + n.getMinutes() + 30 : 0; for (let m = 570; m <= end; m += 30) if (m > cur) r.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60)); return r; };
  const rule = { name: v => v.trim() ? '' : '성함을 적어 주세요.', phone: v => /^0\d{8,10}$/.test(v.replace(/\D/g, '')) ? '' : '전화번호를 다시 확인해 주세요. 예: 010-1234-5678',
    date: v => !v ? '희망 날짜를 골라 주세요.' : v < E.date.min ? '오늘 이후 날짜를 골라 주세요.' : v > E.date.max ? '3개월 안의 날짜를 골라 주세요.' : day(v) === 0 ? '일요일은 쉽니다. 다른 날짜를 골라 주세요.' : off.includes(v.slice(5)) ? '공휴일은 쉽니다. 다른 날짜를 골라 주세요.' : !slots(v).length ? '오늘 상담 시간이 끝났습니다. 다른 날짜를 골라 주세요.' : '',
    time: v => v ? '' : '희망 시간을 골라 주세요.', agree: () => E.agree.checked ? '' : '동의하셔야 온라인으로 신청할 수 있습니다.' };
  const check = k => { const m = rule[k](E[k].value), p = $('#' + k + '-e'); p.textContent = m; m ? (E[k].setAttribute('aria-invalid', 'true'), E[k].setAttribute('aria-describedby', p.id)) : (E[k].removeAttribute('aria-invalid'), k === 'phone' ? E[k].setAttribute('aria-describedby', 'phone-h') : E[k].removeAttribute('aria-describedby')); return !m; };
  for (const k in rule) { E[k].addEventListener('blur', () => E[k].value && check(k)); E[k].addEventListener('input', () => E[k].hasAttribute('aria-invalid') && check(k)); }
  E.phone.addEventListener('input', () => { const d = E.phone.value.replace(/\D/g, '').slice(0, 11); if (E.phone.selectionStart < E.phone.value.length) return; E.phone.value = d.startsWith('02') ? d.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3') : d.length > 10 ? d.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3') : d.length > 6 ? d.replace(/(\d{3})(\d{3})(\d+)/, '$1-$2-$3') : d.length > 3 ? d.replace(/(\d{3})(\d+)/, '$1-$2') : d; });
  E.date.addEventListener('change', () => { const ok = check('date'); E.time.innerHTML = `<option value="">${ok ? '시간을 고르세요' : '날짜를 먼저 고르세요'}</option>` + (ok ? slots(E.date.value).map(s => `<option>${s}</option>`).join('') : ''); });
  const say = (bad, h, html) => { out.className = 'result' + (bad ? ' bad' : ''); out.innerHTML = `<h3>${h}</h3>${html}`; out.hidden = false; out.focus(); };
  f.addEventListener('submit', async e => { e.preventDefault(); if (btn.disabled) return;
    const bad = Object.keys(rule).filter(k => !check(k)); if (bad.length) { E[bad[0]].focus(); return; }
    const data = new URLSearchParams(new FormData(f)), topics = data.getAll('topic').join(', ');
    const text = `성함: ${E.name.value}\n연락처: ${E.phone.value}\n희망 일시: ${E.date.value} ${E.time.value}\n상담 내용: ${topics || '-'}\n남기실 말씀: ${E.memo.value || '-'}`;
    if (!f.dataset.endpoint) { // 구글 시트 연결 전: 메일로 보내기
      say(false, '메일 창에서 보내기를 눌러 주세요', `<p>아직 접수되지 않았습니다. 열린 메일을 보내셔야 신청이 끝납니다.</p><p>메일 창이 열리지 않으면 아래 내용을 복사해 <b>${f.dataset.mail}</b>로 보내거나 031-793-0766으로 전화해 주세요.</p><pre></pre><button type="button" class="btn ghost">내용 복사하기</button>`);
      $('pre', out).textContent = text; $('button', out).onclick = async ev => { try { await navigator.clipboard.writeText(text); ev.target.textContent = '복사했습니다'; } catch { getSelection().selectAllChildren($('pre', out)); ev.target.textContent = '선택된 글을 복사해 주세요'; } };
      location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent('[상담예약] ' + E.name.value + ' ' + E.date.value + ' ' + E.time.value)}&body=${encodeURIComponent(text)}`; return; }
    btn.disabled = true; btn.textContent = '보내는 중입니다'; out.hidden = true;
    try { const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000), r = await fetch(f.dataset.endpoint, {method: 'POST', body: data, signal: ab.signal}); clearTimeout(t); const j = await r.json(); if (!j.ok) throw 0;
      f.reset(); E.time.innerHTML = '<option value="">날짜를 먼저 고르세요</option>'; say(false, '상담 신청을 받았습니다', '<p>센터에서 전화로 확인해 드리면 예약이 확정됩니다.</p>'); }
    catch { say(true, '신청이 접수되었는지 확인하지 못했습니다', '<p>적으신 내용은 그대로 남아 있습니다. 잠시 뒤 다시 누르시거나 031-793-0766으로 전화해 주세요.</p>'); }
    btn.disabled = false; btn.textContent = '상담 신청하기'; });
}
})();
