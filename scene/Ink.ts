// The caller positions the canvas at the origin of the tattoo group in ink.svg.
export function drawAndroid(c: CanvasRenderingContext2D, t: number) {
  const { PI, sin, cos } = Math;
  const phase = (start: number, end: number) => {
    const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return u * u * (3 - 2 * u);
  };
  const wake = phase(0, .35);
  const raise = phase(.15, .55);
  const wave = phase(.48, 1);
  const blink = phase(.03, .14) - phase(.14, .26);
  const bounce = phase(.12, .38) - phase(.38, .6) + .42 * (phase(.6, .76) - phase(.76, 1));
  const wobble = sin(PI * 5 * wake) * (1 - wake) + .55 * sin(PI * 4 * wave);
  const angle = 2.37 * raise + .34 * sin(PI * 4 * wave);

  c.save();
  c.strokeStyle = c.fillStyle = "#000";
  c.lineWidth = 17;
  c.lineCap = c.lineJoin = "round";
  c.translate(0, -6 * wake - 15 * bounce);

  c.stroke(new Path2D("M170 220 V330 Q170 346 187 346 H204 V382 A17 17 0 0 0 238 382 V346 H274 V382 A17 17 0 0 0 308 382 V346 H325 Q342 346 342 330 V220"));
  c.stroke(new Path2D("M170 238 A19 19 0 0 0 132 238 V297 A19 19 0 0 0 170 297"));

  // Keep the head attached at the shoulders as it leans into the wave.
  c.save();
  const lean = .085 * raise;
  c.transform(1, 0, -lean, 1, 220 * lean, 0);
  c.stroke(new Path2D("M170 220 A86 86 0 0 1 342 220 Z"));
  for (const sign of [-1, 1]) {
    c.beginPath();
    c.moveTo(256 + sign * 49, 147);
    c.lineTo(256 + sign * (72 + 6 * wake) + 15 * wobble, 110 - 4 * bounce + sign * 6 * wobble);
    c.stroke();

    const x = 256 + sign * 35 + 4 * raise;
    const ry = 11.5 * (1 - .84 * blink);
    c.beginPath();
    c.ellipse(x, 184, 11.5, ry, 0, 0, 2 * PI);
    c.fill();
  }
  c.restore();

  // Rotate the forearm around its round shoulder, keeping its base joined.
  const dx = 59 * sin(angle), dy = 59 * cos(angle);
  c.beginPath();
  c.arc(361, 238, 19, PI, 2 * PI - angle);
  c.arc(361 + dx, 238 + dy, 19, -angle, PI - angle);
  if (angle > 0) c.arc(361, 238, 19, PI - angle, PI);
  c.stroke();

  if (raise > 0) {
    c.globalAlpha *= phase(.38, .56);
    c.lineWidth = 10;
    c.translate(361 + dx, 238 + dy);
    const reach = 63 + 6 * sin(PI * 4 * wave);
    for (const a of [-1.25, -.58, .09]) {
      c.beginPath();
      c.moveTo(40 * cos(a), 40 * sin(a));
      c.lineTo(reach * cos(a), reach * sin(a));
      c.stroke();
    }
  }
  c.restore();
}

