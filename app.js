(function () {
  'use strict';

  const config = window.SURVEY_CONFIG;
  const questions = window.SURVEY_QUESTIONS;
  const form = document.getElementById('survey');
  const thanks = document.getElementById('thanks');
  const previewMode = !config.formActionUrl;

  if (previewMode) document.getElementById('preview-banner').hidden = false;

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

  function optionList(q, values, labelFor, variant) {
    const wrap = el('div', { class: 'options ' + variant, role: q.type === 'checkbox' ? 'group' : 'radiogroup' });
    values.forEach((value, i) => {
      const id = q.key + '-' + i;
      const input = el('input', {
        type: q.type === 'checkbox' ? 'checkbox' : 'radio',
        id, name: q.key, value: String(value),
      });
      wrap.appendChild(el('label', { class: 'option', for: id }, [input, el('span', { text: labelFor(value) })]));
    });
    return wrap;
  }

  function renderQuestion(q) {
    const titleId = q.key + '-title';
    const field = el('fieldset', { class: 'field', 'data-key': q.key, 'aria-labelledby': titleId });
    const legend = el('legend', { id: titleId, class: 'q-title', text: q.title });
    if (q.required) legend.appendChild(el('span', { class: 'req', 'aria-hidden': 'true', text: ' *' }));
    field.appendChild(legend);
    if (q.help) field.appendChild(el('p', { class: 'help', text: q.help }));

    switch (q.type) {
      case 'text':
        field.appendChild(el('input', {
          type: 'text', name: q.key, 'aria-labelledby': titleId,
          placeholder: q.placeholder, required: q.required, autocomplete: q.key === 'name' ? 'name' : 'off',
        }));
        break;
      case 'paragraph':
        field.appendChild(el('textarea', { name: q.key, rows: 4, 'aria-labelledby': titleId, placeholder: q.placeholder }));
        break;
      case 'choice':
      case 'checkbox':
        field.appendChild(optionList(q, q.options, (v) => v, q.type === 'checkbox' ? 'stack consent' : 'stack'));
        break;
      case 'scale':
      case 'nps': {
        const min = q.type === 'nps' ? 0 : 1;
        const max = q.type === 'nps' ? 10 : 5;
        const values = [];
        for (let v = min; v <= max; v++) values.push(v);
        field.appendChild(optionList(q, values, String, 'scale' + (q.type === 'nps' ? ' nps' : '')));
        field.appendChild(el('div', { class: 'scale-labels' }, [
          el('span', { text: q.low || '完全不可能' }),
          el('span', { text: q.high || '一定會推薦' }),
        ]));
        break;
      }
    }
    field.appendChild(el('p', { class: 'error', 'aria-live': 'polite' }));
    return field;
  }

  questions.forEach((q) => {
    form.appendChild(q.section ? el('h2', { class: 'section', text: q.section }) : renderQuestion(q));
  });

  const status = el('p', { class: 'status', 'aria-live': 'polite' });
  const submitBtn = el('button', { type: 'submit', class: 'submit', text: '送出問卷' });
  form.appendChild(el('div', { class: 'actions' }, [submitBtn, status]));

  function valuesOf(key) {
    return Array.from(form.querySelectorAll('[name="' + key + '"]'))
      .filter((input) => (input.type === 'radio' || input.type === 'checkbox') ? input.checked : true)
      .map((input) => input.value.trim())
      .filter(Boolean);
  }

  function validate() {
    let firstInvalid = null;
    questions.filter((q) => q.key).forEach((q) => {
      const field = form.querySelector('[data-key="' + q.key + '"]');
      const missing = q.required && valuesOf(q.key).length === 0;
      field.classList.toggle('invalid', missing);
      field.querySelector('.error').textContent = missing ? '這題必填' : '';
      if (missing && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = firstInvalid.querySelector('input, textarea');
      if (input) input.focus({ preventScroll: true });
    }
    return !firstInvalid;
  }

  form.addEventListener('change', (e) => {
    const field = e.target.closest('.field');
    if (field && field.classList.contains('invalid')) {
      field.classList.remove('invalid');
      field.querySelector('.error').textContent = '';
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    if (!validate()) return;

    const body = new URLSearchParams();
    questions.filter((q) => q.key).forEach((q) => {
      const entry = config.entries[q.key];
      valuesOf(q.key).forEach((v) => body.append(entry || q.key, v));
    });

    submitBtn.disabled = true;
    submitBtn.textContent = '送出中…';
    try {
      if (previewMode) {
        console.log('[preview] 將送出的資料：', Object.fromEntries(body));
      } else {
        // Google 表單不回 CORS 標頭，只能用 no-cors 送出，無法讀到回應內容。
        await fetch(config.formActionUrl, { method: 'POST', mode: 'no-cors', body });
      }
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      status.textContent = '送出失敗，請檢查網路後再試一次。';
      submitBtn.disabled = false;
      submitBtn.textContent = '送出問卷';
    }
  });
})();
