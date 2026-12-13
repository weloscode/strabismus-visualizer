(function () {
  'use strict';
  const {gazes, patterns, pose, observation, teaching, round} = window.NineGaze;
  const $ = id => document.getElementById(id);
  const draw = window.createGazeView();
  const defaults = () => ({pattern: 'sixth', side: 'R', index: 3, sheet: false, rings: false});
  let state = defaults();
  let saved, quiz, active, frame;
  const tiles = [], keys = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opposite = side => side === 'R' ? 'L' : 'R';
  const fixMode = () => ['eso', 'exo'].includes(state.pattern);
  const target = index => pose(state.pattern, state.side, index);
  const describe = index => gazes[index].name + ' gaze. ' + observation(state.pattern, state.side, index);
  const press = (button, value) => button.setAttribute('aria-pressed', String(value));
  const text = (id, message) => { $(id).textContent = message; };

  function render(animate = false) {
    cancelAnimationFrame(frame);
    const {index, sheet, rings} = state;
    if (sheet) {
      tiles.forEach(({canvas}, i) => draw(canvas, target(i), rings));
      active = null;
      return;
    }
    const end = target(index);
    const start = active;
    const time = performance.now();
    function paint(now) {
      const u = !start || !animate || reduced.matches ? 1 : Math.min(1, (now - time) / 240);
      const t = u * u * (3 - 2 * u);
      const next = {eyes: {R: {}, L: {}}, target: end.target};
      for (const side of ['R', 'L']) {
        for (const key of ['yaw', 'pitch']) {
          const a = start?.eyes[side][key] ?? 0;
          next.eyes[side][key] = a + (end.eyes[side][key] - a) * t;
        }
      }
      active = next;
      draw($('eyes'), active, rings);
      if (u < 1) frame = requestAnimationFrame(paint);
    }
    paint(time);
  }

  function update(animate = true) {
    const {pattern, side, index, sheet, rings} = state;
    $('reset').title = quiz ? 'Return to primary gaze' : 'Restore the initial example';
    const eye = fixMode() ? opposite(side) : side;
    press($('explore'), !quiz);
    press($('quiz'), !!quiz);
    press($('one'), !sheet);
    press($('all'), sheet);
    press($('right'), eye === 'R');
    press($('left'), eye === 'L');
    $('pattern').value = pattern;
    $('rings').checked = rings;
    $('single').hidden = sheet;
    $('grid').hidden = !sheet;
    $('setup').hidden = $('lesson').hidden = !!quiz;
    $('challenge').hidden = $('answers').hidden = !quiz;
    $('sides').hidden = pattern === 'straight';
    text('sideLabel', fixMode() ? 'Fixating eye' : 'Affected eye');
    text('gazeName', gazes[index].name + ' gaze');
    $('eyes').setAttribute('aria-label', describe(index));
    text('spoken', describe(index));
    keys.forEach((key, i) => {
      press(key, i === index);
      tiles[i].button.setAttribute('aria-current', String(i === index));
      tiles[i].button.setAttribute('aria-label', describe(i) + ' Enlarge.');
    });
    if (!quiz) {
      const {title, detail, next} = teaching(pattern, side, index);
      text('title', title);
      text('explanation', detail);
      text('try', 'Try ' + gazes[next].name.toLowerCase() + ' gaze');
    }
    render(animate);
  }

  for (const [id, label] of Object.entries(patterns)) $('pattern').add(new Option(label, id));
  gazes.forEach(({name, x, y}, index) => {
    const b = document.createElement('button');
    b.title = name + ' gaze';
    b.setAttribute('aria-label', b.title);
    const rotation = Math.atan2(x, -y) * 180 / Math.PI;
    const glyph = index === 4
      ? '<circle cx="12" cy="12" r="7.8"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/>'
      : '<path transform="rotate(' + rotation + ' 12 12)" d="M12 20V4m-7 7 7-7 7 7"/>';
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">' + glyph + '</svg>';
    b.onclick = () => { state.index = index; state.sheet = false; update(); };
    $('keys').append(b);
    keys.push(b);
    const button = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    button.append(canvas, name);
    button.onclick = () => {
      state.index = index;
      state.sheet = false;
      update();
      keys[index].focus({preventScroll: true});
    };
    $('grid').append(button);
    tiles.push({button, canvas});
  });

  $('pattern').onchange = e => { state.pattern = e.target.value; update(); };
  for (const [id, side] of [['right', 'R'], ['left', 'L']]) {
    $(id).onclick = () => { state.side = fixMode() ? opposite(side) : side; update(); };
  }
  $('one').onclick = () => { state.sheet = false; update(); };
  $('all').onclick = () => { state.sheet = true; update(); };
  $('rings').onchange = e => { state.rings = e.target.checked; update(false); };
  $('reset').onclick = () => {
    state = quiz ? {...state, index: 4, sheet: false, rings: false} : defaults();
    update();
  };
  $('try').onclick = () => {
    state.index = teaching(state.pattern, state.side, state.index).next;
    state.sheet = false;
    update();
  };
  $('guide').onclick = $('sources').onclick = e => {
    $('info').showModal();
    $('info').scrollTop = e.currentTarget.id === 'sources' ? $('info').scrollHeight : 0;
  };

  document.addEventListener('keydown', event => {
    if ($('info').open || event.target.tagName === 'SELECT' || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey) return;
    const {x, y} = gazes[state.index];
    const keysToIndex = {
      ArrowLeft: state.index - Number(x > -1), ArrowRight: state.index + Number(x < 1),
      ArrowUp: state.index - 3 * Number(y > -1), ArrowDown: state.index + 3 * Number(y < 1),
      Home: 4
    };
    if (!Object.hasOwn(keysToIndex, event.key)) return;
    event.preventDefault();
    state.index = keysToIndex[event.key];
    const inGrid = $('grid').contains(event.target);
    const inPad = $('keys').contains(event.target);
    update();
    if (inGrid) tiles[state.index].button.focus({preventScroll: true});
    if (inPad) keys[state.index].focus({preventScroll: true});
  });

  function ask() {
    const trial = quiz.trials[quiz.i];
    state = {pattern: trial.pattern, side: trial.side, index: 4, sheet: false, rings: false};
    $('choices').replaceChildren();
    $('choices').hidden = false;
    $('result').hidden = true;
    text('prompt', 'Which pattern is this?');
    $('challenge').querySelector('h2 + p').textContent = 'Look in several directions. The eyes may align in some positions.';
    text('count', 'Example ' + (quiz.i + 1) + ' of ' + quiz.trials.length);
    for (const id of trial.options) {
      const b = document.createElement('button');
      b.textContent = patterns[id];
      b.onclick = () => answer(id);
      $('choices').append(b);
    }
    update(false);
    $('prompt').focus({preventScroll: true});
  }
  function answer(id) {
    if (quiz.answers.length > quiz.i) return;
    const {pattern, side} = state;
    quiz.answers.push({pattern, pick: id});
    state.index = pattern === 'sixth' ? (side === 'R' ? 3 : 5) :
      pattern === 'brown' ? (side === 'R' ? 2 : 0) : 4;
    state.rings = true;
    state.sheet = false;
    update();
    const correct = id === pattern;
    $('choices').hidden = true;
    $('result').hidden = false;
    $('feedback').dataset.wrong = String(!correct);
    text('prompt', 'Compare with the targets');
    $('challenge').querySelector('h2 + p').textContent = 'The dashed circles mark the aligned positions. Change gaze to compare views.';
    text('feedback', correct ? 'Correct' : 'You chose ' + patterns[id]);
    text('answerTitle', 'Model shown · ' + patterns[pattern]);
    text('reason', teaching(pattern, side, state.index).detail);
    text('next', quiz.i === quiz.trials.length - 1 ? 'See results' : 'Next example');
    $('next').focus({preventScroll: true});
  }
  function startRound() {
    quiz = {i: 0, trials: round(), answers: []};
    ask();
  }
  $('next').onclick = () => {
    if (quiz.i === quiz.trials.length) return startRound();
    if (++quiz.i < quiz.trials.length) return ask();
    const missed = quiz.answers.filter(a => a.pattern !== a.pick);
    $('feedback').dataset.wrong = 'false';
    text('feedback', 'Self-check complete');
    text('answerTitle', (quiz.trials.length - missed.length) + ' of ' + quiz.trials.length + ' matched');
    text('reason', missed.length ? 'Review in Explore\n' + missed.map(a =>
      patterns[a.pattern] + ' — you chose ' + patterns[a.pick]).join('\n') :
      'You matched all five illustrations. Try another round with new eye assignments.');
    text('next', 'Try again');
    text('count', 'Review');
    text('prompt', 'Last example');
    $('challenge').querySelector('h2 + p').textContent = 'Review the last illustration, start a new round or return to Explore.';
  };
  $('quiz').onclick = () => {
    if (quiz) return;
    saved = {...state};
    startRound();
  };
  $('explore').onclick = () => {
    if (!quiz) return;
    state = saved;
    quiz = null;
    update(false);
  };
  new ResizeObserver(() => render()).observe($('layout'));
  update(false);
})();