// Each person forms part of the final ring, centred at (0, 0), radius 99.
export function drawTeam(c: CanvasRenderingContext2D, t: number, portal = 0) {
  const { PI, sin, cos } = Math;
  const ease = (u: number) => .5 - .5 * cos(PI * Math.max(0, Math.min(1, u)));
  const mix = (a: number, b: number, u: number) => a + (b - a) * u;
  const gather = ease(t / .78);
  const pulse = sin(PI * gather);
  const turn = ease(portal / .52);
  const reach = ease((portal - .35) / .48);
  const open = ease((portal - .57) / .43);
  const ring = 99;
  const third = 2 * PI / 3;
  const gap = .47;

  c.save();
  c.strokeStyle = "#000";
  c.lineWidth = 14;
  c.lineCap = c.lineJoin = "round";

  // The short links lengthen toward the next pair of outstretched arms.
  for (const side of [-1, 1]) {
    const sweep = .27 + .66 * ease((t - (side === 1 ? .15 : 0)) / .67);
    const start = -PI / 2 + side * gap;
    c.beginPath();
    c.arc(0, 0, ring - 3 * pulse * (1 - turn), start,
      start + side * mix(sweep, third - 2 * gap, reach), side < 0);
    c.stroke();
  }
  const span = mix(.055 + .145 * ease((t - .45) / .55), third / 2 - gap, reach);
  c.beginPath();
  c.arc(0, 0, ring, PI / 2 - span, PI / 2 + span);
  c.stroke();

  // Heads rise to the rim as shoulders unfold into circular arcs.
  for (const side of [0, -1, 1]) {
    const lift = sin(PI * ease((t - (side === 1 ? .18 : .08)) / .82));
    const x = side * (78 - 9 * gather);
    const y = side ? 28 - 3 * gather - 9 * lift : -70 + 7 * gather - 4 * pulse;
    const angle = side * third;
    const radius = 75 + (ring - 75) * open;
    const scale = 1 - .41 * ease(portal / .31);
    const head = 19 * scale * (1 - open);

    c.save();
    c.translate(mix(x, radius * sin(angle), turn), mix(y, -radius * cos(angle), turn));
    c.rotate(angle * turn);
    if (head > 0) {
      c.beginPath();
      c.arc(0, 0, head, 0, 2 * PI);
      c.stroke();
    }

    // Circular Bézier handles keep the join with the two neighbours tangent.
    const handle = (4 / 3) * ring * Math.tan(gap / 2);
    const w = mix(34 * scale, ring * sin(gap), reach);
    const h = mix(61 * scale, radius - ring * cos(gap), open);
    const cx = mix(34 * scale, w - handle * cos(gap), reach);
    const cy = mix(30 * scale, h - handle * sin(gap), open);
    c.beginPath();
    c.moveTo(-w, h);
    c.bezierCurveTo(-cx, cy, cx, cy, w, h);
    c.stroke();
    c.restore();
  }
  c.restore();
}

// North is local −Y. The needle settles through progressively smaller swings.
export function drawCompass(ctx: CanvasRenderingContext2D, progress: number) {
  const { PI, cos } = Math;
  const t = Math.max(0, Math.min(1, progress));
  const swing = (start: number, end: number) =>
    .5 - .5 * cos(PI * Math.max(0, Math.min(1, (t - start) / (end - start))));
  const degrees = 122 - 146 * swing(0, .48) + 32 * swing(.48, .72)
    - 10 * swing(.72, .89) + 2 * swing(.89, 1);

  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = "#000";
  ctx.lineJoin = ctx.lineCap = "round";

  // Leave the ring open around a hand-lettered north mark.
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 99, -PI / 2 + .28, 1.5 * PI - .28);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-10, -86);
  ctx.lineTo(-10, -113);
  ctx.lineTo(10, -86);
  ctx.lineTo(10, -113);
  ctx.stroke();

  for (let i = 1; i < 16; i++) {
    ctx.save();
    ctx.rotate(i * PI / 8);
    if (i % 4 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, -118);
      ctx.lineTo(10, -99);
      ctx.lineTo(0, -79);
      ctx.lineTo(-10, -99);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.lineWidth = i % 2 ? 6 : 8;
      ctx.beginPath();
      ctx.moveTo(0, -96);
      ctx.lineTo(0, i % 2 ? -89 : -83);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Solid north point, open tail, and a clear central pivot.
  ctx.rotate(degrees * PI / 180);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(0, -69);
  ctx.lineTo(19, 0);
  ctx.lineTo(0, 65);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-19, 0);
  ctx.lineTo(0, -69);
  ctx.lineTo(19, 0);
  ctx.arc(0, 0, 10, 0, PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, 2 * PI);
  ctx.stroke();
  ctx.restore();
}

