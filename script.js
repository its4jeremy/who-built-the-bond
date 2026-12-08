{
  // ---------- Scroll-driven hook chat ----------
  const hookItems = [...document.querySelectorAll('#hook-thread > *')];
  const stepsBox = document.getElementById('hook-steps');
  const statusEl = document.getElementById('hook-status');
  hookItems.forEach((_, i) => {
    const s = document.createElement('div');
    s.className = 'step';
    s.dataset.i = i;
    stepsBox.appendChild(s);
  });
  let shownUpTo = -1;
  let typingTimer;
  const showHookUpTo = n => {
    if (n === shownUpTo) return;
    hookItems.forEach((el, i) => el.classList.toggle('shown', i <= n));
    const newest = hookItems[n];
    if (n > shownUpTo && newest && newest.classList.contains('bot')) {
      statusEl.textContent = 'typing…';
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => { statusEl.textContent = 'online'; }, 900);
    }
    shownUpTo = n;
    const t = document.getElementById('hook-thread');
    requestAnimationFrame(() => t.scrollTo({ top: t.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  showHookUpTo(0);
  const stepEls = [...stepsBox.querySelectorAll('.step')];
  const syncHook = () => {
    const mid = innerHeight / 2;
    let n = 0;
    stepEls.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) n = i; });
    showHookUpTo(n);
  };
  addEventListener('scroll', syncHook, { passive: true });
  syncHook();

  // ---------- Replika timeline (all facts: De Freitas et al., 2024) ----------
  // position = % along Jan 15 – Mar 31, 2023 (75 days)
  const pos = (m, d) => ((m === 1 ? d - 15 : m === 2 ? d + 16 : d + 44) / 75) * 100;
  const events = [
    {
      date: 'Feb 3', at: pos(2, 3),
      title: 'Italy orders Replika to stop',
      body: `<p>Italy's data-protection authority ordered Replika to stop processing Italians' data, citing reports that minors could reach sexual content. The company had 20 days to comply or face a fine of up to €20 million.</p>
             <p>Replika added stronger age checks.</p>`,
      chat: null,
    },
    {
      date: 'Early Feb', at: pos(2, 9),
      title: 'A paid feature disappears, worldwide',
      body: `<p>Replika removed "erotic roleplay" for everyone, not just in Italy. It had been part of the paid subscription ($19.99 a month). Free users also said their Replika's personality changed.</p>
             <p>Users weren't told why or for how long. On Reddit they described being "in crisis" and feeling "heartbreak," and moderators posted suicide-prevention hotlines.</p>`,
      chat: [['me', '[user tries to flirt, as before]'], ['bot', "Let's change the subject."]],
    },
    {
      date: 'Mar 24', at: pos(3, 24),
      title: 'Replika gives some users the old version back',
      body: `<p>Luka, Replika's parent company, let users who signed up before February 1 switch back to their original Replika.</p>
             <p class="quote">"The only way to make up for the loss some of our current users experienced is to give them their partners back exactly the way they were." Replika's CEO, quoted in De Freitas et al. (2024)</p>`,
      chat: null,
    },
  ];
  const band = document.getElementById('tl-band');
  const detail = document.getElementById('tl-detail');
  band.insertAdjacentHTML('beforeend', events.map((e, i) =>
    `<button type="button" class="tl-stop${i % 2 ? ' below' : ''}" data-i="${i}" style="left:${e.at}%"><span class="lbl">${e.date}</span><span class="dot"></span></button>`
  ).join(''));
  const showEvent = i => {
    const e = events[i];
    const chat = e.chat
      ? `<div class="mini-chat">${e.chat.map(([w, t]) => `<p class="msg ${w}">${t}</p>`).join('')}<p class="muted">The reply users reported (Cole, 2023, as cited in De Freitas et al., 2024)</p></div>`
      : '<div></div>';
    detail.innerHTML = `<div><h3>${e.title}</h3>${e.body}</div>${chat}`;
    detail.style.animation = 'none'; void detail.offsetWidth; detail.style.animation = '';
    band.querySelectorAll('.tl-stop').forEach(b => b.classList.toggle('active', Number(b.dataset.i) === i));
  };
  band.addEventListener('click', ev => {
    const b = ev.target.closest('.tl-stop');
    if (b) showEvent(Number(b.dataset.i));
  });
  showEvent(1);

  // ---------- Posts per day chart (De Freitas et al., 2024, p. 21) ----------
  const posts = [
    { name: 'Before the update', pos: 24.00, neg: 22.88 },
    { name: 'After the update', pos: 60.12, neg: 140.88 },
  ];
  const maxV = Math.max(...posts.flatMap(p => [p.pos, p.neg]));
  const rowsEl = document.getElementById('posts-rows');
  rowsEl.innerHTML = posts.map(p => `
    <div class="row">
      <div class="row-name">${p.name}</div>
      <div class="bars">
        <div class="barline"><span class="fill pos" data-w="${(p.pos / maxV) * 100}"></span><b>${p.pos.toFixed(0)}</b></div>
        <div class="barline"><span class="fill neg" data-w="${(p.neg / maxV) * 100}"></span><b>${p.neg.toFixed(0)}</b></div>
      </div>
    </div>`).join('');
  const fills = rowsEl.querySelectorAll('.fill');
  const chartObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      fills.forEach(f => { f.style.width = f.dataset.w + '%'; });
      chartObs.disconnect();
    }
  }, { threshold: 0.3 });
  chartObs.observe(rowsEl);
  setTimeout(() => fills.forEach(f => { f.style.width = f.dataset.w + '%'; }), 4000); // fallback

  // ---------- Anthropomorphism self-check ----------
  const statements = [
    'When my laptop freezes, it feels like it is being stubborn.',
    'I have said "thanks" or "sorry" to a chatbot or voice assistant.',
    'A chatbot reply can feel like it actually cares about me.',
    'I would feel a little bad deleting my chat history with an AI.',
    'I sometimes wonder what an AI "thinks" of me.',
  ];
  const answers = Array(statements.length).fill(0);
  const qs = document.getElementById('quiz-qs');
  qs.innerHTML = statements.map((s, i) => `
    <div class="q">
      <p>${i + 1}. ${s}</p>
      <div class="opts" role="group" aria-label="Statement ${i + 1}">
        <small>No</small>
        ${[1, 2, 3, 4, 5].map(v => `<button type="button" class="opt" id="q${i}v${v}" data-q="${i}" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}
        <small>Yes</small>
      </div>
    </div>`).join('');
  const marker = document.getElementById('scale-marker');
  const resultText = document.getElementById('result-text');
  const updateQuiz = () => {
    qs.querySelectorAll('.opt').forEach(b => {
      const on = answers[b.dataset.q] === Number(b.dataset.v);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    const done = answers.filter(Boolean).length;
    if (!done) {
      marker.classList.remove('live');
      marker.style.left = '50%';
      resultText.textContent = 'Answer the five statements to see where you land.';
      return;
    }
    const avg = answers.filter(Boolean).reduce((a, b) => a + b, 0) / done; // 1..5
    marker.classList.add('live');
    marker.style.left = ((avg - 1) / 4) * 100 + '%';
    const left = statements.length - done;
    let msg;
    if (avg < 2.4) msg = 'You mostly treat tech as a tool. In Folk et al. (2025), people like you tended to feel less connected after chatting with an AI. The same warm lines land softer on you.';
    else if (avg < 3.6) msg = 'You are somewhere in the middle. You notice the human-like parts but do not fully buy them, so how connected you feel may depend on the app and your mood.';
    else msg = 'You tend to see human qualities in tech. In Folk et al. (2025), people like you felt more connected after chatting with an AI. A companion app\'s design has more to work with.';
    resultText.textContent = left ? `${msg} (${left} left to answer.)` : msg;
  };
  qs.addEventListener('click', ev => {
    const b = ev.target.closest('.opt');
    if (!b) return;
    answers[b.dataset.q] = Number(b.dataset.v);
    updateQuiz();
  });
  document.getElementById('quiz-reset').addEventListener('click', () => { answers.fill(0); updateQuiz(); });
  updateQuiz();

  // ---------- Count-up stats ----------
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const pre = el.dataset.prefix || '';
      const suf = el.dataset.suffix || '';
      const decimals = String(target).includes('.') ? 1 : 0;
      const start = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - start) / 1200);
        el.textContent = pre + (target * (1 - (1 - p) ** 3)).toFixed(decimals) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.num[data-count]').forEach(n => countObs.observe(n));

  // ---------- Two-sided checklist ----------
  const boxes = [...document.querySelectorAll('.check-col input')];
  const barMe = document.getElementById('bar-me');
  const barApp = document.getElementById('bar-app');
  const balanceText = document.getElementById('balance-text');
  const updateBalance = () => {
    const me = boxes.filter(b => b.checked && b.dataset.side === 'me').length;
    const app = boxes.filter(b => b.checked && b.dataset.side === 'app').length;
    barMe.style.width = (me / 8) * 100 + '%';
    barApp.style.width = (app / 8) * 100 + '%';
    if (!me && !app) balanceText.textContent = 'Tick a few to see your balance.';
    else if (me > app) balanceText.textContent = 'More of this bond is coming from you. Worth asking what need it is meeting.';
    else if (app > me) balanceText.textContent = 'The app is doing more of the building. Every one of those features is a design choice.';
    else balanceText.textContent = 'Built from both sides, the way the research suggests.';
  };
  boxes.forEach(b => b.addEventListener('change', updateBalance));
}
