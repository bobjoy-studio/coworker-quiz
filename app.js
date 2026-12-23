/* ============================================================================
   Which Coworker Do You Have? — app.js
   ----------------------------------------------------------------------------
   1) Scoring core (pure JS, no DOM) — also loaded by tests/verify_mvp.py in
      QuickJS to simulate 10,000+ playthroughs against the exact same code.
   2) DOM app — landing -> 12 questions -> animated result -> share card.
   Zero tracking, zero network calls, zero storage. Everything stays local.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1) SCORING CORE
     Primary archetype of a chosen option = 3 points; its secondary = 1 point.
     A tie on points is broken by a deterministic pseudo-random rank derived
     from the answers themselves (same answers -> same result, and random
     clicking stays fair across all 12 types). The player's average trait
     profile is recorded as a final fallback and for reference.
     ---------------------------------------------------------------------- */
  var WEIGHTS = { primary: 3, secondary: 1 };

  var TRAIT_AXES = [
    { key: 'control', label: 'Control', low: 'Hands-off', high: 'Total grip' },
    { key: 'visibility', label: 'Spotlight', low: 'Invisible', high: 'Stage-hungry' },
    { key: 'tempo', label: 'Tempo', low: 'Slow burn', high: 'Five-alarm' },
    { key: 'directness', label: 'Straight talk', low: 'Diplomatic', high: 'Blunt' }
  ];

  var DANGER_LABELS = [
    '',
    'Barely a hazard',
    'Mildly annoying',
    'Handle with care',
    'Proceed with receipts',
    'Hazard pay recommended'
  ];

  function optionWeight(opt, id) {
    var w = 0;
    if (opt.archetype === id) w += WEIGHTS.primary;
    if (opt.secondary === id) w += WEIGHTS.secondary;
    return w;
  }

  function answerSeed(answers) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < answers.length; i++) {
      var v = (answers[i] === null || answers[i] === undefined) ? 0 : (answers[i] + 1);
      h ^= (v + i * 7) >>> 0;
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function tieRank(seed, id) {
    var h = (seed ^ 2166136261) >>> 0;
    for (var i = 0; i < id.length; i++) {
      h ^= id.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }

  function maxPossibleFor(id, questions) {
    var total = 0;
    for (var i = 0; i < questions.length; i++) {
      var best = 0;
      for (var j = 0; j < questions[i].options.length; j++) {
        var w = optionWeight(questions[i].options[j], id);
        if (w > best) best = w;
      }
      total += best;
    }
    return total;
  }

  function scoreAnswers(answers, archetypes, questions) {
    var scores = {};
    var i;
    for (i = 0; i < archetypes.length; i++) scores[archetypes[i].id] = 0;

    var axisSums = { control: 0, visibility: 0, tempo: 0, directness: 0 };
    var answered = 0;

    for (i = 0; i < questions.length; i++) {
      var oi = answers[i];
      if (oi === null || oi === undefined) continue;
      var opt = questions[i].options[oi];
      if (!opt) continue;
      scores[opt.archetype] += WEIGHTS.primary;
      if (opt.secondary) scores[opt.secondary] += WEIGHTS.secondary;
      var owner = null;
      for (var k = 0; k < archetypes.length; k++) {
        if (archetypes[k].id === opt.archetype) { owner = archetypes[k]; break; }
      }
      if (owner) {
        for (var t = 0; t < TRAIT_AXES.length; t++) {
          axisSums[TRAIT_AXES[t].key] += owner.traits[TRAIT_AXES[t].key];
        }
      }
      answered += 1;
    }

    var userAxes = {};
    for (var a = 0; a < TRAIT_AXES.length; a++) {
      var key = TRAIT_AXES[a].key;
      userAxes[key] = answered ? axisSums[key] / answered : 3;
    }

    var seed = answerSeed(answers);
    var ranking = [];
    for (i = 0; i < archetypes.length; i++) {
      var arch = archetypes[i];
      var dist = 0;
      for (var t2 = 0; t2 < TRAIT_AXES.length; t2++) {
        var ax = TRAIT_AXES[t2].key;
        var d = userAxes[ax] - arch.traits[ax];
        dist += d * d;
      }
      var maxP = maxPossibleFor(arch.id, questions);
      ranking.push({
        id: arch.id,
        score: scores[arch.id],
        maxPossible: maxP,
        matchPct: maxP ? Math.round((scores[arch.id] / maxP) * 100) : 0,
        distance: Math.round(dist * 100) / 100,
        tieRank: tieRank(seed, arch.id),
        order: i
      });
    }

    ranking.sort(function (x, y) {
      if (y.score !== x.score) return y.score - x.score;
      if (x.tieRank !== y.tieRank) return x.tieRank - y.tieRank;
      if (x.distance !== y.distance) return x.distance - y.distance;
      return x.order - y.order;
    });

    return {
      ranking: ranking,
      primaryId: ranking[0].id,
      secondaryId: ranking[1].id,
      userAxes: userAxes,
      answered: answered,
      scores: scores
    };
  }

  var Scoring = {
    WEIGHTS: WEIGHTS,
    TRAIT_AXES: TRAIT_AXES,
    DANGER_LABELS: DANGER_LABELS,
    maxPossibleFor: maxPossibleFor,
    scoreAnswers: scoreAnswers
  };
  if (typeof globalThis !== 'undefined') globalThis.CoworkerScoring = Scoring;

  /* Headless tests (QuickJS) stop here — no DOM required for scoring. */
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------------
     2) DOM APP
     ---------------------------------------------------------------------- */
  var CFG = window.QUIZ_CONFIG || {};
  var ARCHETYPES = globalThis.ARCHETYPES || [];
  var QUESTIONS = globalThis.QUESTIONS || [];
  var BY_ID = {};
  ARCHETYPES.forEach(function (a) { BY_ID[a.id] = a; });

  var SCREENS = ['landing', 'quiz', 'result'];

  /* Small, friendly progress moods under the question counter. */
  var QUIZ_MOODS = ['warming up', 'getting good', 'almost there', 'last stretch'];

  /* Locked-teaser dummy lines: deliberately NOT the paid Script 2 / Script 3
     text — the real Email + Live meeting lines live only in the $4.99 guide. */
  var LOCKED_DUMMY_EMAIL = 'Hi [Name] — quick note for the record so we are aligned on what happens next…';
  var LOCKED_DUMMY_MEETING = 'Before we move on — one quick flag for the record, and a time that works for me…';
  var LOCK_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';

  var state = {
    qIndex: 0,
    answers: [],
    order: [],
    result: null,
    locked: false,
    toastTimer: null,
    lastFocus: null,
    modalOpen: false
  };

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function hexToRgb(hex) {
    var h = String(hex || '#1C1F26').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeHex(hex, factor) {
    var rgb = hexToRgb(hex);
    return '#' + rgb.map(function (v) {
      var x = Math.max(0, Math.min(255, Math.round(v * factor)));
      var s = x.toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('');
  }

  function setAccent(hex) {
    var root = document.documentElement;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-rgb', hexToRgb(hex).join(', '));
    root.style.setProperty('--accent-dark', shadeHex(hex, 0.82));
  }

  function shuffled(n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(i);
    for (var j = arr.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp;
    }
    return arr;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ------------------------------ rendering ----------------------------- */

  function charSrc(id) { return 'characters/' + id + '.png'; }

  var CHAR_IMAGES = {};
  function getCharacterImage(id) {
    if (!CHAR_IMAGES[id]) {
      var img = document.createElement('img');
      img.src = charSrc(id);
      CHAR_IMAGES[id] = img;
    }
    return CHAR_IMAGES[id];
  }

  function whenImageReady(img, cb) {
    if (!img) { cb(false); return; }
    if (img.naturalWidth === undefined) { cb(true); return; } // headless / mock DOM
    if (img.complete) { cb(img.naturalWidth > 0); return; }
    var done = false;
    var fin = function () { if (!done) { done = true; cb(img.naturalWidth > 0); } };
    img.addEventListener('load', fin);
    img.addEventListener('error', fin);
  }

  function renderTypeGrid() {
    var html = '';
    ARCHETYPES.forEach(function (a) {
      html += '<button type="button" class="type-chip" data-type="' + esc(a.id) + '" style="--chip-accent:' + esc(a.accent) + '">' +
        '<span class="type-chip-art"><img src="' + charSrc(a.id) + '" alt="" width="512" height="512" loading="lazy" decoding="async"></span>' +
        '<span class="type-chip-name">' + esc(a.name) + '</span>' +
        '<span class="type-chip-tag">' + esc(a.tagline) + '</span>' +
        '</button>';
    });
    $('typeGrid').innerHTML = html;
  }

  function modalCardHtml(a) {
    var dots = '';
    for (var d = 1; d <= 5; d++) dots += '<span class="mini-dot' + (d <= a.danger ? ' is-on' : '') + '"></span>';
    return '<article class="modal-card" id="modal-' + esc(a.id) + '" data-type="' + esc(a.id) + '" style="--card-accent:' + esc(a.accent) + '">' +
      '<div class="modal-card-top">' +
        '<span class="char-thumb" aria-hidden="true"><img src="' + charSrc(a.id) + '" alt="" width="512" height="512" loading="lazy" decoding="async"></span>' +
        '<h3 class="modal-card-name">' + esc(a.name) + '</h3>' +
        '<span class="modal-danger" aria-label="Danger ' + a.danger + ' out of 5">' + dots + '</span>' +
      '</div>' +
      '<p class="modal-card-tag">' + esc(a.tagline) + '</p>' +
      '<p class="modal-card-quote">“' + esc(a.quote) + '”</p>' +
      '<p class="modal-card-rule"><strong>Golden rule:</strong> ' + esc(a.goldenRule) + '</p>' +
      '</article>';
  }

  function renderModal() {
    var html = '';
    ARCHETYPES.forEach(function (a) { html += modalCardHtml(a); });
    $('modalGrid').innerHTML = html;
  }

  function openModal(focusId) {
    var modal = $('typesModal');
    if (state.modalOpen) return;
    state.modalOpen = true;
    state.lastFocus = document.activeElement;
    var cards = $('modalGrid').querySelectorAll('.modal-card');
    for (var i = 0; i < cards.length; i++) cards[i].classList.remove('is-focus');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    var target = focusId ? $('modal-' + focusId) : null;
    if (target) {
      target.classList.add('is-focus');
      if (target.scrollIntoView) target.scrollIntoView({ block: 'center' });
    } else {
      $('modalGrid').parentNode.scrollTop = 0;
    }
    $('modalCloseBtn').focus();
  }

  function closeModal() {
    var modal = $('typesModal');
    if (!state.modalOpen) return;
    state.modalOpen = false;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function showScreen(name) {
    SCREENS.forEach(function (s) {
      $('screen-' + s).hidden = (s !== name);
    });
    document.body.dataset.screen = name;
    window.scrollTo(0, 0);
  }

  function startQuiz() {
    state.qIndex = 0;
    state.answers = QUESTIONS.map(function () { return null; });
    state.order = QUESTIONS.map(function (q) { return shuffled(q.options.length); });
    state.result = null;
    state.locked = false;
    document.title = CFG.SITE_TITLE || 'Which Coworker Do You Have?';
    setAccent('#E4572E');
    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    var q = QUESTIONS[state.qIndex];
    var total = QUESTIONS.length;
    var pct = Math.round(((state.qIndex + 1) / total) * 100);

    var mood = QUIZ_MOODS[Math.min(QUIZ_MOODS.length - 1, Math.floor(state.qIndex / 3))];
    $('quizCounter').textContent = 'Question ' + (state.qIndex + 1) + ' of ' + total + ' · ' + mood;
    $('quizPercent').textContent = pct + '%';
    $('quizProgressFill').style.width = pct + '%';
    $('quizProgress').setAttribute('aria-valuenow', String(pct));
    $('quizKicker').textContent = q.kicker;
    $('quizQuestion').textContent = q.prompt;
    $('quizBackBtn').disabled = state.qIndex === 0;

    var wrap = $('quizOptions');
    wrap.innerHTML = '';
    var order = state.order[state.qIndex];
    var selected = state.answers[state.qIndex];

    order.forEach(function (optIndex, pos) {
      var opt = q.options[optIndex];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option' + (selected === optIndex ? ' is-selected' : '');
      btn.dataset.index = String(optIndex);
      btn.setAttribute('aria-pressed', selected === optIndex ? 'true' : 'false');

      var key = document.createElement('span');
      key.className = 'option-key';
      key.setAttribute('aria-hidden', 'true');
      key.textContent = String.fromCharCode(65 + pos);

      var txt = document.createElement('span');
      txt.className = 'option-text';
      txt.textContent = opt.text;

      btn.appendChild(key);
      btn.appendChild(txt);
      wrap.appendChild(btn);
    });

    var shell = $('screen-quiz');
    shell.classList.remove('is-entering');
    void shell.offsetWidth;
    shell.classList.add('is-entering');
  }

  function handleOptionClick(optIndex) {
    if (state.locked) return;
    var opts = QUESTIONS[state.qIndex].options;
    if (!opts[optIndex]) return;

    state.answers[state.qIndex] = optIndex;
    var btns = $('quizOptions').querySelectorAll('.option');
    for (var i = 0; i < btns.length; i++) {
      var on = Number(btns[i].dataset.index) === optIndex;
      btns[i].classList.toggle('is-selected', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    state.locked = true;
    var delay = prefersReducedMotion() ? 40 : 260;
    window.setTimeout(function () {
      state.locked = false;
      if (state.qIndex < QUESTIONS.length - 1) {
        state.qIndex += 1;
        renderQuestion();
      } else {
        finishQuiz();
      }
    }, delay);
  }

  function goBack() {
    if (state.locked || state.qIndex === 0) return;
    state.qIndex -= 1;
    renderQuestion();
  }

  function finishQuiz() {
    state.result = scoreAnswers(state.answers, ARCHETYPES, QUESTIONS);
    renderResult();
    showScreen('result');
  }

  function renderResult() {
    var res = state.result;
    var arch = BY_ID[res.primaryId];
    var secondRow = res.ranking[1];
    var sec = BY_ID[res.secondaryId];

    setAccent(arch.accent);

    var portraitImg = $('resultPortraitImg');
    portraitImg.src = charSrc(arch.id);
    portraitImg.alt = arch.name + ' character illustration';
    var portrait = $('resultPortrait');
    portrait.classList.remove('is-popping');
    void portrait.offsetWidth;
    portrait.classList.add('is-popping');
    getCharacterImage(arch.id);

    $('resultName').textContent = arch.name;
    $('resultTagline').textContent = arch.tagline;
    $('resultQuote').textContent = '“' + arch.quote + '”';

    var dots = '';
    for (var d = 1; d <= 5; d++) dots += '<span class="danger-dot' + (d <= arch.danger ? ' is-on' : '') + '"></span>';
    $('resultDangerDots').innerHTML = dots;
    $('resultDangerText').textContent = arch.danger + ' / 5 · ' + DANGER_LABELS[arch.danger];

    var traitsHtml = '';
    TRAIT_AXES.forEach(function (ax) {
      var v = arch.traits[ax.key];
      traitsHtml += '<div class="trait">' +
        '<div class="trait-head"><span class="trait-name">' + esc(ax.label) + '</span><span class="trait-val">' + v + ' / 5</span></div>' +
        '<div class="trait-track"><div class="trait-fill" data-w="' + Math.round((v / 5) * 100) + '"></div></div>' +
        '<div class="trait-ends"><span>' + esc(ax.low) + '</span><span>' + esc(ax.high) + '</span></div>' +
        '</div>';
    });
    $('resultTraits').innerHTML = traitsHtml;

    $('resultMotivation').textContent = arch.hiddenMotivation;
    $('resultTrigger').textContent = arch.biggestTrigger;
    $('resultGolden').textContent = arch.goldenRule;

    $('resultSecondary').style.setProperty('--secondary-accent', sec.accent);
    $('secondaryBadgeImg').src = charSrc(sec.id);
    getCharacterImage(sec.id);
    $('secondaryPct').textContent = secondRow.matchPct + '%';
    $('secondaryName').textContent = sec.name;
    $('secondaryTagline').textContent = sec.tagline;

    $('ctaTitle').textContent = arch.name + ' on your team? Here’s exactly what to say.';
    $('ctaCopy').innerHTML = 'Inside your pocket guide: <em>' + esc(arch.paidTeaser) + '</em> Plus three polite lines to copy (Slack, email, live meeting), 3 do’s, 3 don’ts, and early warning signs — and the same for all 12 characters.';
    $('kitLink').href = CFG.GUMROAD_URL || '#';
    $('kitPrice').textContent = CFG.PRICE_LABEL || '$4.99';

    /* Free polite-line preview: the real Script 1 + 2 locked teaser rows */
    $('previewTitle').textContent = 'Your free polite line for ' + arch.name;
    $('previewLine').textContent = arch.previewLine || '';
    $('previewChannel').textContent = (arch.previewChannel || 'Slack / Teams DM') + ' · Fill in the [brackets] and send it as-is.';
    var locked = arch.lockedTeasers || [];
    var lockedHtml = '';
    for (var li = 0; li < 2; li++) {
      var lockedRow = locked[li] || { channel: '', label: '' };
      lockedHtml += '<div class="locked-row">' +
        '<span class="locked-icon" aria-hidden="true">' + LOCK_SVG + '</span>' +
        '<div class="locked-text">' +
          '<span class="locked-tag">LOCKED · SCRIPT ' + (li + 2) + ' · ' + esc(String(lockedRow.channel || '').toUpperCase()) + '</span>' +
          '<span class="locked-label">' + esc(lockedRow.label || '') + '</span>' +
          '<span class="locked-dummy" aria-hidden="true">' + esc(li === 0 ? LOCKED_DUMMY_EMAIL : LOCKED_DUMMY_MEETING) + '</span>' +
        '</div>' +
      '</div>';
    }
    $('lockedRows').innerHTML = lockedHtml;

    $('copyLineBtn').textContent = 'Copy line';
    $('copyLineBtn').classList.remove('is-copied');
    $('friendShareBtn').textContent = 'Send to a friend';
    $('friendShareBtn').classList.remove('is-copied');
    $('shareXBtn').href = xIntentUrl(arch);

    document.title = arch.name + ' — Which Coworker Do You Have?';

    var reduce = prefersReducedMotion();
    var sync = function () {
      var fills = $('resultTraits').querySelectorAll('.trait-fill');
      for (var i = 0; i < fills.length; i++) fills[i].style.width = fills[i].getAttribute('data-w') + '%';
    };
    if (reduce) sync();
    else window.setTimeout(sync, 90);
  }

  /* ------------------------------- toast -------------------------------- */

  function showToast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('is-visible');
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () { t.classList.remove('is-visible'); }, 2600);
  }

  /* ----------------------------- share card ----------------------------- */

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text).split(/\s+/);
    var lines = [];
    var line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawSpaced(ctx, text, x, y, spacing, align) {
    var chars = String(text).split('');
    var total = 0;
    var i;
    for (i = 0; i < chars.length; i++) total += ctx.measureText(chars[i]).width + spacing;
    total -= spacing;
    var cx = align === 'right' ? x - total : x;
    var prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, y);
      cx += ctx.measureText(chars[i]).width + spacing;
    }
    ctx.textAlign = prev;
    return total;
  }

  function fitFont(ctx, text, stylePrefix, family, maxWidth, startSize, minSize) {
    var size = startSize;
    while (size > minSize) {
      ctx.font = stylePrefix + ' ' + size + 'px ' + family;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    return size;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function displaySiteUrl() {
    return String(CFG.SITE_URL || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }

  function drawShareCard(canvas, arch, res, charImg) {
    var W = 1080, H = 1080, PAD = 72;
    var ctx = canvas.getContext('2d');
    var INK = '#1C1F26', PAPER = '#FAF8F4', INK2 = '#4B505B', INK3 = '#7B808A';
    var LINE = '#E4DED2', TRACK = '#E8E2D6', OFF = '#FFFDF8';
    var SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
    var SERIF = '"DM Serif Display", Georgia, serif';
    var i;

    var hasChar = !!charImg && (typeof charImg.naturalWidth !== 'number' || charImg.naturalWidth > 0);

    /* Rounded square portrait clipped from the character art, framed by an accent ring. */
    function charTile(x, y, size, radius, ring, monoSize) {
      if (hasChar) {
        ctx.fillStyle = arch.accent;
        roundRectPath(ctx, x - ring, y - ring, size + ring * 2, size + ring * 2, radius + ring);
        ctx.fill();
        ctx.save();
        roundRectPath(ctx, x, y, size, size, radius);
        ctx.clip();
        ctx.drawImage(charImg, x, y, size, size);
        ctx.restore();
      } else {
        ctx.fillStyle = arch.accent;
        roundRectPath(ctx, x, y, size, size, radius);
        ctx.fill();
        ctx.fillStyle = OFF;
        ctx.font = '800 ' + monoSize + 'px ' + SANS;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(arch.monogram, x + size / 2, y + size / 2 + 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    roundRectPath(ctx, 26, 26, W - 52, H - 52, 22);
    ctx.stroke();

    /* top row: character avatar chip + label */
    charTile(PAD, 64, 88, 22, 4, 34);

    ctx.fillStyle = INK;
    ctx.font = '700 22px ' + SANS;
    drawSpaced(ctx, 'WHICH COWORKER DO YOU HAVE?', PAD + 112, 100, 4, 'left');
    ctx.fillStyle = INK3;
    ctx.font = '600 19px ' + SANS;
    ctx.fillText('YOUR WORKPLACE CHARACTER', PAD + 112, 132);

    /* top right: danger */
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = '800 21px ' + SANS;
    ctx.fillText('DANGER ' + arch.danger + ' / 5', W - PAD, 100);
    var dotD = 17, gap = 9;
    var dotsW = 5 * dotD + 4 * gap;
    var dx = W - PAD - dotsW;
    for (i = 0; i < 5; i++) {
      var cx = dx + i * (dotD + gap) + dotD / 2;
      ctx.beginPath();
      ctx.arc(cx, 131, dotD / 2, 0, Math.PI * 2);
      if (i < arch.danger) {
        ctx.fillStyle = arch.accent;
        ctx.fill();
      } else {
        ctx.strokeStyle = '#CFC7B8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.textAlign = 'left';

    /* archetype name */
    var nameSize = fitFont(ctx, arch.name, '400', SERIF, W - PAD * 2, 118, 62);
    ctx.font = '400 ' + nameSize + 'px ' + SERIF;
    ctx.fillStyle = INK;
    ctx.fillText(arch.name, PAD - 2, 322);

    /* hero row: big character portrait on the right, tagline + quote on the left */
    var PORT = 280, PORT_X = W - PAD - PORT, PORT_Y = 364;
    charTile(PORT_X, PORT_Y, PORT, 34, 6, 84);

    var COLW = PORT_X - 28 - PAD;
    ctx.font = '500 32px ' + SANS;
    ctx.fillStyle = INK2;
    var tagLines = wrapLines(ctx, arch.tagline, COLW).slice(0, 2);
    var ty = 392;
    for (i = 0; i < tagLines.length; i++) {
      ctx.fillText(tagLines[i], PAD, ty);
      ty += 40;
    }

    /* quote with accent bar, sized so it always clears the divider at 653 */
    var qTop = ty;
    var QTXTW = COLW - 44;
    var quoteText = '“' + arch.quote + '”';
    var quoteSize = 46, qLines = [], qLineH = 57;
    for (quoteSize = 46; quoteSize >= 26; quoteSize -= 2) {
      ctx.font = 'italic 400 ' + quoteSize + 'px ' + SERIF;
      qLines = wrapLines(ctx, quoteText, QTXTW);
      qLineH = Math.round(quoteSize * 1.24);
      if (qLines.length <= 3 && qTop + qLines.length * qLineH <= 648) break;
    }
    ctx.font = 'italic 400 ' + quoteSize + 'px ' + SERIF;
    ctx.fillStyle = INK;
    var qBase = qTop + Math.round(quoteSize * 0.86);
    var qBottom = qBase + Math.round(quoteSize * 0.18);
    for (i = 0; i < qLines.length; i++) {
      ctx.fillText(qLines[i], PAD + 26, qBase);
      qBottom = qBase + Math.round(quoteSize * 0.18);
      qBase += qLineH;
    }
    ctx.fillStyle = arch.accent;
    roundRectPath(ctx, PAD, qTop, 8, Math.max(28, qBottom - qTop), 4);
    ctx.fill();

    /* divider rule between the hero and the trait block */
    ctx.fillStyle = LINE;
    ctx.fillRect(PAD, 653, W - PAD * 2, 2);

    /* traits: 2 x 2 */
    var y0 = 700, colW = 444, colGap = 48, rowH = 86;
    for (i = 0; i < TRAIT_AXES.length; i++) {
      var ax = TRAIT_AXES[i];
      var col = i % 2;
      var row = Math.floor(i / 2);
      var colX = PAD + col * (colW + colGap);
      var labelY = y0 + row * rowH + 20;
      var barY = y0 + row * rowH + 34;
      var val = arch.traits[ax.key];

      ctx.fillStyle = INK3;
      ctx.font = '700 19px ' + SANS;
      drawSpaced(ctx, ax.label.toUpperCase(), colX, labelY, 1.8, 'left');

      ctx.fillStyle = INK;
      ctx.font = '800 19px ' + SANS;
      ctx.textAlign = 'right';
      ctx.fillText(val + ' / 5', colX + colW, labelY);
      ctx.textAlign = 'left';

      ctx.fillStyle = TRACK;
      roundRectPath(ctx, colX, barY, colW, 14, 7);
      ctx.fill();
      ctx.fillStyle = arch.accent;
      roundRectPath(ctx, colX, barY, Math.max(14, (colW * val) / 5), 14, 7);
      ctx.fill();
    }

    /* secondary line */
    if (res && res.ranking && res.ranking[1] && BY_ID[res.secondaryId]) {
      var sec = BY_ID[res.secondaryId];
      ctx.fillStyle = INK3;
      ctx.font = '700 18px ' + SANS;
      var secLabel = 'CLOSE SECOND · ' + sec.name.toUpperCase() + ' · ' + res.ranking[1].matchPct + '%';
      drawSpaced(ctx, secLabel, PAD, 888, 1.4, 'left');
    }

    /* footer band */
    ctx.fillStyle = INK;
    roundRectPath(ctx, 26, 924, W - 52, 130, 20);
    ctx.fill();
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '400 38px ' + SERIF;
    ctx.fillText('Which coworker is ruining your Tuesday?', 64, 984);
    ctx.fillStyle = '#B9B3A7';
    ctx.font = '500 21px ' + SANS;
    drawSpaced(ctx, 'FREE 2-MINUTE QUIZ · ' + displaySiteUrl().toUpperCase(), 64, 1022, 1.2, 'left');

    /* small character chip on the right of the footer */
    charTile(W - 64 - 54, 956, 54, 14, 4, 20);
  }

  function withFontsReady(cb) {
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(cb, cb);
    } else {
      cb();
    }
  }

  function downloadShareCard() {
    if (!state.result) return;
    var arch = BY_ID[state.result.primaryId];
    var res = state.result;
    var img = getCharacterImage(arch.id);
    withFontsReady(function () {
      whenImageReady(img, function (ok) {
        var canvas = $('shareCanvas');
        drawShareCard(canvas, arch, res, ok ? img : null);
        var filename = 'coworker-type-' + arch.id + '.png';
        var save = function (href, revoke) {
          var a = document.createElement('a');
          a.href = href;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          if (revoke) window.setTimeout(function () { URL.revokeObjectURL(href); }, 1500);
          showToast('Share card saved — post it anywhere.');
        };
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (blob) save(URL.createObjectURL(blob), true);
            else save(canvas.toDataURL('image/png'), false);
          }, 'image/png');
        } else {
          save(canvas.toDataURL('image/png'), false);
        }
      });
    });
  }

  /* ----------------------------- share text ----------------------------- */

  function shareTextFor(arch) {
    var url = String(CFG.SITE_URL || '').trim();
    return 'Which coworker is ruining your Tuesday? I’m dealing with ' + arch.name + ' — danger level ' + arch.danger + '/5. “' + arch.quote + '” ' +
      'Take the free 2-minute quiz' + (url ? ': ' + url : '.') +
      (CFG.SHARE_HASHTAG ? ' ' + CFG.SHARE_HASHTAG : '');
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyShareText() {
    if (!state.result) return;
    var arch = BY_ID[state.result.primaryId];
    var text = shareTextFor(arch);
    var ok = function () { showToast('Share text copied to clipboard.'); };
    var fail = function () { showToast(legacyCopy(text) ? 'Share text copied to clipboard.' : 'Copy failed — select and copy manually.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fail);
    } else {
      fail();
    }
  }

  /* ------------------------- free line + share loop ---------------------- */

  function currentArch() {
    if (!state.result) return null;
    return BY_ID[state.result.primaryId] || null;
  }

  function quizUrl() {
    return String(CFG.SITE_URL || '').trim();
  }

  function flashButton(btn, original, flashLabel) {
    if (!btn) return;
    btn.textContent = flashLabel;
    btn.classList.add('is-copied');
    if (btn._flashTimer) window.clearTimeout(btn._flashTimer);
    btn._flashTimer = window.setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove('is-copied');
    }, 1800);
  }

  function copyPoliteLine() {
    var arch = currentArch();
    if (!arch) return;
    var text = arch.previewLine || '';
    var btn = $('copyLineBtn');
    var done = function () {
      flashButton(btn, 'Copy line', 'Copied!');
      showToast('Polite line copied — paste it in Slack.');
    };
    var fail = function () {
      if (legacyCopy(text)) done();
      else showToast('Copy failed — select and copy the line manually.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else {
      fail();
    }
  }

  function xShareText(arch) {
    return 'I got ' + arch.name + ' on Which Coworker Is Ruining Your Tuesday? Which one is on your team? ' + quizUrl();
  }

  function xIntentUrl(arch) {
    return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(xShareText(arch));
  }

  function copyQuizLink(btn, url) {
    var done = function () {
      flashButton(btn, 'Send to a friend', 'Link copied!');
      showToast('Link copied! Paste it anywhere.');
    };
    var fail = function () {
      if (legacyCopy(url)) done();
      else showToast('Copy failed — copy ' + url);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fail);
    } else {
      fail();
    }
  }

  /* Native share sheet on phones/tablets; a mouse-driven desktop gets the
     copy-link fallback so the click always leaves visible feedback. */
  function prefersNativeShare() {
    if (typeof navigator.share !== 'function') return false;
    if (window.matchMedia) {
      try {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return false;
      } catch (e) { /* ignore */ }
    }
    return true;
  }

  function shareWithFriend() {
    var arch = currentArch();
    if (!arch) return;
    var url = quizUrl();
    var text = 'I got ' + arch.name + ' on Which Coworker Is Ruining Your Tuesday? Which one is on your team?';
    var btn = $('friendShareBtn');
    if (prefersNativeShare()) {
      var p = null;
      try {
        p = navigator.share({ title: 'Which Coworker Is Ruining Your Tuesday?', text: text, url: url });
      } catch (e) { p = null; }
      if (p && typeof p.then === 'function') {
        p.then(function () {}, function (err) {
          if (err && err.name === 'AbortError') return;
          copyQuizLink(btn, url);
        });
        return;
      }
      if (p) return;
    }
    copyQuizLink(btn, url);
  }

  /* ------------------------------- events ------------------------------- */

  function bindEvents() {
    $('startBtn').addEventListener('click', startQuiz);
    $('retakeBtn').addEventListener('click', startQuiz);

    $('browseLandingBtn').addEventListener('click', function () { openModal(null); });
    $('browseTopBtn').addEventListener('click', function () { openModal(null); });
    $('browseResultBtn').addEventListener('click', function () { openModal(null); });
    $('modalCloseBtn').addEventListener('click', closeModal);
    $('typesModal').addEventListener('click', function (e) {
      if (e.target && e.target.getAttribute && e.target.getAttribute('data-close') === 'modal') closeModal();
    });

    $('typeGrid').addEventListener('click', function (e) {
      var chip = e.target && e.target.closest ? e.target.closest('.type-chip') : null;
      if (chip) openModal(chip.getAttribute('data-type'));
    });

    $('quizBackBtn').addEventListener('click', goBack);
    $('quizOptions').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.option') : null;
      if (btn) handleOptionClick(Number(btn.dataset.index));
    });

    $('downloadCardBtn').addEventListener('click', downloadShareCard);
    $('copyShareBtn').addEventListener('click', copyShareText);
    $('copyLineBtn').addEventListener('click', copyPoliteLine);
    $('friendShareBtn').addEventListener('click', shareWithFriend);

    $('brandBtn').addEventListener('click', function () { showScreen('landing'); });
    $('backToLandingBtn').addEventListener('click', function () { showScreen('landing'); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.modalOpen) {
        closeModal();
        return;
      }
      if (state.modalOpen && e.key === 'Tab') {
        var focusables = $('typesModal').querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
        if (focusables.length) {
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      if (document.body.dataset.screen !== 'quiz' || state.locked) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var pos = '1234'.indexOf(e.key);
      if (pos === -1) return;
      var order = state.order[state.qIndex];
      if (pos < order.length) {
        e.preventDefault();
        handleOptionClick(order[pos]);
      }
    });
  }

  /* --------------------------------- init ------------------------------- */

  function init() {
    state.answers = QUESTIONS.map(function () { return null; });
    state.order = QUESTIONS.map(function (q) { return shuffled(q.options.length); });
    renderTypeGrid();
    renderModal();
    setAccent('#E4572E');
    $('kitLink').href = CFG.GUMROAD_URL || '#';
    $('kitPrice').textContent = CFG.PRICE_LABEL || '$4.99';
    bindEvents();
    showScreen('landing');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