// A pulse splits at each junction. The branches curl onto a shared rim.
export function drawAI(ctx: CanvasRenderingContext2D, activation: number, portal: number) {
  const { PI, sin, cos } = Math;
  const ease = (u: number) => .5 - .5 * cos(PI * Math.max(0, Math.min(1, u)));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const open = ease(portal);
  const seal = ease((portal - .52) / .48);
  const rim = mix(17, 99, open);
  const sector = PI / 3;
  const mint = "#72ffda";
  const core = "#eefff9";
  const alpha = ctx.globalAlpha;
  type Point = [number, number];
  const polar = (r: number, a: number): Point => [r * cos(a), r * sin(a)];

  function circle([x, y]: Point, r: number, color: string, width = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI * 2);
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  ctx.save();
  ctx.lineJoin = ctx.lineCap = "round";
  const pulses: Point[] = [];
  const nodes: Point[] = [];
  const angle = -PI / 2 + open * sector;

  // Trace the same quadratic for the ink and the travelling light.
  function branch(a: Point, b: Point, c: Point, t: number, width: number) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.quadraticCurveTo(...b, ...c);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = width;
    ctx.stroke();
    if (t > 0) {
      const u = Math.min(t, 1);
      const at = (i: number) => mix(mix(a[i], b[i], u), mix(b[i], c[i], u), u);
      pulses.push([at(0), at(1)]);
    }
  }

  ctx.globalAlpha = alpha * (1 - seal);
  for (let i = 0; i < 6; i++) {
    const a = angle + i * sector;
    const time = (activation - (i % 3) * .075) / .85;
    const bend = (i % 2 ? .14 : -.14) * (1 - open);
    const hub = polar(mix(i % 2 ? 52 : 61, 99, open), a + bend);
    nodes.push(hub);
    branch(polar(rim, a), polar(mix(42, 99, open), a), hub, time / .44, 8);
    for (const sign of [-1, 1]) {
      const tip = polar(mix(sign < 0 ? 87 : 103, 99, open), a + sign * .29);
      nodes.push(tip);
      branch(hub, polar(mix(78, 99, open), a + bend), tip,
        (time - .44) / (sign < 0 ? .43 : .56), 6);
    }
    const next = polar(mix(i % 2 ? 61 : 52, 99, open), a + sector - bend);
    branch(hub, polar(mix(36, 114, open), a + sector / 2), next, 0, 4);
  }

  nodes.forEach((point, i) => circle(point, i % 3 === 0 ? 11 : 9, "#000"));
  for (const point of pulses) {
    circle(point, 14, "rgba(114,255,218,.26)");
    circle(point, 6, mint);
    circle(point, 3, core);
  }

  ctx.globalAlpha = alpha;
  circle([0, 0], rim, "#000", 9 + 6 * open);
  const light = ease(activation * 5 + portal * 4);
  if (light > 0) {
    ctx.globalAlpha = alpha * light;
    const glow = ctx.createRadialGradient(0, 0, Math.max(0, rim - 19), 0, 0, rim + 19);
    glow.addColorStop(0, "rgba(114,255,218,0)");
    glow.addColorStop(.5, "rgba(114,255,218,.76)");
    glow.addColorStop(1, "rgba(114,255,218,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-118, -118, 236, 236);
    circle([0, 0], rim, mint, 4 + 6 * open);
    circle([0, 0], rim, core, 2 + 2 * open);
  }
  ctx.restore();
}

