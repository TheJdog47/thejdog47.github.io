{
  const $ = (s) => document.querySelector(s);
  const levels = [...document.querySelectorAll('.lvl')];

  /* ---------- level select menu ---------- */
  const menu = $('#menu');
  menu.innerHTML = levels.map((s, i) =>
    `<li><a href="#${s.id}" data-i="${i}"><span class="n">${i + 1}</span>${s.dataset.name}</a></li>`).join('');
  const links = [...menu.querySelectorAll('a')];
  let cur = 0;
  const pick = (i, focus) => {
    cur = (i + links.length) % links.length;
    links.forEach((a, j) => a.setAttribute('aria-current', j === cur));
    if (focus) links[cur].focus();
    beep(520, 0.04);
  };
  links.forEach((a, i) => {
    a.addEventListener('mouseenter', () => pick(i));
    a.addEventListener('focus', () => { cur = i; links.forEach((b, j) => b.setAttribute('aria-current', j === i)); });
    a.addEventListener('click', () => beep(330, 0.12));
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); pick(cur + 1, true); }
    if (e.key === 'ArrowUp') { e.preventDefault(); pick(cur - 1, true); }
  });
  links[0].setAttribute('aria-current', true);

  /* ---------- sound: tiny square-wave blips, off until the visitor turns it on ---------- */
  let ctx = null;
  const snd = $('#snd');
  snd.addEventListener('click', () => {
    const on = snd.getAttribute('aria-pressed') !== 'true';
    snd.setAttribute('aria-pressed', on);
    snd.textContent = on ? 'Sound on' : 'Sound off';
    if (on && !ctx) { try { ctx = new AudioContext(); } catch (err) { ctx = null; } }
    if (on) beep(660, 0.08);
  });
  function beep(f, d) {
    if (!ctx || snd.getAttribute('aria-pressed') !== 'true') return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d);
  }

  /* ---------- HUD pickup messages ---------- */
  const msg = $('#hudMsg');
  let msgT;
  const say = (t) => { msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { msg.textContent = ''; }, 4000); };

  /* ---------- arsenal: six tool slots with original pixel icons ---------- */
  const B = 'var(--brass)', R = 'var(--rust)', P = 'var(--portal)';
  const icons = {
    cube: `<polygon points="36,8 64,22 36,36 8,22" fill="${B}"/><polygon points="8,22 36,36 36,66 8,52" fill="${R}"/><polygon points="64,22 36,36 36,66 64,52" fill="#8a3a15"/>`,
    nodes: `<rect x="4" y="8" width="22" height="16" fill="${R}"/><rect x="4" y="48" width="22" height="16" fill="${R}"/><rect x="46" y="28" width="22" height="16" fill="${B}"/><path d="M26 16H36V36H46M26 56H36V36" stroke="${P}" stroke-width="4" fill="none"/>`,
    mesh: `<path d="M8 60L36 8L64 60ZM22 34H50M36 8L22 34L36 60L50 34ZM8 60H64" stroke="${B}" stroke-width="4" fill="none"/><rect x="32" y="4" width="8" height="8" fill="${P}"/>`,
    sphere: `<circle cx="36" cy="36" r="28" fill="${R}"/><ellipse cx="36" cy="36" rx="12" ry="28" stroke="${B}" stroke-width="4" fill="none"/><path d="M8 36H64M14 20H58M14 52H58" stroke="${B}" stroke-width="4"/>`,
    board: `<rect x="4" y="8" width="64" height="56" fill="#1a1311" stroke="${B}" stroke-width="4"/><rect x="10" y="16" width="14" height="10" fill="${R}"/><rect x="10" y="30" width="14" height="10" fill="${R}"/><rect x="29" y="16" width="14" height="10" fill="${B}"/><rect x="48" y="16" width="14" height="10" fill="${P}"/><rect x="48" y="30" width="14" height="10" fill="${P}"/>`,
    pages: `<rect x="18" y="4" width="44" height="54" fill="#8a3a15"/><rect x="10" y="12" width="44" height="56" fill="${B}"/><path d="M18 26H46M18 36H46M18 46H38" stroke="#2a1c17" stroke-width="4"/>`
  };
  const tools = [
    { n: 'Unity', g: 'Game engine, scripting in C#', i: 'cube' },
    { n: 'Unreal Engine', g: 'Game engine, Blueprint visual scripting', i: 'nodes' },
    { n: '3ds Max', g: 'Autodesk 3D modelling', i: 'mesh' },
    { n: 'Maya', g: 'Autodesk 3D modelling and animation', i: 'sphere' },
    { n: 'Jira', g: 'Atlassian task and sprint tracking', i: 'board' },
    { n: 'Confluence', g: 'Atlassian design docs and team wiki', i: 'pages' }
  ];
  $('#tools').innerHTML = tools.map((t, i) =>
    `<button class="tool" type="button" data-i="${i}"><svg viewBox="0 0 72 72" aria-hidden="true">${icons[t.i]}</svg><span><span class="slot">Slot ${i + 1}</span><b>${t.n}</b><small>${t.g}</small></span></button>`).join('');
  $('#slots').innerHTML = tools.map((t, i) =>
    `<button type="button" data-i="${i}" aria-label="Slot ${i + 1}: ${t.n}">${i + 1}</button>`).join('');
  const toolBtns = [...document.querySelectorAll('.tool')];
  const slotBtns = [...document.querySelectorAll('#slots button')];
  const equip = (i) => {
    toolBtns.forEach((b, j) => b.classList.toggle('on', j === i));
    slotBtns.forEach((b, j) => b.classList.toggle('on', j === i));
    say(`Picked up ${tools[i].n}`);
    beep(880, 0.06); setTimeout(() => beep(1320, 0.08), 70);
  };
  toolBtns.forEach((b, i) => b.addEventListener('click', () => equip(i)));
  slotBtns.forEach((b, i) => b.addEventListener('click', () => equip(i)));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= tools.length) equip(n - 1);
  });

  /* ---------- course progress, worked out from today's date ---------- */
  const now = new Date();
  const start = new Date(2025, 8, 1), end = new Date(2029, 5, 30);
  const year = Math.min(4, Math.max(1, Math.floor((now - start) / 3.15576e10) + 1));
  const done = now >= end;
  $('#yearOf').textContent = done ? 'Graduated 2029' : `Year ${year} of 4`;
  $('#bcuNote').textContent = done ? 'Completed' : `In progress, year ${year} of 4`;

  const span = [2019, 2029], total = span[1] - span[0];
  const segs = [
    { a: 2019, b: 2023, l: 'High school' },
    { a: 2023, b: 2025, l: 'College' },
    { a: 2025, b: 2029, l: 'BCU' }
  ];
  const nowYr = now.getFullYear() + now.getMonth() / 12;
  const herePct = Math.min(100, Math.max(0, (nowYr - span[0]) / total * 100));
  $('#track').innerHTML = segs.map((s, i) =>
    `<div class="seg s${i}" style="width:${(s.b - s.a) / total * 100}%"><span class="lbl">${s.l}</span></div>`).join('') +
    `<div class="here" style="left:calc(${herePct}% - 2px)"><span>Now</span></div>`;
  $('#track').insertAdjacentHTML('afterend', `<div class="years"><span>2019</span><span>2023</span><span>2025</span><span>2029</span></div>`);

  /* ---------- level tracking for the HUD and the end screen ---------- */
  const seen = new Set();
  const hudLvl = $('#hudLvl');
  const t0 = Date.now();
  let secrets = 0;
  const tally = () => {
    $('#tLevels').textContent = `${seen.size} / ${levels.length}`;
    $('#tSecrets').textContent = `${secrets} / 1`;
    const s = Math.round((Date.now() - t0) / 1000);
    $('#tTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const watch = [document.querySelector('.hero'), ...levels, $('#complete')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains('hero')) { hudLvl.textContent = 'Title screen'; return; }
      hudLvl.textContent = el.dataset.name;
      const i = levels.indexOf(el);
      if (i >= 0 && !seen.has(i)) { seen.add(i); links[i].classList.add('seen'); say(`Entered ${el.dataset.name}`); }
      if (el.id === 'complete') { tally(); beep(523, 0.1); setTimeout(() => beep(784, 0.18), 120); }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  watch.forEach((el) => io.observe(el));
  setInterval(tally, 1000);

  /* ---------- the secret wall ---------- */
  const wall = $('#wall');
  wall.addEventListener('click', () => {
    if (wall.classList.contains('open')) return;
    wall.classList.add('open');
    wall.setAttribute('aria-label', 'Secret area found');
    secrets = 1; tally();
    say('A secret is revealed');
    [440, 554, 659, 880].forEach((f, i) => setTimeout(() => beep(f, 0.1), i * 90));
  });

  /* ---------- copy email ---------- */
  $('#copy').addEventListener('click', async () => {
    const addr = $('#email').textContent.trim();
    try { await navigator.clipboard.writeText(addr); $('#copyMsg').textContent = 'Address copied.'; say('Address copied'); }
    catch (err) { $('#copyMsg').textContent = 'Copy was blocked by the browser. Select the address above instead.'; }
  });
}
