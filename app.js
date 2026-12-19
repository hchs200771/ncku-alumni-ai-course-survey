(function () {
  'use strict';

  const config = window.SURVEY_CONFIG;
  const ART = window.SURVEY_ART || {};
  const STORAGE_KEY = 'ncku-ai-survey:v1';
  const AUTO_MS = 350;   // 點選單選／量表後自動下一題的延遲
  const LOCK_MS = 300;   // 換頁後短暫擋掉連點，避免誤選到下一題
  const previewMode = !config.formActionUrl;

  // 把 section 標記攤平成每題的 sectionName，只留下有 key 的題目
  const questions = [];
  let currentSection = '';
  window.SURVEY_QUESTIONS.forEach((item) => {
    if (item.section) currentSection = item.section;
    else questions.push(Object.assign({}, item, { sectionName: currentSection }));
  });
  const TOTAL = questions.length;

  const $ = (id) => document.getElementById(id);
  const welcome = $('welcome');
  const thanks = $('thanks');
  const form = $('survey');
  const qpage = $('qpage');
  const topbar = $('topbar');
  const progress = $('progress');
  const bar = $('bar');
  const sectionName = $('section-name');
  const count = $('count');
  const nav = $('nav');
  const prevBtn = $('prev');
  const nextBtn = $('next');
  const status = $('status');

  // step：-1 開場，0..TOTAL-1 題目，TOTAL 感謝頁
  let step = -1;
  let dir = 1;
  const answers = {};   // key -> 字串陣列（文字題為單一元素）
  let timer = null;
  let lastPd = null;        // 最近一次 pointerdown：位置與所在按鈕
  let lastNav = null;       // 最近一次由指標觸發的換頁
  let suppressClick = false;
  let inputMode = 'key';
  let submitting = false;

  if (previewMode) $('preview-banner').hidden = false;
  progress.setAttribute('aria-valuemax', String(TOTAL));
  $('art-welcome').innerHTML = ART.welcome || '';
  $('art-thanks').innerHTML = ART.thanks || '';

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach((c) => node.appendChild(c));
    return node;
  }

  // ---- sessionStorage（可能被瀏覽器封鎖，一律 try/catch）----
  function save() {
    if (step >= TOTAL) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, step })); } catch (e) { /* 忽略 */ }
  }
  function clearSaved() {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* 忽略 */ }
  }
  function load() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      if (data.answers && typeof data.answers === 'object') {
        questions.forEach((q) => {
          const v = data.answers[q.key];
          if (Array.isArray(v)) answers[q.key] = v.filter((x) => typeof x === 'string');
          const o = data.answers[otherKey(q)];
          if (q.other && Array.isArray(o)) answers[otherKey(q)] = o.filter((x) => typeof x === 'string');
        });
      }
      if (Number.isInteger(data.step) && data.step >= -1 && data.step < TOTAL) step = data.step;
    } catch (e) { /* 忽略 */ }
  }

  // ---- 答案 ----
  function valuesOf(key) {
    return (answers[key] || []).map((v) => v.trim()).filter(Boolean);
  }

  function otherKey(q) { return q.key + '-other'; }
  function otherChosen(q) { return Boolean(q.other) && valuesOf(q.key).indexOf(q.other) !== -1; }

  // 回傳錯誤訊息；空字串代表可以繼續
  function problemOf(q) {
    if (q.required && valuesOf(q.key).length === 0) return '這題必填';
    if (otherChosen(q) && valuesOf(otherKey(q)).length === 0) return '請寫下你想做的東西';
    return '';
  }

  function collect(q) {
    const inputs = Array.from(qpage.querySelectorAll('[name="' + q.key + '"]'));
    if (q.type === 'text' || q.type === 'paragraph') {
      answers[q.key] = inputs.length ? [inputs[0].value] : [];
    } else {
      answers[q.key] = inputs.filter((i) => i.checked).map((i) => i.value);
    }
    const other = qpage.querySelector('.other-input');
    if (other) {
      answers[otherKey(q)] = [other.value];
      other.hidden = !otherChosen(q);
    }
    save();
  }

  // ---- 畫面 ----
  function buildOptions(q, values, variant) {
    const isCheckbox = q.type === 'checkbox';
    const saved = answers[q.key] || [];
    const group = el('div', {
      class: 'options ' + variant + (isCheckbox ? ' multi' : ''),
      role: isCheckbox ? 'group' : 'radiogroup',
      'aria-labelledby': q.key + '-title',
    });
    values.forEach((value, i) => {
      const id = q.key + '-' + i;
      const input = el('input', { type: isCheckbox ? 'checkbox' : 'radio', id, name: q.key, value: String(value) });
      input.checked = saved.indexOf(String(value)) !== -1;
      const kids = [input];
      if (variant.indexOf('scale') === -1) kids.push(el('span', { class: 'mark', 'aria-hidden': 'true' }));
      kids.push(el('span', { class: 'label-text', text: String(value) }));
      group.appendChild(el('label', { class: 'option', for: id }, kids));
    });
    return group;
  }

  function buildPage(q) {
    const titleId = q.key + '-title';
    const saved = answers[q.key] || [];
    const title = el('h2', { class: 'q-title', id: titleId, tabindex: '-1', text: q.title });
    if (q.required) {
      title.appendChild(el('span', { class: 'req', 'aria-hidden': 'true', text: ' *' }));
      title.appendChild(el('span', { class: 'sr', text: '（必填）' }));
    }
    const card = el('div', { class: 'card' }, [title]);
    if (q.help) card.appendChild(el('p', { class: 'help', text: q.help }));
    if (q.type === 'checkbox' && q.options.length > 1) card.appendChild(el('p', { class: 'hint', text: '可複選' }));

    switch (q.type) {
      case 'text': {
        const input = el('input', {
          type: 'text', name: q.key, 'aria-labelledby': titleId, placeholder: q.placeholder,
          'aria-required': q.required ? 'true' : false, autocomplete: q.key === 'name' ? 'name' : 'off',
          enterkeyhint: 'next',
        });
        input.value = saved[0] || '';
        card.appendChild(input);
        break;
      }
      case 'paragraph': {
        const ta = el('textarea', { name: q.key, rows: 4, 'aria-labelledby': titleId, placeholder: q.placeholder });
        ta.value = saved[0] || '';
        card.appendChild(ta);
        break;
      }
      case 'choice':
      case 'checkbox': {
        const group = buildOptions(q, q.options, 'stack');
        card.appendChild(group);
        if (q.other) {
          const other = el('input', {
            type: 'text', class: 'other-input', name: otherKey(q), 'aria-label': q.other,
            placeholder: '寫下你想做的東西', autocomplete: 'off', enterkeyhint: 'next',
          });
          other.value = (answers[otherKey(q)] || [])[0] || '';
          other.hidden = !otherChosen(q);
          group.children[q.options.indexOf(q.other)].after(other);   // 緊接在「其他」下面
        }
        break;
      }
      case 'scale':
      case 'nps': {
        const min = q.type === 'nps' ? 0 : 1;
        const max = q.type === 'nps' ? 10 : 5;
        const values = [];
        for (let v = min; v <= max; v++) values.push(v);
        card.appendChild(buildOptions(q, values, 'scale' + (q.type === 'nps' ? ' nps' : '')));
        card.appendChild(el('div', { class: 'scale-labels' }, [
          el('span', { text: q.low || '完全不可能' }),
          el('span', { text: q.high || '一定會推薦' }),
        ]));
        break;
      }
    }
    card.appendChild(el('p', { class: 'error', 'aria-live': 'polite' }));

    const art = el('div', { class: 'art', 'aria-hidden': 'true' });
    art.innerHTML = ART[q.key] || '';
    return el('div', { class: 'page ' + (dir >= 0 ? 'enter-fwd' : 'enter-back') }, [art, card]);
  }

  function showError(msg) {
    const card = qpage.querySelector('.card');
    if (!card) return;
    card.classList.add('invalid');
    card.querySelector('.error').textContent = msg;
  }
  function clearError() {
    const card = qpage.querySelector('.card');
    if (!card) return;
    card.classList.remove('invalid');
    card.querySelector('.error').textContent = '';
  }

  function replay(node) {
    node.classList.remove('enter-fwd', 'enter-back');
    void node.offsetWidth;
    node.classList.add(dir >= 0 ? 'enter-fwd' : 'enter-back');
  }

  function updateNav() {
    const q = questions[step];
    const last = step === TOTAL - 1;
    let label = '下一題';
    if (submitting) label = '送出中…';
    else if (last) label = '送出問卷';
    else if (q && !q.required && valuesOf(q.key).length === 0) label = '略過';
    nextBtn.textContent = label;
    nextBtn.disabled = submitting;
    prevBtn.disabled = submitting;
    qpage.querySelectorAll('input, textarea').forEach((i) => { i.disabled = submitting; });
  }

  function render(focus) {
    const onQ = step >= 0 && step < TOTAL;
    welcome.hidden = step !== -1;
    thanks.hidden = step !== TOTAL;
    qpage.hidden = !onQ;
    topbar.hidden = !onQ;
    nav.hidden = !onQ;

    let target = null;
    if (onQ) {
      const q = questions[step];
      qpage.replaceChildren(buildPage(q));
      const n = step + 1;
      progress.setAttribute('aria-valuenow', String(n));
      progress.setAttribute('aria-valuetext', n + ' / ' + TOTAL);
      bar.style.width = (n / TOTAL * 100) + '%';
      count.textContent = n + ' / ' + TOTAL;
      sectionName.textContent = q.sectionName;
      updateNav();
      target = qpage.querySelector('.q-title');
    } else if (step === -1) {
      replay(welcome);
      target = $('welcome-title');
    } else {
      replay(thanks);
      target = $('thanks-title');
    }
    if (focus) {
      window.scrollTo(0, 0);
      if (target) target.focus({ preventScroll: true });
    }
  }

  // ---- 導覽 ----
  function cancelTimer() {
    if (timer !== null) { clearTimeout(timer); timer = null; }
  }

  function go(n) {
    cancelTimer();
    dir = n >= step ? 1 : -1;
    step = n;
    // 記下觸發換頁的指標位置／按鈕，供防連點比對（鍵盤操作不記）
    lastNav = inputMode === 'pointer' && lastPd ? { t: Date.now(), x: lastPd.x, y: lastPd.y, btn: lastPd.btn } : null;
    status.textContent = '';
    save();
    render(true);
  }

  function next() {
    cancelTimer();
    if (submitting) return;
    if (step === -1) { go(0); return; }
    const q = questions[step];
    if (!q) return;
    const problem = problemOf(q);
    if (problem) {
      showError(problem);
      if (otherChosen(q)) qpage.querySelector('.other-input').focus();
      return;
    }
    if (step === TOTAL - 1) { submit(); return; }
    go(step + 1);
  }

  function prev() {
    cancelTimer();
    if (submitting) return;
    if (step >= 0) go(step - 1);
  }

  function scheduleAdvance() {
    cancelTimer();
    const scheduledStep = step;
    timer = setTimeout(() => {
      timer = null;
      if (step !== scheduledStep || submitting) return;
      if (valuesOf(questions[scheduledStep].key).length === 0) return;
      go(scheduledStep + 1);
    }, AUTO_MS);
  }

  async function submit() {
    if (submitting) return;
    for (let i = 0; i < TOTAL; i++) {
      const problem = problemOf(questions[i]);
      if (problem) {
        if (i !== step) go(i);
        showError(problem);
        return;
      }
    }

    const body = new URLSearchParams();
    questions.forEach((q) => {
      const entry = config.entries[q.key];
      valuesOf(q.key).forEach((v) => {
        // Google 表單的「其他」要用固定值送出，文字另外放在 other_option_response
        if (q.other && v === q.other) {
          body.append(entry || q.key, '__other_option__');
          body.append((entry || q.key) + '.other_option_response', valuesOf(otherKey(q))[0]);
        } else {
          body.append(entry || q.key, v);
        }
      });
    });

    submitting = true;
    status.textContent = '';
    updateNav();
    try {
      if (previewMode) {
        console.log('[preview] 將送出的資料：', Object.fromEntries(body));
      } else {
        // Google 表單不回 CORS 標頭，只能用 no-cors 送出，無法讀到回應內容。
        await fetch(config.formActionUrl, { method: 'POST', mode: 'no-cors', body });
      }
      submitting = false;
      cancelTimer();
      dir = 1;
      step = TOTAL;
      clearSaved();
      render(true);
    } catch (err) {
      console.error(err);
      submitting = false;
      status.textContent = '送出失敗，請檢查網路後再試一次。';
      updateNav();
    }
  }

  // ---- 事件 ----
  // 分辨滑鼠／觸控與鍵盤：方向鍵改選單選項時不可自動前進
  // 防連點：只擋「換頁後 LOCK_MS 內、同位置或同一按鈕」的連續指標操作，其他操作不受影響
  document.addEventListener('pointerdown', (e) => {
    inputMode = 'pointer';
    const b = e.target instanceof Element ? e.target.closest('#prev, #next') : null;
    const pd = { x: e.clientX, y: e.clientY, btn: b ? b.id : null };
    suppressClick = !!lastNav && e.timeStamp !== undefined && Date.now() - lastNav.t < LOCK_MS &&
      ((pd.btn !== null && pd.btn === lastNav.btn) ||
       (Math.abs(pd.x - lastNav.x) <= 12 && Math.abs(pd.y - lastNav.y) <= 12));
    lastPd = pd;
  }, true);
  document.addEventListener('click', (e) => {
    const block = suppressClick && e.detail > 0;
    suppressClick = false;
    if (block) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // 鍵盤操作：取消已排定的自動前進，且不受防連點影響
  document.addEventListener('keydown', (e) => {
    inputMode = 'key';
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    cancelTimer();
  }, true);

  $('start').addEventListener('click', () => go(0));
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);
  form.addEventListener('submit', (e) => e.preventDefault());

  qpage.addEventListener('input', (e) => {
    const t = e.target;
    const q = questions[step];
    if (!q || !(t.matches('input[type="text"], textarea'))) return;
    collect(q);
    clearError();
    updateNav();
  });

  qpage.addEventListener('change', (e) => {
    const t = e.target;
    const q = questions[step];
    if (!q || !(t instanceof HTMLInputElement) || (t.type !== 'radio' && t.type !== 'checkbox')) return;
    collect(q);
    clearError();
    updateNav();
    if (inputMode === 'pointer' && t.value === q.other) qpage.querySelector('.other-input').focus();
  });

  // click 涵蓋點 label（瀏覽器會對 input 補發 click）；鍵盤操作時 inputMode 為 key，不自動前進
  qpage.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || t.type !== 'radio') return;
    if (inputMode !== 'pointer' || step >= TOTAL - 1) return;
    // 選「其他」要留在這頁填文字
    if (t.value === questions[step].other) { cancelTimer(); return; }
    scheduleAdvance();
  });

  qpage.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (!e.target.matches('input[type="text"]')) return;
    if (e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    next();
  });

  load();
  render(false);
})();