// A single drop compresses on contact, then lifts out of the spreading rings.
export function drawRipple(ctx: CanvasRenderingContext2D, activation: number) {
  const { PI, sin, cos } = Math;
  const t = Math.max(0, Math.min(1, activation));
  const phase = (start: number, end: number) =>
    .5 - .5 * cos(PI * Math.max(0, Math.min(1, (t - start) / (end - start))));
  const fall = Math.min(1, t / .32) ** 2;
  const rebound = phase(.32, .76);
  const settle = phase(.76, 1);
  const splash = phase(.32, .63);
  const alpha = ctx.globalAlpha;

  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.translate(0, 35);

  // Break the far edges to leave negative space behind the falling drop.
  function etch(radius: number, from: number, to: number, width: number, color = "#000") {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * .37, 0, from * PI, to * PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  for (let i = 0; i < 3; i++) {
    const spread = phase(.32 + .09 * i, .79 + .1 * i);
    const radius = [89, 61, 33][i] * (1 - .22 * fall) + [48, 37, 22][i] * spread;
    const weight = 6 + 2 * sin(PI * spread);
    etch(radius, -.36, .51, weight);
    etch(radius, .56, 1.33, weight);
    etch(radius - 8, .06 + .08 * i, .36 + .05 * i, 2.8);
    etch(radius - 8, .73, .94, 2.8);
    if (spread > 0) {
      ctx.globalAlpha = alpha * spread;
      etch(radius, .16 + .08 * i, .3 + .08 * i, 3.5);
      ctx.globalAlpha = alpha;
    }
  }

  // The travelling droplets settle into short engraved rays.
  if (splash > 0) {
    ctx.globalAlpha = alpha * splash;
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const angle = .62 + i * .29 + sign * .04;
        const reach = splash * (91 - i * 7) + 10 * sin(PI * splash);
        const x = sign * sin(angle), y = -cos(angle);
        ctx.beginPath();
        ctx.moveTo(x * reach, y * reach);
        ctx.lineTo(x * (reach - 11 + i * 3), y * (reach - 11 + i * 3));
        ctx.lineWidth = i === 1 ? 8 : 5;
        ctx.strokeStyle = "#000";
        ctx.stroke();
      }
    }
    ctx.globalAlpha = alpha;
  }

  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(0, 0, 14 + 8 * fall, 5 + 2 * splash, 0, 0, PI * 2);
  ctx.fill();

  // Anchor the rounded base at the impact point even while the drop flattens.
  ctx.translate(0, -49 * (1 - fall) - 53 * rebound + 13 * settle);
  ctx.scale(1 - .37 * fall + .42 * rebound, 1 - .93 * fall + .93 * rebound);
  ctx.beginPath();
  ctx.moveTo(0, -97);
  ctx.bezierCurveTo(-6, -72, -34, -56, -34, -33);
  ctx.bezierCurveTo(-34, 11, 34, 11, 34, -33);
  ctx.bezierCurveTo(34, -56, 6, -72, 0, -97);
  ctx.closePath();
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, -40);
  ctx.quadraticCurveTo(-23, -20, -4, -14);
  ctx.lineWidth = 6;
  ctx.stroke();
  if (splash > 0) {
    ctx.globalAlpha = alpha * splash;
    ctx.beginPath();
    ctx.moveTo(9, -17);
    ctx.quadraticCurveTo(27, -29, 13, -52);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  ctx.restore();
}

