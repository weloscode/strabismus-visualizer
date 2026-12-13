// Patient-facing coordinates. Positive x goes to the viewer's right (patient's left).
// Positive y goes down. Degrees are drawing parameters, never clinical measurements.
(function (root) {
  'use strict';

  const patterns = {
    straight: 'Aligned eyes',
    eso: 'Esotropia',
    exo: 'Exotropia',
    sixth: 'Sixth nerve palsy',
    brown: 'Brown syndrome'
  };
  const names = ['Up and right', 'Up', 'Up and left', 'Right', 'Primary', 'Left',
                 'Down and right', 'Down', 'Down and left'];
  const gazes = names.map((name, i) => ({
    name, x: (i % 3) - 1, y: Math.floor(i / 3) - 1
  }));

  function pose(pattern, side, index) {
    if (!Object.hasOwn(patterns, pattern) || !['R', 'L'].includes(side) ||
        !Number.isInteger(index) || !gazes[index]) throw new RangeError('Invalid gaze selection');
    const {x, y} = gazes[index];
    const target = {yaw: x * 21, pitch: y * 15};
    const eyes = {R: {...target}, L: {...target}};
    const inward = side === 'R' ? 1 : -1;
    const affected = eyes[side];
    const adducting = x === inward;
    const abducting = x === -inward;
    if (pattern === 'eso') affected.yaw += inward * 12;
    if (pattern === 'exo') affected.yaw -= inward * 12;
    if (pattern === 'sixth') {
      // Illustrate a weak outward movement and a smaller inward offset in primary.
      affected.yaw += inward * (abducting ? 18 : adducting ? 2 : 8);
    }
    if (pattern === 'brown' && y === -1) {
      // Mild example. Elevation is most restricted toward the nose.
      affected.pitch += adducting ? 15 : abducting ? 0 : 3;
    }
    return {eyes, target, adducting, abducting};
  }

  function observation(pattern, side, index) {
    const {eyes, target} = pose(pattern, side, index);
    const name = side === 'R' ? 'right' : 'left';
    const dx = eyes[side].yaw - target.yaw;
    const dy = eyes[side].pitch - target.pitch;
    if (!dx && !dy) return 'Both eyes point at the target in this view.';
    if (dy) return 'The ' + name + ' eye sits ' + (dy < 5 ? 'slightly ' : '') + 'below its target.';
    const direction = (side === 'R' ? dx : -dx) > 0 ? 'toward the nose' : 'toward the ear';
    const amount = Math.abs(dx) < 5 ? 'slightly ' : Math.abs(dx) > 14 ? 'well ' : '';
    return 'The ' + name + ' eye points ' + amount + direction + ' relative to the target.';
  }

  function teaching(pattern, side, index) {
    const name = side === 'R' ? 'right' : 'left';
    const away = side === 'R' ? 3 : 5;
    const upIn = side === 'R' ? 2 : 0;
    const {adducting, abducting} = pose(pattern, side, index);
    const horizontal = pattern === 'eso' || pattern === 'exo';
    let title, detail, next;
    if (pattern === 'straight') {
      title = 'Both eyes follow the target';
      detail = 'Watch the pupils move together. The patient faces you, so a look to their right moves both pupils to your left.';
      next = index === 3 ? 5 : 3;
    } else if (horizontal) {
      const inward = pattern === 'eso';
      title = 'The ' + name + ' eye turns ' + (inward ? 'inward' : 'outward');
      detail = 'Compared with the target, this eye points toward the ' + (inward ? 'nose' : 'ear') +
        '. The offset stays the same in every gaze in this example. Switch fixation to see it change sides.';
      next = index === 4 ? away : 4;
    } else if (pattern === 'sixth') {
      title = abducting ? 'The ' + name + ' eye lags as it moves out' : 'Look for limited outward movement';
      detail = 'The lateral rectus turns the eye toward the ear. In this example the ' + name +
        ' eye turns inward relative to its target, most noticeably when the patient looks to the ' + name + '.';
      next = abducting ? 8 - away : away;
    } else {
      const limited = adducting && gazes[index].y === -1;
      title = limited ? 'The ' + name + ' eye cannot fully elevate' : 'Compare the two upward diagonals';
      detail = 'Watch the ' + name + ' eye as it looks toward the nose and up. In this example of Brown syndrome, that eye stays lower than the other one.';
      next = limited ? 2 - upIn : upIn;
    }
    return {title, detail, next};
  }

  function shuffled(items, random) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // A fresh order and laterality each round. Students can move through every
  // direction before committing. No clinical diagnosis or score interpretation.
  function round(random = Math.random) {
    const ids = Object.keys(patterns);
    return shuffled(ids, random).map(pattern => ({
      pattern, side: random() < 0.5 ? 'R' : 'L', options: shuffled(ids, random)
    }));
  }

  const model = {gazes, patterns, pose, observation, teaching, round};
  if (typeof module !== 'undefined') module.exports = model;
  else root.NineGaze = model;
})(globalThis);
