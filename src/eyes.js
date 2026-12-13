// Orthographic projection of two globes. All shading and iris detail are drawn
// locally. The neutral surround keeps the eye positions readable at small sizes.
(function (root) {
  'use strict';
  const tau = 2 * Math.PI;
  const rad = Math.PI / 180;
  const disk = (ctx, x, y, r, fill) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  function randomSource(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function radial(ctx, r, colors) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [position, color] of colors) g.addColorStop(position, color);
    return g;
  }
  function makeIris(seed) {
    const random = randomSource(seed);
    const bitmap = document.createElement('canvas');
    bitmap.width = bitmap.height = 600;
    const c = bitmap.getContext('2d');
    c.translate(300, 300);
    disk(c, 0, 0, 296, radial(c, 296, [
      [0, '#06151a'], [.32, '#10222c'], [.38, '#ac8448'], [.5, '#6c805e'],
      [.63, '#417d83'], [.8, '#40828a'], [.94, '#153e4c'], [1, '#0a1925']
    ]));
    // Layered, branching iris fibres. Stable seeds keep anatomy fixed during motion.
    for (let i = 0; i < 3200; i++) {
      c.save();
      const a = tau * random();
      c.rotate(a);
      const f = Math.sin(a * 19) * 9 + Math.sin(a * 37) * 6 + Math.sin(a * 73) * 4;
      const start = 85 + random() * 80 + f;
      const end = 180 + random() * 107;
      const bend = random() * 14 - 7;
      c.beginPath();
      c.moveTo(start, bend);
      c.bezierCurveTo(start + 33, -bend, 175 + f, 2 * bend, end, 0);
      c.lineWidth = random() * 3 + .5;
      c.strokeStyle = random() < .52 ? 'rgba(3,25,38,.31)' : 'rgba(180,239,213,.22)';
      c.stroke();
      if (i % 3 === 0) {
        c.beginPath();
        c.moveTo(95, 0);
        c.lineTo(130 + f + random() * 30, bend);
        c.strokeStyle = random() < .62 ? '#f5b65a60' : '#33271380';
        c.stroke();
      }
      c.restore();
    }
    disk(c, 0, 0, 296, radial(c, 296, [[0, '#0000'], [.8, '#0000'], [.95, '#061b2c99'], [1, '#051826']]));
    disk(c, 0, 0, 103, '#081d22');
    disk(c, 0, 0, 99, '#030c14');
    return bitmap;
  }

  function lids(c, lift, nose) {
    c.beginPath();
    c.moveTo(-158, nose * 4);
    c.bezierCurveTo(-90, -105 + lift, 61, -122 + lift, 158, -nose * 4);
    c.bezierCurveTo(93, 87 + lift * .43, -77, 93 + lift * .43, -158, nose * 4);
    c.closePath();
  }
  function project({yaw, pitch}) {
    const a = yaw * rad, b = pitch * rad;
    // Rotate Ry(a) Rx(-b), then drop z. The iris is a circular section of
    // the sphere. Its centre is 158 drawing units from the globe centre.
    return {x: 158 * Math.sin(a) * Math.cos(b), y: 158 * Math.sin(b),
      xx: Math.cos(a), xy: 0, yx: -Math.sin(a) * Math.sin(b), yy: Math.cos(b)};
  }

  function eye(c, location, rotation, nose, texture, reference) {
    c.save();
    c.translate(location, 128);
    const lift = rotation.pitch * 1.45;
    const p = project(rotation);
    // Orbital depth and lid contour.
    c.save();
    c.scale(1, .72);
    disk(c, 0, 0, 206, radial(c, 206, [[0, '#030d17'], [.6, '#030d17b0'], [1, '#051a2a00']]));
    c.restore();
    c.beginPath();
    c.moveTo(-155, -18);
    c.bezierCurveTo(-99, -118 + lift, 64, -145 + lift, 152, -21);
    c.lineWidth = 1.7;
    c.strokeStyle = '#7aafbe47';
    c.stroke();
    lids(c, lift, nose);
    c.strokeStyle = '#050e17';
    c.lineWidth = 9;
    c.stroke();
    c.save();
    c.clip();
    const globe = c.createRadialGradient(-20, -10, 10, 0, 0, 173);
    globe.addColorStop(0, '#fffdf2');
    globe.addColorStop(.55, '#f0f2ee');
    globe.addColorStop(.84, '#bbc8d0');
    globe.addColorStop(1, '#738795');
    c.fillStyle = globe;
    c.fillRect(-165, -120, 330, 240);
    // Fine conjunctival vessels running in from both canthi.
    const random = randomSource(22 + nose);
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 18; i++) {
        const y = random() * 85 - 43;
        const x = sign * (74 + 57 * random());
        const dy = random() * 14 - 7;
        c.beginPath();
        c.moveTo(sign * 156, y * .5);
        c.bezierCurveTo(sign * 131, y, x + sign * 21, y - dy, x, y + dy);
        c.lineWidth = random() * .85 + .3;
        c.strokeStyle = '#ac657135';
        c.stroke();
      }
    }
    c.save();
    c.scale(nose, 1);
    const corner = c.createLinearGradient(123, 0, 156, 0);
    corner.addColorStop(0, '#c88c9000');
    corner.addColorStop(1, '#c7868e');
    c.fillStyle = corner;
    c.fillRect(123, -36, 36, 72);
    c.restore();

    c.save();
    c.transform(p.xx, p.xy, p.yx, p.yy, p.x, p.y);
    c.drawImage(texture, -75, -75, 150, 150);
    c.restore();
    // The upper lid casts a soft shadow. The lower margin catches a thin highlight.
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.moveTo(-158, nose * 4);
      c.bezierCurveTo(-90, -105 + lift, 61, -122 + lift, 158, -nose * 4);
      c.strokeStyle = '#07132410';
      c.lineWidth = 6 + i * 3.4;
      c.stroke();
    }
    const highlight = c.createLinearGradient(p.x, p.y - 58, p.x, p.y + 8);
    highlight.addColorStop(0, '#deffff46');
    highlight.addColorStop(1, '#c8faff00');
    disk(c, p.x, p.y - 1, 64, highlight);
    disk(c, p.x * .82 - 24, p.y * .81 - 26, 8, '#ffffffda');
    disk(c, p.x * .82 - 12, p.y * .81 - 34, 3.1, '#ffffffac');
    disk(c, p.x + 34, p.y + 32, 2.3, '#ffffff6e');
    c.restore();
    c.beginPath();
    c.moveTo(158, -nose * 4);
    c.bezierCurveTo(93, 87 + lift * .43, -77, 93 + lift * .43, -158, nose * 4);
    c.lineWidth = 2.6;
    c.strokeStyle = '#bedce695';
    c.stroke();
    if (reference) {
      const ref = project(reference);
      c.beginPath();
      c.arc(ref.x, ref.y, 29, 0, tau);
      c.strokeStyle = '#082b36';
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = '#73ffe0';
      c.lineWidth = 2.8;
      c.setLineDash([7, 4]);
      c.stroke();
    }
    c.restore();
  }

  function createView() {
    const right = makeIris(443);
    const left = makeIris(774);
    function draw(canvas, pose, guide) {
      const w = Math.max(2, Math.min(2200, Math.round(canvas.clientWidth * Math.min(3, devicePixelRatio || 1))));
      if (canvas.width !== w) {
        canvas.width = w;
        canvas.height = Math.round(w * 250 / 860);
      }
      const c = canvas.getContext('2d');
      c.setTransform(w / 860, 0, 0, canvas.height / 250, 0, 0);
      c.clearRect(0, 0, 860, 250);
      const ref = guide && pose.target;
      eye(c, 213, pose.eyes.R, 1, right, ref);
      eye(c, 647, pose.eyes.L, -1, left, ref);
    }
    return draw;
  }

  if (typeof module !== 'undefined') module.exports = {project};
  else root.createGazeView = createView;
})(globalThis);
