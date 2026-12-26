/**
 * Walkers leave one point on the left and take an independent random step up or
 * down on every tick, so their heights at the right edge form a bell curve.
 *
 * The curve is live: it is drawn from where walkers have landed recently. The
 * pointer pushes walkers aside, and the curve takes whatever shape that leaves.
 * The dashed line is the undisturbed bell, for comparison.
 */
const STEPS = 190; // ticks to cross, about three seconds
const BINS = 72;
const RANGE = 3.2; // standard deviations covered on each side
const MEMORY = 0.988; // share of past landings kept each tick, about 1.5 seconds' worth
const BLUR = 0.24; // smoothing of the live curve, in standard deviations
const REACH = 1.6; // how far the pointer pushes, in standard deviations
const PUSH = 0.085; // strongest push per tick, in standard deviations
const OCHRE = '#f5b82e';

export function startWalk(root: HTMLElement) {
  const [trailCanvas, markCanvas] = [...root.querySelectorAll('canvas')];
  const trails = trailCanvas.getContext('2d')!;
  const marks = markCanvas.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let w = 0, h = 0, plot = 0, sigma = 0, count = 0, tick = 0;
  let ys = new Float32Array(0); // height of each walker, from the middle
  let ages = new Uint16Array(0);
  let landed = new Float32Array(BINS);
  let lone: number[] = [0]; // the whole path of walker 0, drawn in yellow
  let pointer: { x: number; y: number } | null = null;

  const bell = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
  const zOf = (bin: number) => -RANGE + ((bin + 0.5) * 2 * RANGE) / BINS;
  const kernel = Array.from({ length: BINS }, (_, d) => bell((d * 2 * RANGE) / BINS / BLUR) / BLUR);
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  function setup() {
    w = root.clientWidth;
    h = root.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [trailCanvas, markCanvas]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    plot = w - Math.min(w * 0.18, 180);
    sigma = h / (2 * RANGE);
    count = Math.round(Math.min(900, Math.max(400, w * 0.7)));
    ages = Uint16Array.from({ length: count }, () => Math.floor(Math.random() * STEPS));
    ys = Float32Array.from(ages, (age) => normal() * sigma * Math.sqrt(age / STEPS));
    ages[0] = ys[0] = 0;
    lone = [0];
    landed = new Float32Array(BINS);
    // Run ahead, so the first frame already shows a finished picture.
    for (let i = 0; i < 500; i++) step(i > 330);
    draw();
  }

  function step(paint = true) {
    tick++;
    const dx = plot / STEPS;
    const kick = (sigma / Math.sqrt(STEPS)) * Math.sqrt(3); // uniform step, matched variance
    const mid = h / 2;
    const reach = REACH * sigma, push = PUSH * sigma;
    if (paint && tick % 5 === 0) {
      trails.globalCompositeOperation = 'destination-out';
      trails.fillStyle = 'rgba(0,0,0,0.065)';
      trails.fillRect(0, 0, w, h);
      trails.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < BINS; i++) landed[i] *= MEMORY;
    trails.beginPath();
    for (let i = 0; i < count; i++) {
      const x = ages[i] * dx, y = ys[i];
      let next = y + (Math.random() * 2 - 1) * kick;
      if (pointer) {
        const ey = mid + y - pointer.y;
        const d = Math.hypot(x - pointer.x, ey);
        if (d < reach) next += (ey < 0 ? -1 : 1) * (1 - d / reach) * push;
      }
      if (paint && i > 0) {
        trails.moveTo(x, mid + y);
        trails.lineTo(x + dx, mid + next);
      }
      ys[i] = next;
      if (i === 0) lone.push(next);
      if (++ages[i] >= STEPS) {
        const bin = Math.floor(((next / sigma + RANGE) / (2 * RANGE)) * BINS);
        if (bin >= 0 && bin < BINS) landed[bin]++;
        ys[i] = ages[i] = 0;
        if (i === 0) lone = [0];
      }
    }
    if (paint) {
      trails.strokeStyle = 'rgba(214,226,255,0.13)';
      trails.lineWidth = 1;
      trails.stroke();
    }
  }

  function draw() {
    const mid = h / 2;
    marks.clearRect(0, 0, w, h);
    marks.lineJoin = marks.lineCap = 'round';

    // Curves grow to the right of a baseline at the edge of the plot.
    const base = plot + 8;
    const room = w - base - 12;
    const scale = (room * 0.72) / bell(0);
    const total = landed.reduce((a, b) => a + b, 0) || 1;
    const live = (bin: number) => {
      let sum = 0;
      for (let i = 0; i < BINS; i++) sum += landed[i] * kernel[Math.abs(i - bin)];
      return base + Math.min(room, (sum / total) * scale);
    };
    const curve = () => {
      for (let i = 0; i < BINS; i++) marks.lineTo(live(i), mid + zOf(i) * sigma);
    };
    marks.fillStyle = 'rgba(255,255,255,0.14)';
    marks.beginPath();
    marks.moveTo(base, mid + zOf(0) * sigma);
    curve();
    marks.lineTo(base, mid + zOf(BINS - 1) * sigma);
    marks.fill();

    marks.strokeStyle = 'rgba(255,255,255,0.6)';
    marks.lineWidth = 1.5;
    marks.setLineDash([3, 6]);
    marks.beginPath();
    for (let i = 0; i < BINS; i++) marks.lineTo(base + bell(zOf(i)) * scale, mid + zOf(i) * sigma);
    marks.stroke();
    marks.setLineDash([]);

    marks.strokeStyle = marks.fillStyle = OCHRE;
    marks.lineWidth = 2.5;
    marks.beginPath();
    curve();
    marks.stroke();

    // One walker, start to finish.
    marks.lineWidth = 1.75;
    marks.beginPath();
    lone.forEach((y, i) => marks.lineTo((i * plot) / STEPS, mid + y));
    marks.stroke();
    marks.beginPath();
    marks.arc(((lone.length - 1) * plot) / STEPS, mid + lone[lone.length - 1], 4, 0, 7);
    marks.fill();
  }

  const track = (e: PointerEvent) => {
    const box = root.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  root.addEventListener('pointermove', track);
  root.addEventListener('pointerdown', track);
  for (const type of ['pointerleave', 'pointercancel'] as const) root.addEventListener(type, () => (pointer = null));

  let frame = 0, last = 0, owed = 0, visible = true;
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    owed = Math.min(owed + (now - last) / (1000 / 60), 3); // same speed on any display
    last = now;
    if (owed < 1) return;
    for (; owed >= 1; owed--) step();
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !still.matches) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  let lastWidth = 0, lastHeight = 0;
  new ResizeObserver(() => {
    // Ignore the small height changes of phone browser bars.
    if (root.clientWidth === lastWidth && Math.abs(root.clientHeight - lastHeight) < 90) return;
    lastWidth = root.clientWidth;
    lastHeight = root.clientHeight;
    setup();
  }).observe(root);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(root);
  still.addEventListener('change', sync);
}
