const test = require('node:test');
const assert = require('node:assert/strict');
const {gazes, patterns, pose, observation, teaching, round} = require('../src/model.js');
const {project} = require('../src/eyes.js');

test('the examiner sees patient right on the left and up at the top', () => {
  assert.equal(gazes.length, 9);
  assert.deepEqual(gazes.map(g => g.name), [
    'Up and right', 'Up', 'Up and left', 'Right', 'Primary', 'Left',
    'Down and right', 'Down', 'Down and left'
  ]);
  for (const [i, g] of gazes.entries()) {
    const {target, eyes} = pose('straight', 'R', i);
    assert.deepEqual(eyes.R, eyes.L);
    assert.equal(Math.sign(project(target).x), g.x);
    assert.equal(Math.sign(project(target).y), g.y);
  }
});

test('all 90 combinations retain a reference eye and bounded, visible pupils', () => {
  for (const p of Object.keys(patterns)) for (const s of ['R', 'L']) {
    for (let i = 0; i < 9; i++) {
      const {eyes, target} = pose(p,s,i);
      assert.deepEqual(eyes[s === 'R' ? 'L' : 'R'], target);
      const {x, y, xx, yy} = project(eyes[s]);
      assert.ok(Math.abs(x) < 90 && Math.abs(y) < 45 && xx > .8 && yy > .9);
      assert.ok(observation(p,s,i).length > 12);
      const {title, detail, next} = teaching(p,s,i);
      assert.ok(title && detail && gazes[next] && next !== i);
    }
  }
});

test('a horizontal reflection swaps affected eyes and preserves vertical position', () => {
  for (const p of Object.keys(patterns)) gazes.forEach((g,i) => {
    const a = project(pose(p, 'R', i).eyes.R);
    const b = project(pose(p, 'L', i - 2*g.x).eyes.L);
    assert.ok(Math.abs(a.x + b.x) < 1e-10);
    assert.equal(a.y, b.y);
  });
});

test('concomitant horizontal examples have a uniform angular offset on either side', () => {
  for (const side of ['R','L']) {
    const nasal = side === 'R' ? 1 : -1;
    for (const p of ['eso','exo']) {
      const offsets = gazes.map((_, i) => {
        const {eyes, target} = pose(p, side, i);
        assert.equal(eyes[side].pitch, target.pitch);
        return (eyes[side].yaw - target.yaw) * nasal;
      });
      assert.equal(new Set(offsets).size, 1);
      assert.ok(p === 'eso' ? offsets[0] > 0 : offsets[0] < 0);
    }
  }
});

test('sixth nerve illustration has greatest shortfall toward the affected side', () => {
  for (const [s,away,inward] of [['R',3,5],['L',5,3]]) {
    const gap = i => {
      const {eyes, target} = pose('sixth', s, i);
      return Math.abs(eyes[s].yaw - target.yaw);
    };
    assert.ok(gap(away) > gap(4) && gap(4) > gap(inward));
    assert.ok(pose('sixth',s,4).eyes[s].yaw * (s === 'R' ? 1 : -1) > 0);
  }
});

test('Brown illustration restricts elevation most on the up-and-in diagonal', () => {
  for (const [s,upIn,upOut] of [['R',2,0],['L',0,2]]) {
    const gap = i => {
      const {eyes, target} = pose('brown',s,i);
      return eyes[s].pitch - target.pitch;
    };
    assert.ok(gap(upIn) > gap(1) && gap(1) > gap(upOut));
    for (let i = 3; i < 9; i++) assert.equal(gap(i),0);
  }
});

test('a round covers each example once and offers every possible answer', () => {
  const ids = Object.keys(patterns).sort();
  for (const v of [0,.19,.5,.98]) {
    const trials = round(() => v);
    assert.deepEqual(trials.map(t => t.pattern).sort(), ids);
    for (const t of trials) assert.deepEqual([...t.options].sort(), ids);
  }
});

test('bad inputs cannot be displayed as aligned', () => {
  for (const args of [['missing','R',4],['sixth','?',2],['eso','L',9],['brown','R',-1]]) {
    assert.throws(() => pose(...args), RangeError);
  }
});
