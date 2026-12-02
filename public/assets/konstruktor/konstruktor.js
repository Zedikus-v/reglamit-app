(function () {
  var METRIKA = 114348584;
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
  var STORAGE_KEY = 'reglamit_konstruktor_utm';
  var started = false;
  var formOpened = false;
  var deeplinkSent = false;
  var data = null;
  var state = { s: '', i: '', p: '', io: '', from: '' };
  var view = 1;
  var pushing = false;

  function goal(name, params) {
    if (typeof window.ym === 'function') {
      try { window.ym(METRIKA, 'reachGoal', name, params || {}); } catch (err) {}
    }
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollTo(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function focusEl(el) {
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function qs() {
    return new URLSearchParams(window.location.search);
  }

  function rememberUtm() {
    var current = qs();
    var found = false;
    var pack = {};
    UTM_KEYS.forEach(function (key) {
      if (current.get(key)) { pack[key] = current.get(key); found = true; }
    });
    if (!found) return;
    try {
      var prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (prev && prev.savedAt && Date.now() - prev.savedAt < 30 * 24 * 60 * 60 * 1000) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), values: pack }));
    } catch (err) {}
  }

  function storedUtm() {
    try {
      var prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!prev || !prev.savedAt || Date.now() - prev.savedAt > 30 * 24 * 60 * 60 * 1000) return {};
      return prev.values || {};
    } catch (err) { return {}; }
  }

  function readAddress() {
    var current = qs();
    var next = { s: '', i: '', p: '', io: '', from: current.get('from') || '' };
    var slug = current.get('s') || '';
    var industry = current.get('i') || '';
    var process = current.get('p') || '';
    if (KonstruktorResolve.bySlug(data.situations, slug)) next.s = KonstruktorResolve.bySlug(data.situations, slug).slug;
    if (industry === 'other' || KonstruktorResolve.byId(data.industries, industry)) next.i = industry === 'other' ? 'other' : industry;
    if (KonstruktorResolve.byId(data.processes, process)) next.p = process;
    next.io = next.i === 'other' ? (current.get('io') || '').slice(0, 80) : '';
    return next;
  }

  function writeAddress(replace) {
    var current = qs();
    var next = new URLSearchParams();
    UTM_KEYS.forEach(function (key) {
      if (current.get(key)) next.set(key, current.get(key));
    });
    if (state.s) next.set('s', state.s);
    if (state.i) next.set('i', state.i);
    if (state.i === 'other' && state.io) next.set('io', state.io);
    if (state.p) next.set('p', state.p);
    if (state.from) next.set('from', state.from);
    var query = next.toString();
    var url = window.location.pathname + (query ? '?' + query : '');
    pushing = true;
    if (replace) history.replaceState({ view: view }, '', url);
    else history.pushState({ view: view }, '', url);
    pushing = false;
  }

  function shareUrl() {
    var next = new URLSearchParams();
    if (state.s) next.set('s', state.s);
    if (state.i) next.set('i', state.i);
    if (state.i === 'other' && state.io) next.set('io', state.io);
    if (state.p) next.set('p', state.p);
    next.set('from', 'share');
    return window.location.origin + window.location.pathname + '?' + next.toString();
  }

  function complete() {
    return !!(state.s && state.i && state.p && KonstruktorResolve.resolve(data, state.s, state.i, state.p, state.io));
  }

  function syncRadios() {
    document.querySelectorAll('input[name="situation"]').forEach(function (input) { input.checked = input.value === state.s; });
    document.querySelectorAll('input[name="industry"]').forEach(function (input) { input.checked = input.value === state.i; });
    document.querySelectorAll('input[name="process"]').forEach(function (input) { input.checked = input.value === state.p; });
    var io = document.getElementById('io-text');
    if (io) io.value = state.io || '';
    var panel = document.getElementById('io-panel');
    if (panel) panel.hidden = state.i !== 'other';
    markRecommended();
  }

  function markRecommended() {
    var industry = KonstruktorResolve.byId(data.industries, state.i);
    var ids = (industry && industry.recommended_process_ids) || [];
    document.querySelectorAll('[data-process]').forEach(function (card) {
      card.classList.toggle('is-rec', ids.indexOf(card.getAttribute('data-process')) !== -1);
    });
  }

  function pickText(kind) {
    if (kind === 1) {
      var sit = KonstruktorResolve.bySlug(data.situations, state.s);
      return sit ? sit.name : '';
    }
    if (kind === 2) {
      if (state.i === 'other') return state.io ? 'Другая отрасль: ' + state.io : 'Другая отрасль';
      var ind = KonstruktorResolve.byId(data.industries, state.i);
      return ind ? ind.short_name || ind.name : '';
    }
    var proc = KonstruktorResolve.byId(data.processes, state.p);
    return proc ? proc.name : '';
  }

  function paintProgress() {
    for (var step = 1; step <= 3; step++) {
      var item = document.querySelector('[data-progress="' + step + '"]');
      if (!item) continue;
      item.classList.toggle('is-current', view === step);
      item.classList.toggle('is-done', view !== step && !!pickText(step));
      var small = item.querySelector('small');
      if (small) small.textContent = pickText(step);
    }
    var label = document.getElementById('k-bar-label');
    if (label) label.textContent = view === 'result' ? 'Решение' : 'Шаг ' + view + ' из 3';
    var back = document.getElementById('k-back');
    var backBar = document.getElementById('k-back-bar');
    if (back) back.hidden = view === 1 || view === 'result';
    if (backBar) backBar.hidden = view === 1;
    var editing = document.getElementById('k-bar-edit');
    var resultBar = document.getElementById('k-bar-result');
    if (editing && resultBar) {
      var onResult = view === 'result';
      editing.hidden = onResult;
      resultBar.hidden = !onResult;
    }
  }

  function showView(nextView, options) {
    view = nextView;
    [1, 2, 3].forEach(function (step) {
      var node = document.getElementById('step-' + step);
      if (node) node.hidden = view !== step;
    });
    var result = document.getElementById('k-result');
    if (result) result.hidden = view !== 'result';
    paintProgress();
    if (!options || !options.silent) {
      var target = view === 'result' ? document.getElementById('k-result-title') : document.getElementById('step-' + view + '-title');
      scrollTo(document.getElementById(view === 'result' ? 'k-result' : 'k-wizard'));
      focusEl(target);
    }
  }

  function list(items) {
    return '<ul class="k-list">' + items.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('') + '</ul>';
  }

  function caseHref(item) {
    if (!item || !item.site_link || !item.site_link_confirmed) return '';
    if (item.site_link.indexOf('cases.html') === 0) return '../cases/' + item.site_link.slice('cases.html'.length);
    if (item.site_link.indexOf('industries.html') === 0) return '../industries/' + item.site_link.slice('industries.html'.length);
    return item.site_link;
  }

  function renderResult() {
    var result = KonstruktorResolve.resolve(data, state.s, state.i, state.p, state.io);
    var box = document.getElementById('k-result-body');
    var title = document.getElementById('k-result-title');
    var live = document.getElementById('k-live');
    if (!result || !box || !title) return null;
    title.textContent = 'Ваше решение: ' + result.title;
    if (live) live.textContent = title.textContent;
    var stages = result.stages.map(function (stage, index) {
      return '<div class="k-stage"><i>' + (index + 1) + '</i><div><b>' + esc(stage.name) + '</b><p class="k-muted">' + esc(stage.exit_criteria) + '</p></div></div>';
    }).join('');
    var notes = [];
    if (!result.industry) notes.push('Отраслевые детали обсудим на разборе.');
    if (result.specifics) notes.push(result.specifics);
    result.industryNotes.forEach(function (note) { notes.push(note); });
    if (result.extra) notes.push(result.extra);
    var caseHtml;
    if (result.caseItem) {
      var href = caseHref(result.caseItem);
      caseHtml = '<p><b>' + esc(result.caseItem.title) + '</b></p><p class="k-muted">' + esc(result.caseItem.text) + '</p>' +
        (href ? '<p class="mt-3"><a class="text-rblue font-semibold" href="' + esc(href) + '">Подробнее</a></p>' : '');
    } else {
      caseHtml = '<p class="k-muted">' + esc(result.noCaseText) + ' <a class="text-rblue font-semibold" href="../cases/">Кейсы</a></p>';
    }
    var chips = result.next.map(function (item) {
      if (item.process_id) return '<button type="button" data-next="' + esc(item.process_id) + '">' + esc(item.label) + '</button>';
      return '<span>' + esc(item.label) + '</span>';
    }).join('');
    var term = result.price.term ? '<p class="mt-2">' + esc(result.price.term) + '</p>' : '';
    var note = result.price.priceNote ? '<p class="mt-2">' + esc(result.price.priceNote) + '</p>' : '';
    var preset = result.preset ? '<div class="k-materials"><span class="k-badge">Типовой случай</span><p>' + esc(result.preset.solution) + '</p></div>' : '';
    box.innerHTML =
      '<p class="k-muted">Можно отправить коллеге: ссылка откроет это же решение.</p>' +
      preset +
      block('Что обычно мешает', '<p>' + esc(result.pain) + '</p>', false) +
      block('Рекомендуемые стадии', '<p class="k-muted">' + esc(result.stagesIntro) + '</p>' + stages, true) +
      block('Автоматизации и роботы', list(result.automations), false) +
      block('Скрипты и материалы', '<div class="k-materials"><span class="k-badge">' + esc(result.scriptsBadge) + '</span>' + list(result.materials) + '</div>', false) +
      block('Отчёты руководителю', list(result.reports) + '<p class="k-muted mt-2">' + esc(result.crossLayer) + '</p>', false) +
      block('Что учитываем в вашей отрасли', list(notes), false) +
      block('Что делаем в вашей ситуации', list(result.scope) + (result.note ? '<p class="mt-2">' + esc(result.note) + '</p>' : ''), false) +
      block('Близкий кейс', caseHtml, false) +
      block('Ориентир по цене', '<p class="k-price">' + esc(result.price.headline) + '</p><p class="k-disclaimer">' + esc(result.price.disclaimer) + '</p><p class="mt-3">' + esc(result.price.details) + '</p>' + term + note + list(result.terms), false) +
      block('Первый шаг', '<p>' + esc(result.firstStep) + '</p><p class="mt-4"><a class="btn btn-primary" href="#final">Записаться на бесплатный разбор 60 минут</a></p>', false) +
      block('Что получите', '<p>' + esc(result.result) + '</p>', false) +
      block('Что подключить следующим', '<div class="k-chips">' + chips + '</div>', false);
    box.querySelectorAll('[data-next]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.p = button.getAttribute('data-next');
        goal('konstr_next_process', { process: state.p });
        syncRadios();
        writeAddress(false);
        renderResult();
        paintSticky(resultTitle());
      });
    });
    if (window.matchMedia('(min-width: 1024px)').matches) {
      box.querySelectorAll('details').forEach(function (node) { node.open = true; });
    }
    paintSticky(result);
    paintChoice(result.title);
    return result;
  }

  function resultTitle() {
    var result = KonstruktorResolve.resolve(data, state.s, state.i, state.p, state.io);
    return result;
  }

  function block(title, html, open) {
    return '<details class="k-block"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="pb-4">' + html + '</div></details>';
  }

  function paintSticky(result) {
    var node = document.getElementById('k-sticky');
    if (!node || !result) return;
    node.innerHTML =
      '<p class="text-sm k-muted">Ваше сочетание</p><p class="mt-2 font-display font-bold">' + esc(result.title) + '</p>' +
      '<p class="k-price mt-4">' + esc(result.price.headline) + '</p><p class="k-disclaimer">' + esc(result.price.disclaimer) + '</p>' +
      '<a class="btn btn-primary w-full mt-5" href="#final">Записаться на разбор</a>' +
      '<div class="k-actions"><button type="button" class="btn btn-outline-dark" id="k-share">Поделиться ссылкой</button>' +
      '<button type="button" class="btn btn-outline-dark" id="k-print">Распечатать решение</button>' +
      '<a class="btn btn-outline-dark" href="#k-mail">Прислать на почту</a>' +
      '<button type="button" class="btn btn-outline-dark" id="k-edit">Изменить выбор</button></div>';
    bindShare(node.querySelector('#k-share'));
    var print = node.querySelector('#k-print');
    if (print) print.addEventListener('click', function () { window.print(); });
    var edit = node.querySelector('#k-edit');
    if (edit) edit.addEventListener('click', function () { showView(1); });
  }

  function paintChoice(title) {
    var node = document.getElementById('k-choice');
    if (!node) return;
    if (!title) {
      node.innerHTML = 'Выбор не сделан — обсудим на разборе';
      return;
    }
    node.innerHTML = esc(title) + ' <a href="#k-wizard">Изменить</a>';
  }

  function bindShare(button) {
    if (!button) return;
    button.addEventListener('click', share);
  }

  function share() {
    var url = shareUrl();
    var payload = { title: 'Решение в Битрикс24', url: url };
    if (navigator.share && window.matchMedia('(max-width: 1023px)').matches) {
      navigator.share(payload).then(function () { goal('konstr_share', { method: 'share' }); }).catch(function () {});
      return;
    }
    var done = function () {
      goal('konstr_share', { method: 'copy' });
      var note = document.getElementById('k-share-note');
      if (note) { note.hidden = false; note.textContent = 'Ссылка скопирована'; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done);
    else done();
  }

  function apply(replace) {
    syncRadios();
    if (complete() && view === 'result') {
      var result = renderResult();
      writeAddress(!!replace);
      if (result && !deeplinkSent && replace) {
        deeplinkSent = true;
        goal('konstr_deeplink', { situation: state.s, industry: state.i, process: state.p });
        goal('konstr_result_view', { situation: state.s, industry: state.i, process: state.p });
      }
      return;
    }
    writeAddress(!!replace);
    paintChoice('');
  }

  function choose(part, value) {
    if (!started) { started = true; goal('konstr_start'); }
    state[part] = value;
    if (part === 'i' && value !== 'other') state.io = '';
    if (part === 's') goal('konstr_step_situation', { situation: value });
    if (part === 'i') goal('konstr_step_industry', { industry: value, industry_other: value === 'other' ? 'да' : 'нет' });
    if (part === 'p') goal('konstr_step_process', { process: value });
    syncRadios();
    if (part === 'i' && value === 'other') {
      writeAddress(false);
      return;
    }
    window.setTimeout(function () {
      if (complete()) {
        view = 'result';
        renderResult();
        goal('konstr_result_view', { situation: state.s, industry: state.i, process: state.p });
        showView('result');
      } else if (part === 's') showView(2);
      else if (part === 'i') showView(3);
      writeAddress(false);
    }, reducedMotion() ? 0 : 280);
  }

  function localStamp() {
    var date = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var offset = -date.getTimezoneOffset();
    var sign = offset >= 0 ? '+' : '-';
    var abs = Math.abs(offset);
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ' (UTC' + sign + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60) + ')';
  }

  function bindForm() {
    var form = document.getElementById('k-form');
    if (!form) return;
    var mail = form.querySelector('[name="send_email"]');
    var email = document.getElementById('k-mail');
    if (mail && email) mail.addEventListener('change', function () { email.hidden = !mail.checked; });
    form.addEventListener('focusin', function () {
      if (!formOpened) { formOpened = true; goal('konstr_form_open'); }
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var ok = true;
      function bad(name, invalid) {
        var input = form.elements[name];
        var field = input.closest('.field') || input.parentElement;
        var err = field.querySelector('.err');
        if (err) err.hidden = !invalid;
        field.classList.toggle('invalid', invalid);
        if (invalid && ok) input.focus();
        if (invalid) ok = false;
      }
      bad('name', !form.elements.name.value.trim() || form.elements.name.value.trim().length > 80);
      bad('phone', form.elements.phone.value.replace(/\D/g, '').length < 10);
      var emailOn = mail && mail.checked;
      bad('email', emailOn && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim()));
      var consent = form.elements.consent;
      var consentErr = form.querySelector('.consent-err');
      if (consentErr) consentErr.hidden = consent.checked;
      if (!consent.checked) ok = false;
      if (!ok) return;
      goal('konstr_form_submit');
      var result = complete() ? KonstruktorResolve.resolve(data, state.s, state.i, state.p, state.io) : null;
      var utm = storedUtm();
      var current = qs();
      UTM_KEYS.forEach(function (key) { if (current.get(key)) utm[key] = current.get(key); });
      var payload = {
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value.trim(),
        company: form.elements.company.value.trim(),
        contact: form.elements.contact.value,
        email: emailOn ? form.elements.email.value.trim() : '',
        comment: form.elements.comment.value.trim(),
        send_email: !!emailOn,
        situation: state.s,
        industry: state.i,
        industry_other: state.io,
        process: state.p,
        title: result ? result.title : '',
        share_url: complete() ? shareUrl() : '',
        from: state.from,
        page_url: window.location.href,
        referrer: document.referrer,
        consent_version: 'personal-data',
        consent_at: localStamp(),
        website: form.elements.website.value
      };
      UTM_KEYS.forEach(function (key) { payload[key] = utm[key] || ''; });
      var endpoint = form.getAttribute('data-endpoint') || 'lead.php';
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (response) { return response.json().then(function (body) { return { ok: response.ok && body && body.ok, body: body }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error('fail');
          if (emailOn) goal('konstr_email_solution');
          goal('konstr_lead_ok', { situation: state.s, industry: state.i, process: state.p });
          var doneChoice = document.getElementById('k-done-choice');
          if (doneChoice) doneChoice.textContent = result ? result.title : '';
          form.querySelector('.form-done').hidden = false;
          form.querySelector('.form-fail').hidden = true;
        })
        .catch(function () {
          goal('konstr_lead_error', { error: 'send' });
          form.querySelector('.form-fail').hidden = false;
        });
    });
    var copy = document.getElementById('k-copy');
    if (copy) copy.addEventListener('click', function () {
      var text = (document.getElementById('k-choice').innerText || '') + '\n' + (complete() ? shareUrl() : '');
      if (navigator.clipboard) navigator.clipboard.writeText(text);
    });
  }

  function boot(json) {
    data = json;
    rememberUtm();
    state = readAddress();
    var from = state.from;
    goal('konstr_view', { from: from || '' });
    if (from) goal('konstr_entry', { from: from });
    syncRadios();
    document.querySelectorAll('input[name="situation"]').forEach(function (input) {
      input.addEventListener('change', function () { if (input.checked) choose('s', input.value); });
    });
    document.querySelectorAll('input[name="industry"]').forEach(function (input) {
      input.addEventListener('change', function () { if (input.checked) choose('i', input.value); });
    });
    document.querySelectorAll('input[name="process"]').forEach(function (input) {
      input.addEventListener('change', function () { if (input.checked) choose('p', input.value); });
    });
    var ioNext = document.getElementById('io-next');
    var ioText = document.getElementById('io-text');
    if (ioNext && ioText) ioNext.addEventListener('click', function () {
      state.io = ioText.value.trim().slice(0, 80);
      if (!started) { started = true; goal('konstr_start'); }
      if (complete()) { view = 'result'; renderResult(); goal('konstr_result_view', { situation: state.s, industry: state.i, process: state.p }); showView('result'); }
      else showView(3);
      writeAddress(false);
    });
    document.querySelectorAll('[data-progress] button').forEach(function (button) {
      button.addEventListener('click', function () {
        showView(Number(button.getAttribute('data-step')));
        writeAddress(false);
      });
    });
    document.getElementById('k-back').addEventListener('click', function () {
      goal('konstr_back', { step: view });
      if (view === 'result') showView(3);
      else if (view > 1) showView(view - 1);
      writeAddress(false);
    });
    document.getElementById('k-reset').addEventListener('click', function () {
      goal('konstr_reset', { step: view });
      state.s = ''; state.i = ''; state.p = ''; state.io = '';
      syncRadios();
      showView(1);
      writeAddress(false);
      paintChoice('');
      document.getElementById('k-result').hidden = true;
    });
    var shareBar = document.getElementById('k-share-bar');
    if (shareBar) shareBar.addEventListener('click', share);
    var backBar = document.getElementById('k-back-bar');
    var resetBar = document.getElementById('k-reset-bar');
    if (backBar) backBar.addEventListener('click', function () { document.getElementById('k-back').click(); });
    if (resetBar) resetBar.addEventListener('click', function () { document.getElementById('k-reset').click(); });
    document.querySelectorAll('[data-open-form]').forEach(function (node) {
      node.addEventListener('click', function () { if (!formOpened) { formOpened = true; goal('konstr_form_open'); } });
    });
    bindForm();
    if (complete()) {
      view = 'result';
      renderResult();
      showView('result', { silent: true });
      deeplinkSent = true;
      goal('konstr_deeplink', { situation: state.s, industry: state.i, process: state.p });
      goal('konstr_result_view', { situation: state.s, industry: state.i, process: state.p });
      writeAddress(true);
      scrollTo(document.getElementById('k-result'));
    } else {
      var first = !state.s ? 1 : (!state.i ? 2 : 3);
      showView(first, { silent: true });
      writeAddress(true);
    }
    window.addEventListener('popstate', function (event) {
      if (pushing) return;
      state = readAddress();
      syncRadios();
      var remembered = event.state && event.state.view;
      if (remembered) {
        if (remembered === 'result' && complete()) renderResult();
        showView(remembered, { silent: true });
        return;
      }
      if (complete()) { renderResult(); showView('result', { silent: true }); }
      else showView(!state.s ? 1 : (!state.i ? 2 : 3), { silent: true });
    });
  }

  function start() {
    if (!window.KonstruktorResolve) {
      window.setTimeout(start, 30);
      return;
    }
    var embedded = document.getElementById('konstruktor-data');
    if (embedded) boot(JSON.parse(embedded.textContent));
    else fetch('../assets/konstruktor/konstruktor_data.json').then(function (response) { return response.json(); }).then(boot);
  }
  start();
})();