// The crest opens into a sawtooth skyline, leaving a pair of swells below.
export function drawBeyond(ctx: CanvasRenderingContext2D, t: number) {
  const { PI, sin, cos } = Math;
  const phase = (from: number, to: number) =>
    .5 - .5 * cos(PI * Math.max(0, Math.min(1, (t - from) / (to - from))));
  const rise = phase(.08, .92);
  const curl = sin(PI * phase(0, .52));
  const mix = (a: number, b: number) => a + (b - a) * rise;
  const alpha = ctx.globalAlpha;

  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = "#000";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-118, 51);

  // Replace each quadratic control with the midpoint of its mountain facet.
  let x = -118, y = 51;
  function facet(cx: number, cy: number, wx: number, wy: number, mx: number, my: number) {
    ctx.quadraticCurveTo(mix(cx, (x + mx) / 2), mix(cy, (y + my) / 2),
      mix(wx, mx), mix(wy, my));
    x = mx;
    y = my;
  }
  facet(-83, 47, -58, 12, -89, 11);
  facet(-46, -5, -31, -24, -77, 3);
  facet(-10, -50 - curl * 13, 19, -49 - curl * 13, -57, -30);
  facet(48, -48 - curl * 13, 60, -26, -34, -3);
  facet(66, -15, 65 - curl * 8, -3 + curl * 9, -18, -23);
  facet(48 - curl * 6, -23 + curl * 9, 29, -17, 7, -68);
  facet(4, -9, 11, 20, 33, -26);
  facet(16, 43, 41, 52, 48, -14);
  facet(63, 60, 85, 49, 64, -35);
  facet(101, 41, 118, 45, 118, 45);
  ctx.stroke();

  // Fine marks under the lip give way to snow lines and shaded rock faces.
  ctx.lineWidth = 5;
  ctx.globalAlpha = alpha * (1 - phase(.16, .43));
  ctx.stroke(new Path2D("M-79 54 Q-57 43 -37 12 T6 -31 M-55 59 Q-32 44 -17 14 M-3 27 Q-1 48 19 57"));
  ctx.globalAlpha = alpha * phase(.69, .98);
  ctx.stroke(new Path2D("M-73 -4 L-60 -9 -52 -3 -48 -11 M-15 -28 L-3 -32 5 -25 14 -36 24 -32 M54 -20 L63 -15 69 -20"));
  ctx.fill(new Path2D("M7 -65 L13 -39 31 -15 Z M-55 -25 L-48 -2 -32 9 Z M65 -31 L72 -7 94 18 Z"));
  ctx.globalAlpha = alpha;

  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-104, 76);
  ctx.bezierCurveTo(-55, 84, -25, mix(44, 13), 18, mix(70, 38));
  ctx.quadraticCurveTo(57, mix(94, 60), 105, mix(69, 64));
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-71, 96);
  ctx.quadraticCurveTo(-32, mix(72, 49), 4, mix(91, 73));
  ctx.quadraticCurveTo(32, mix(106, 92), 68, 91);
  ctx.stroke();

  // Four engraved stars brighten in sequence as the summit rises.
  const stars = [[-95, -44, 10], [-61, -88, 18], [32, -102, 11], [88, -67, 16]];
  stars.forEach(([sx, sy, radius], i) => {
    const glint = sin(PI * phase(.11 * i, .6 + .11 * i));
    const r = radius * (.86 + .14 * rise + .32 * glint);
    ctx.save();
    ctx.translate(sx, sy - 3 * glint);
    ctx.scale(r * .83, r);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    for (let j = 0; j < 4; j++) {
      ctx.quadraticCurveTo(.12, -.12, 1, 0);
      ctx.rotate(PI / 2);
    }
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}


// The arrow seats in the bullseye before the three rings respond.
export function drawImpact(c: CanvasRenderingContext2D, t: number) {
  c.save()
  c.lineCap=c.lineJoin='round'
  c.strokeStyle=c.fillStyle='#17161a'
  for(let i=0;i<3;i++){
    const pulse=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.35-i*.13)/.37)))
    c.beginPath()
    c.arc(0,0,23+27*i+5*pulse,-.64,Math.PI*2-1.02)
    c.lineWidth=7+2*pulse
    c.stroke()
  }
  c.beginPath()
  c.arc(0,0,8,0,Math.PI*2)
  c.fill()
  c.rotate(-.83)
  const flight=32*(1-Math.min(1,t/.35)**3)
  c.translate(flight,0)
  c.lineWidth=7
  c.stroke(new Path2D('M0 0 H118 M17 -9 L0 0 L17 9 M81 0 L99 -17 H120 L104 0 L120 17 H99 Z'))
  c.restore()
}
