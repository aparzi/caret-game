/**
 * Caret: a tiny platformer where the ground is source code.
 * No dependencies. The simulation (createState, step) never touches the DOM,
 * so it can be unit-tested; CaretGame handles canvas, input and sound.
 */

// ---------- Levels ----------

export interface Line {
  /** Source text. Its length decides how wide the platform is. */
  t: string;
  /** Row, 0 (low) to 4 (high). */
  r: number;
  /** Horizontal gap from the previous line, in pixels. */
  g?: number;
  /**
   * async: floats up and down. old: deprecated, gives way.
   * if: solid only once the signal in `need` is set.
   * defer: loads when the player gets close. effect: launches the player.
   */
  k?: 'async' | 'old' | 'if' | 'defer' | 'effect';
  /** Name of the signal this line's orb sets. */
  sets?: string;
  /** Name of the signal an 'if' line or a guard reads. */
  need?: string;
  /** Closes the way until the signal in `need` is set. */
  guard?: boolean;
  /** Service to pick up here: one more jump in the air. */
  inject?: string;
  /** Link that navigates to the next line. */
  link?: string;
  /** Explanation to show when the player lands here. */
  tip?: keyof typeof TIPS;
  /** Put a bug with this Angular error code on this line. */
  bug?: keyof typeof ERRORS;
  /** Red squiggle: [offset, width] in pixels from the start of the line. */
  err?: [number, number];
}

export interface Level {
  file: string;
  hint: string;
  lines: Line[];
}

/** Shown once per level, the first time the player meets the concept. */
export const TIPS = {
  signal: ['signal.set()', 'Everything that reads this signal updates.'],
  computed: ['computed()', 'A derived value, cached until a dependency changes.'],
  effect: ['effect()', 'Runs again when a signal it reads changes.'],
  if: ['@if', 'This block exists only while its condition is true.'],
  for: ['@for', 'track tells Angular which item is which.'],
  defer: ['@defer', 'Loads its code later, here when it enters the viewport.'],
  old: ['*ngIf, *ngFor', 'Deprecated. Use @if and @for instead.'],
  async: ['resource()', 'Async data, exposed as signals.'],
  inject: ['inject()', 'Ask for a service. This one adds a jump in the air.'],
  guard: ['canActivate', 'The route opens only if the guard says yes.'],
  link: ['routerLink', 'Changes the view without reloading the page.'],
} as const;

export const ERRORS = {
  NG0100: 'NG0100: Expression has changed after it was checked',
  NG0200: 'NG0200: Circular dependency in DI detected',
  NG0201: 'NG0201: No provider found',
  NG0500: 'NG0500: Hydration node mismatch',
  NG0955: 'NG0955: Track expression resulted in duplicated keys',
  NG04002: 'NG04002: Cannot match any routes',
} as const;

export const LEVELS: Level[] = [
  {
    file: 'counter.ts',
    hint: 'Signals. Touch a signal to set it, and the blocks that read it appear.',
    lines: [
      { t: "import { Component, signal } from '@angular/core';", r: 0 },
      { t: '@Component({', r: 1, g: 70 },
      { t: "selector: 'app-counter',", r: 2, g: 80 },
      { t: '})', r: 1, g: 90 },
      { t: 'export class Counter {', r: 0, g: 80, bug: 'NG0100' },
      { t: 'open = signal(false);', r: 1, g: 90, sets: 'open' },
      { t: '@if (open()) {', r: 2, g: 110, k: 'if', need: 'open' },
      { t: '<b>{{ count() }}</b>', r: 2, g: 100, k: 'if', need: 'open' },
      {
        t: 'double = computed(() => this.count() * 2);',
        r: 1,
        g: 110,
        tip: 'computed',
        err: [250, 60],
        bug: 'NG0100',
      },
      { t: 'effect(() => log());', r: 0, g: 100, k: 'effect' },
      { t: 'inc() { this.count.update(n => n + 1); }', r: 4, g: 110, bug: 'NG0100' },
      { t: '} // build me', r: 2, g: 130 },
    ],
  },
  {
    file: 'dashboard.html',
    hint: 'Templates. Deferred blocks load as you get close. Deprecated ones give way.',
    lines: [
      { t: '<h1>Hi {{ user().name }}</h1>', r: 0 },
      { t: '*ngIf="items"', r: 1, g: 100, k: 'old' },
      { t: '*ngFor="let i of items"', r: 2, g: 100, k: 'old' },
      {
        t: '@for (item of items(); track item.id) {',
        r: 1,
        g: 110,
        tip: 'for',
        bug: 'NG0955',
        err: [250, 60],
      },
      { t: '} @empty { <p>Nothing yet</p> }', r: 2, g: 110 },
      { t: '@defer (on viewport) {', r: 2, g: 130, k: 'defer' },
      { t: '<heavy-chart />', r: 3, g: 120, k: 'defer' },
      { t: '} @placeholder { <skeleton-box /> }', r: 1, g: 120, bug: 'NG0500' },
      { t: '(click)="menu.set(true)"', r: 0, g: 100, sets: 'menu' },
      { t: '@if (menu()) {', r: 1, g: 120, k: 'if', need: 'menu' },
      { t: '<app-menu />', r: 2, g: 120, k: 'if', need: 'menu' },
      { t: '@defer (on idle) {', r: 3, g: 130, k: 'defer' },
      { t: '} <!-- build me -->', r: 1, g: 130 },
    ],
  },
  {
    file: 'cart.store.ts',
    hint: 'Services. Inject one to jump once more in the air: a wide gap is coming.',
    lines: [
      { t: "@Injectable({ providedIn: 'root' })", r: 0 },
      { t: 'export class CartStore {', r: 1, g: 90, bug: 'NG0200' },
      { t: 'boost = inject(Boost);', r: 0, g: 100, inject: 'Boost' },
      { t: 'items = resource({ loader });', r: 1, g: 330, err: [190, 50] },
      { t: 'items.value()', r: 2, g: 120, k: 'async' },
      { t: 'items.isLoading()', r: 3, g: 120, k: 'async' },
      {
        t: 'total = computed(() => sum(this.items.value()));',
        r: 1,
        g: 120,
        tip: 'computed',
        bug: 'NG0201',
        err: [330, 60],
      },
      { t: 'effect(() => this.save());', r: 0, g: 100, k: 'effect' },
      { t: 'add(item: Item) {', r: 4, g: 120 },
      { t: 'items.reload()', r: 2, g: 200, k: 'async' },
      { t: '}', r: 2, g: 150 },
      { t: '} // build me', r: 1, g: 130 },
    ],
  },
  {
    file: 'app.routes.ts',
    hint: 'Routing. Log in to get past the guard, then let the router carry you.',
    lines: [
      { t: 'export const routes: Routes = [', r: 0 },
      { t: "{ path: 'login', component: Login },", r: 1, g: 90, bug: 'NG04002' },
      { t: 'user.set(me);', r: 2, g: 110, sets: 'user' },
      { t: "{ path: 'admin', canActivate: [isLoggedIn],", r: 1, g: 120, guard: true, need: 'user' },
      { t: 'loadComponent: () =>', r: 2, g: 120, k: 'defer' },
      { t: "import('./admin') },", r: 3, g: 120, k: 'defer' },
      { t: '<a routerLink="/shop">Shop</a>', r: 1, g: 120, link: '/shop', err: [150, 50] },
      { t: '<router-outlet />', r: 2, g: 900 },
      { t: 'effect(() => track(url()));', r: 0, g: 100, k: 'effect' },
      { t: "{ path: '**', component: NotFound },", r: 4, g: 120, bug: 'NG04002' },
      { t: '@if (user()) {', r: 2, g: 140, k: 'if', need: 'user' },
      { t: ']; // build me', r: 1, g: 130 },
    ],
  },
];

// ---------- Simulation ----------

export const VIEW_H = 420;
const CH = 12;
const PAD = 14;
const GROUND = 330;
const ROW = 50;
const RUN = 235;
const GRAVITY = 1800;
const PW = 20;
const PH = 38;

export interface Input {
  left: boolean;
  right: boolean;
  jump: boolean;
  dash: boolean;
}

interface Platform {
  x: number;
  y: number;
  base: number;
  w: number;
  t: string;
  k: '' | NonNullable<Line['k']>;
  need: string;
  tip: Tip | '';
  err: [number, number] | null;
  /** Seconds since a deprecated line was first stepped on. */
  worn: number;
  /** Seconds since a deferred line started loading. */
  load: number;
}
type Tip = keyof typeof TIPS;
interface Item {
  kind: 'signal' | 'inject' | 'link' | 'guard';
  x: number;
  y: number;
  name: string;
  to: number;
  used: boolean;
}
interface Bug {
  x: number;
  y: number;
  a: number;
  b: number;
  dir: number;
  alive: boolean;
  code: keyof typeof ERRORS;
}
interface Semi {
  x: number;
  y: number;
  got: boolean;
}

export type SimEvent =
  'jump' | 'dash' | 'semi' | 'fix' | 'crash' | 'win' | 'set' | 'bounce' | 'route';

export interface State {
  time: number;
  lines: Platform[];
  bugs: Bug[];
  semis: Semi[];
  items: Item[];
  /** Names of the signals set so far. */
  set: string[];
  tip: Tip | '';
  tipTime: number;
  seen: Tip[];
  /** Extra jumps in the air, from injected services. */
  extra: number;
  launched: boolean;
  /** Seconds since the last signal was set, for the component tree. */
  pulse: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  on: number;
  safe: number;
  air: number;
  coyote: number;
  buffer: number;
  dash: number;
  cool: number;
  shield: number;
  dead: number;
  got: number;
  crashes: number;
  message: string;
  won: boolean;
  prevJump: boolean;
  prevDash: boolean;
  goal: number;
  events: SimEvent[];
}

export function createState(level: Level): State {
  let x = 0;
  const lines: Platform[] = [];
  const bugs: Bug[] = [];
  const semis: Semi[] = [];
  const items: Item[] = [];
  for (const [n, l] of level.lines.entries()) {
    x += l.g ?? 0;
    const w = l.t.length * CH + PAD * 2;
    const y = GROUND - l.r * ROW;
    lines.push({
      x,
      y,
      base: y,
      w,
      t: l.t,
      k: l.k ?? '',
      err: l.err ?? null,
      worn: 0,
      load: 0,
      need: l.need ?? '',
      tip: l.tip ?? (l.k || ''),
    });
    const item = (kind: Item['kind'], at: number, name: string) =>
      items.push({ kind, x: x + at, y, name, to: n + 1, used: false });
    if (l.sets) item('signal', w * 0.6, l.sets);
    if (l.inject) item('inject', w * 0.6, l.inject);
    if (l.link) item('link', w - 40, l.link);
    if (l.guard) item('guard', w * 0.6, l.need ?? '');
    if (l.bug)
      bugs.push({
        x: x + w * 0.7,
        y,
        a: x + 110,
        b: x + w - 16,
        dir: -1,
        alive: true,
        code: l.bug,
      });
    const count = Math.max(1, Math.floor(w / 130));
    for (let i = 0; i < count; i++) {
      semis.push({ x: x + ((i + 0.5) * w) / count, y: y - (i % 2 ? 100 : 48), got: false });
    }
    x += w;
  }
  const last = lines[lines.length - 1];
  return {
    time: 0,
    lines,
    bugs,
    semis,
    items,
    set: [],
    tip: '',
    tipTime: 0,
    seen: [],
    extra: 0,
    launched: false,
    pulse: 9,
    x: 60,
    y: lines[0].y,
    vx: 0,
    vy: 0,
    face: 1,
    on: 0,
    safe: 0,
    air: 0,
    coyote: 0,
    buffer: 0,
    dash: 0,
    cool: 0,
    shield: 0,
    dead: 0,
    got: 0,
    crashes: 0,
    message: '',
    won: false,
    prevJump: false,
    prevDash: false,
    goal: last.x + last.w - 44,
    events: [],
  };
}

const LOAD = 0.4;
const isSolid = (p: Platform, s: State) =>
  p.k === 'old'
    ? p.worn < 0.6
    : p.k === 'if'
      ? s.set.includes(p.need)
      : p.k === 'defer'
        ? p.load > LOAD
        : true;

function teach(s: State, tip: Tip | '') {
  if (!tip || s.seen.includes(tip)) return;
  s.seen.push(tip);
  s.tip = tip;
  s.tipTime = 4.5;
}

function crash(s: State, message: string) {
  s.dead = 0.7;
  s.crashes++;
  s.message = message;
  s.events.push('crash');
}

/** Advances the game by dt seconds. Call it with a small fixed dt (1/120). */
export function step(s: State, input: Input, dt: number): void {
  if (s.won) return;
  s.time += dt;
  s.pulse += dt;
  s.tipTime = Math.max(0, s.tipTime - dt);

  for (const p of s.lines) {
    if (p.k === 'async') p.y = p.base + Math.sin(s.time * 1.6 + p.x) * 30;
    if (p.k === 'defer' && (p.load > 0 || s.x > p.x - 170)) {
      if (p.load === 0) teach(s, 'defer');
      p.load += dt;
    }
    if (p.worn > 0) {
      p.worn += dt;
      if (p.worn > 2.8) p.worn = 0;
    }
  }
  for (const b of s.bugs) {
    if (!b.alive) continue;
    b.x += b.dir * 48 * dt;
    if (b.x < b.a) b.dir = 1;
    if (b.x > b.b) b.dir = -1;
  }

  const jumpPressed = input.jump && !s.prevJump;
  const dashPressed = input.dash && !s.prevDash;
  s.prevJump = input.jump;
  s.prevDash = input.dash;

  if (s.dead > 0) {
    s.dead -= dt;
    if (s.dead <= 0) {
      const p = s.lines[s.safe];
      s.x = p.x + 30;
      s.y = p.y;
      s.vx = s.vy = 0;
      s.on = s.safe;
      s.air = 0;
      s.dash = 0;
      s.cool = 0;
      s.shield = 1.5;
      s.dead = 0;
      for (const l of s.lines) l.worn = 0;
    }
    return;
  }

  s.shield = Math.max(0, s.shield - dt);
  s.cool = Math.max(0, s.cool - dt);
  s.buffer = jumpPressed ? 0.12 : Math.max(0, s.buffer - dt);
  s.coyote = s.on >= 0 ? 0.09 : Math.max(0, s.coyote - dt);

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) s.face = dir;
  if (dashPressed && s.cool === 0) {
    s.dash = 0.17;
    s.cool = 0.6;
    s.vy = 0;
    s.events.push('dash');
  }
  if (s.buffer > 0 && (s.coyote > 0 || s.air < 1 + s.extra)) {
    if (s.coyote <= 0) s.air++;
    s.vy = s.coyote > 0 ? -630 : -560;
    s.on = -1;
    s.coyote = 0;
    s.buffer = 0;
    s.dash = 0;
    s.launched = false;
    s.events.push('jump');
  }

  if (s.dash > 0) {
    s.dash -= dt;
    s.vx = s.face * 640;
    s.vy = 0;
  } else {
    s.vx += (dir * RUN - s.vx) * Math.min(1, dt * (s.on >= 0 ? 16 : 10));
    // Letting go of jump early makes a shorter hop.
    const g = s.vy < 0 && !input.jump && !s.launched ? GRAVITY * 1.9 : GRAVITY;
    s.vy = Math.min(760, s.vy + g * dt);
  }

  const before = s.y;
  const from = s.x;
  s.x = Math.max(PW / 2, s.x + s.vx * dt);
  for (const it of s.items) {
    if (it.kind !== 'guard') continue;
    if (Math.abs(it.x - s.x) < 60) teach(s, 'guard');
    const wall = it.x - 18;
    if (!s.set.includes(it.name) && from <= wall && s.x > wall) {
      s.x = wall;
      s.vx = 0;
    }
  }
  if (s.on >= 0) {
    const p = s.lines[s.on];
    if (isSolid(p, s) && s.x > p.x - 8 && s.x < p.x + p.w + 8) {
      s.y = p.y;
      s.vy = 0;
    } else {
      s.on = -1;
    }
  }
  if (s.on < 0) {
    s.y += s.vy * dt;
    if (s.vy >= 0) {
      s.lines.forEach((p, i) => {
        if (
          s.on < 0 &&
          isSolid(p, s) &&
          before <= p.y + 5 &&
          s.y >= p.y &&
          s.x > p.x - 8 &&
          s.x < p.x + p.w + 8
        ) {
          s.on = i;
          s.y = p.y;
          s.vy = 0;
        }
      });
    }
  }
  if (s.on >= 0) {
    const p = s.lines[s.on];
    s.air = 0;
    if (p.k === 'old' && p.worn === 0) p.worn = dt;
    if (p.k === '') s.safe = s.on;
    teach(s, p.tip);
    if (p.k === 'effect') {
      s.vy = -930;
      s.on = -1;
      s.coyote = 0;
      s.launched = true;
      s.events.push('bounce');
    }
    if (
      p.err &&
      s.shield === 0 &&
      s.x > p.x + p.err[0] - 4 &&
      s.x < p.x + p.err[0] + p.err[1] + 4
    ) {
      return crash(s, 'TS2322: Type error is not assignable to type floor');
    }
  }

  for (const b of s.bugs) {
    if (!b.alive || Math.abs(b.x - s.x) > 24 || s.y < b.y - 22 || s.y - PH > b.y) continue;
    if (s.dash > 0) {
      b.alive = false;
      s.events.push('fix');
    } else if (s.shield === 0) {
      return crash(s, ERRORS[b.code]);
    }
  }
  for (const it of s.items) {
    if (
      it.used ||
      it.kind === 'guard' ||
      Math.abs(it.x - s.x) > 24 ||
      s.y < it.y - 46 ||
      s.y - PH > it.y
    )
      continue;
    it.used = true;
    teach(s, it.kind);
    if (it.kind === 'signal') {
      s.set.push(it.name);
      s.pulse = 0;
      s.events.push('set');
    }
    if (it.kind === 'inject') {
      s.extra++;
      s.events.push('set');
    }
    if (it.kind === 'link') {
      const p = s.lines[it.to];
      it.used = false;
      s.x = p.x + 40;
      s.y = p.y;
      s.vx = s.vy = 0;
      s.on = it.to;
      s.safe = it.to;
      s.air = 0;
      s.dash = 0;
      s.events.push('route');
    }
  }
  for (const c of s.semis) {
    if (!c.got && Math.abs(c.x - s.x) < 24 && Math.abs(c.y - (s.y - PH / 2)) < 32) {
      c.got = true;
      s.got++;
      s.events.push('semi');
    }
  }
  if (s.y > VIEW_H + 80)
    return crash(s, "TypeError: Cannot read properties of undefined (reading 'ground')");
  if (s.on === s.lines.length - 1 && s.x > s.goal - 14) {
    s.won = true;
    s.events.push('win');
  }
}

// ---------- Drawing ----------

// World colors follow the angular.dev palette (adev/shared-docs/styles/_colors.scss).
const C = {
  skyTop: '#5c44e4',
  skyMid: '#f637e3',
  skyLow: '#ffe3d6',
  sun: '#fff3fd',
  near: '#8001c6',
  slab: '#151417',
  edge: '#8514f5',
  shade: '#0f0f11',
  text: '#f6f5f6',
  key: '#fb9bf1',
  str: '#ffb08a',
  call: '#9db8ff',
  dim: '#a39fa9',
  hero: '#ffffff',
  heroShade: '#ccc9cf',
  ink: '#151417',
  scarf: '#fd9f28',
  bad: '#fa2c04',
  badDark: '#a3123a',
  semi: '#ffd84d',
  ok: '#3fe39a',
};
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';

const TOKEN =
  /("[^"]*"|'[^']*')|(\/\/.*|<!--.*)|(@\w+|\*ng\w+|\b(?:import|from|export|class|await|as|of|let|track|this)\b)|(\w+(?=\())|(\w+|[^\w])/g;

function paint(text: string): { s: string; at: number; c: string }[] {
  const out: { s: string; at: number; c: string }[] = [];
  for (const m of text.matchAll(TOKEN)) {
    out.push({
      s: m[0],
      at: m.index,
      c: m[1] ? C.str : m[2] ? C.dim : m[3] ? C.key : m[4] ? C.call : C.text,
    });
  }
  return out;
}

export type Phase = 'ready' | 'playing' | 'paused' | 'won';

export interface Status {
  phase: Phase;
  level: number;
  /** One sentence for screen readers. */
  text: string;
}

export class CaretGame {
  level = 0;
  phase: Phase = 'ready';
  muted = true;

  private s = createState(LEVELS[0]);
  private readonly input: Input = { left: false, right: false, jump: false, dash: false };
  private readonly ctx: CanvasRenderingContext2D;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly off = new AbortController();
  private readonly resize: ResizeObserver;
  private readonly seen: IntersectionObserver;
  private bits: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = [];
  private sheet?: HTMLImageElement;
  private landed = -9;
  private wasAir = false;
  private frame = 0;
  private last = 0;
  private rest = 0;
  private cam = 0;
  private w = 800;
  private scale = 1;
  private font = 20;
  private audio?: AudioContext;
  private best: Record<string, number> = {};

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onStatus: (s: Status) => void = () => {},
  ) {
    this.ctx = canvas.getContext('2d')!;
    try {
      this.best = JSON.parse(localStorage.getItem('caret-best-2') ?? '{}');
    } catch {
      /* storage is optional */
    }
    this.ctx.font = `100px ${MONO}`;
    this.font = (CH / this.ctx.measureText('M').width) * 100;

    const signal = this.off.signal;
    // Keys are read only while the canvas has focus, so the page keeps its shortcuts.
    canvas.addEventListener('keydown', (e) => this.key(e, true), { signal });
    canvas.addEventListener('keyup', (e) => this.key(e, false), { signal });
    canvas.addEventListener('blur', () => this.pause(), { signal });
    canvas.addEventListener(
      'pointerdown',
      () => {
        canvas.focus({ preventScroll: true });
        this.go();
      },
      { signal },
    );
    document.addEventListener('visibilitychange', () => document.hidden && this.pause(), {
      signal,
    });
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
    this.seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) this.pause();
    });
    this.seen.observe(canvas);
    this.fit();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.off.abort();
    this.resize.disconnect();
    this.seen.disconnect();
    void this.audio?.close();
  }

  load(level: number) {
    this.level = level;
    this.s = createState(LEVELS[level]);
    this.cam = 0;
    this.bits = [];
    this.release();
    this.set('ready');
    this.draw();
  }

  /** Start, resume, or move on to the next level. */
  go() {
    if (this.phase === 'playing') return;
    if (this.phase === 'won') this.load((this.level + 1) % LEVELS.length);
    this.set('playing');
    this.last = performance.now();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.tick);
  }

  pause() {
    this.release();
    if (this.phase === 'playing') {
      this.set('paused');
      this.draw();
    }
  }

  /** Loads the hero's sprite sheet. Until it is ready, or if it fails, Caret stands in. */
  setSprite(url: string) {
    const sheet = new Image();
    sheet.onload = () => {
      this.sheet = sheet;
      this.draw();
    };
    sheet.src = url;
  }

  /** For on-screen buttons. */
  press(action: keyof Input, down: boolean) {
    if (down && this.phase !== 'playing') return this.go();
    this.input[action] = down;
  }

  private release() {
    this.input.left = this.input.right = this.input.jump = this.input.dash = false;
  }

  private set(phase: Phase) {
    this.phase = phase;
    const l = LEVELS[this.level];
    const s = this.s;
    const text = {
      ready: `${l.file}. ${l.hint} Press Space to start.`,
      playing: `Playing ${l.file}.`,
      paused: 'Paused. Press Space to resume.',
      won: `Build passed in ${s.time.toFixed(1)} seconds with ${s.crashes} crashes and ${s.got} of ${s.semis.length} semicolons.`,
    }[phase];
    this.onStatus({ phase, level: this.level, text });
  }

  private key(e: KeyboardEvent, down: boolean) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      if (down) this.pause();
      return;
    }
    if (e.code === 'KeyR') {
      if (down && !e.repeat) {
        this.load(this.level);
        this.go();
      }
      return;
    }
    const action = (
      {
        ArrowLeft: 'left',
        KeyA: 'left',
        ArrowRight: 'right',
        KeyD: 'right',
        ArrowUp: 'jump',
        KeyW: 'jump',
        Space: 'jump',
        KeyX: 'dash',
        KeyK: 'dash',
      } as Record<string, keyof Input>
    )[e.code];
    if (!action) {
      if (e.code === 'Enter' && down) this.go();
      return;
    }
    e.preventDefault();
    if (this.phase !== 'playing') {
      if (down && !e.repeat && e.code === 'Space') this.go();
      return;
    }
    this.input[action] = down;
  }

  private fit() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(box.width * dpr);
    this.canvas.height = Math.round(box.height * dpr);
    this.scale = this.canvas.height / VIEW_H;
    this.w = this.canvas.width / this.scale;
    this.draw();
  }

  private readonly tick = (now: number) => {
    if (this.phase !== 'playing') return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.rest += dt;
    while (this.rest >= 1 / 120) {
      step(this.s, this.input, 1 / 120);
      this.rest -= 1 / 120;
    }
    for (const e of this.s.events.splice(0)) this.react(e);
    for (const b of this.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 700 * dt;
      b.life -= dt;
    }
    this.bits = this.bits.filter((b) => b.life > 0);
    const end = this.s.goal + 110 - this.w;
    const want = Math.max(0, Math.min(end, this.s.x - this.w * 0.36));
    this.cam += (want - this.cam) * Math.min(1, dt * 7);
    this.draw();
    if (this.phase === 'playing') this.frame = requestAnimationFrame(this.tick);
  };

  private react(e: SimEvent) {
    const s = this.s;
    const burst = (c: string, n: number) => {
      if (this.calm) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28;
        this.bits.push({
          x: s.x,
          y: s.y - 18,
          vx: Math.cos(a) * 190,
          vy: Math.sin(a) * 190 - 90,
          life: 0.5,
          c,
        });
      }
    };
    if (e === 'jump') this.beep(320, 520, 0.09);
    if (e === 'dash') this.beep(200, 90, 0.12);
    if (e === 'semi') {
      this.beep(700, 930, 0.07);
      burst(C.semi, 5);
    }
    if (e === 'fix') {
      this.beep(400, 1000, 0.16);
      burst(C.ok, 14);
    }
    if (e === 'crash') {
      this.beep(220, 60, 0.3);
      burst(C.bad, 14);
    }
    if (e === 'set') {
      this.beep(440, 880, 0.2);
      burst(C.call, 14);
    }
    if (e === 'bounce') this.beep(180, 760, 0.2);
    if (e === 'route') {
      this.beep(900, 300, 0.25);
      burst(C.call, 18);
    }
    if (e === 'win') {
      this.beep(500, 1200, 0.4);
      burst(C.semi, 24);
      const file = LEVELS[this.level].file;
      this.best[file] = Math.min(this.best[file] ?? Infinity, s.time);
      try {
        localStorage.setItem('caret-best-2', JSON.stringify(this.best));
      } catch {
        /* storage is optional */
      }
      this.release();
      this.set('won');
    }
  }

  private beep(from: number, to: number, seconds: number) {
    if (this.muted) return;
    const a = (this.audio ??= new AudioContext());
    const osc = a.createOscillator();
    const vol = a.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(from, a.currentTime);
    osc.frequency.exponentialRampToValueAtTime(to, a.currentTime + seconds);
    vol.gain.setValueAtTime(0.12, a.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.001, a.currentTime + seconds);
    osc.connect(vol).connect(a.destination);
    osc.start();
    osc.stop(a.currentTime + seconds);
  }

  // ----- scene -----

  private draw() {
    const { ctx: c, s, w } = this;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    this.sky();
    c.save();
    c.translate(-this.cam, 0);
    s.lines.forEach((p) => {
      if (p.x < this.cam + w && p.x + p.w > this.cam) this.line(p);
    });
    for (const q of s.semis)
      if (!q.got) this.semi(q.x, q.y + (this.calm ? 0 : Math.sin(s.time * 3 + q.x) * 3));
    for (const it of s.items) this.item(it);
    for (const b of s.bugs)
      if (b.alive) {
        this.bug(b);
        this.sign(b.code, b.x, b.y - 46, C.badDark, '#fff');
      }
    this.terminal();
    if (s.dead <= 0 && !(s.shield > 0 && !this.calm && Math.floor(s.shield * 10) % 2))
      this.sheet?.naturalWidth ? this.sprite(this.sheet) : this.hero();
    for (const b of this.bits) {
      c.fillStyle = b.c;
      c.fillRect(b.x - 3, b.y - 3, 6, 6);
    }
    c.restore();
    this.hud();
  }

  private sky() {
    const { ctx: c, w } = this;
    const g = c.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, C.skyTop);
    g.addColorStop(0.6, C.skyMid);
    g.addColorStop(1, C.skyLow);
    c.fillStyle = g;
    c.fillRect(0, 0, w, VIEW_H);
    c.fillStyle = C.sun;
    c.beginPath();
    c.arc(w * 0.72, 250, 92, 0, 7);
    c.fill();
    const cam = this.calm ? 0 : this.cam;
    this.tree(cam * 0.2);
    // Rolling hills made of soft arcs.
    c.fillStyle = C.near;
    c.beginPath();
    c.moveTo(0, VIEW_H);
    for (let x = 0; x <= w + 12; x += 12) {
      const u = (x + cam * 0.35) / 120;
      c.lineTo(x, 372 + Math.sin(u) * 16 + Math.sin(u * 0.43) * 14);
    }
    c.lineTo(w, VIEW_H);
    c.fill();
  }

  /** Component tree on the horizon. When a signal is set, the change runs through it. */
  private tree(cam: number) {
    const { ctx: c, s, w } = this;
    const nodes: [string, number, number, number][] = [
      ['<app-root>', 300, 92, -1],
      ['<app-nav>', 130, 172, 0],
      ['<app-page>', 440, 172, 0],
      ['<app-link>', 60, 252, 1],
      ['<app-menu>', 215, 252, 1],
      ['<app-list>', 370, 252, 2],
      ['<app-cart>', 530, 252, 2],
    ];
    const size = 680;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `600 14px ${MONO}`;
    c.lineWidth = 3;
    for (let i = Math.floor(cam / size); i * size - cam < w; i++) {
      const left = i * size - cam;
      c.strokeStyle = '#ffffff40';
      c.beginPath();
      for (const [, x, y, up] of nodes) {
        if (up < 0) continue;
        const [, px, py] = nodes[up];
        c.moveTo(left + px, py + 15);
        c.bezierCurveTo(left + px, py + 45, left + x, y - 45, left + x, y - 15);
      }
      c.stroke();
      for (const [name, x, y] of nodes) {
        const lit = !this.calm && Math.abs(s.pulse - (y - 92) / 200 - 0.2) < 0.25;
        c.fillStyle = lit ? C.semi : '#ffffff40';
        c.beginPath();
        c.roundRect(left + x - 54, y - 15, 108, 30, 15);
        c.fill();
        c.fillStyle = lit ? C.ink : '#2a0a6bcc';
        c.fillText(name, left + x, y + 1);
      }
    }
  }

  private line(p: Platform) {
    const { ctx: c, s } = this;
    if ((p.k === 'if' || p.k === 'defer') && !isSolid(p, s)) return this.ghost(p);
    const fall = p.k !== 'old' || isSolid(p, s) ? 0 : (p.worn - 0.6) ** 2 * 900;
    if (fall > 300) return;
    const y = p.y + fall + (p.worn > 0 && !fall && !this.calm ? Math.sin(p.worn * 70) * 2 : 0);
    const h = 36;
    c.fillStyle = C.shade;
    c.beginPath();
    c.roundRect(p.x, y + 6, p.w, h, 8);
    c.fill();
    c.fillStyle = C.slab;
    c.beginPath();
    c.roundRect(p.x, y, p.w, h, 8);
    c.fill();
    c.fillStyle =
      p.k === 'async'
        ? C.call
        : p.k === 'old'
          ? C.dim
          : p.k === 'effect'
            ? C.scarf
            : p.k
              ? C.ok
              : C.edge;
    c.beginPath();
    c.roundRect(p.x, y, p.w, 5, [8, 8, 0, 0]);
    c.fill();
    c.font = `600 ${this.font}px ${MONO}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    for (const k of paint(p.t)) {
      c.fillStyle = p.k === 'old' ? C.dim : k.c;
      c.fillText(k.s, p.x + PAD + k.at * CH, y + 22);
    }
    if (p.k === 'old') {
      c.fillStyle = C.dim;
      c.fillRect(p.x + PAD, y + 21, p.w - PAD * 2, 2);
    }
    if (p.k === 'async') {
      c.fillStyle = C.call;
      for (const dx of [0.25, 0.5, 0.75]) {
        c.beginPath();
        c.arc(p.x + p.w * dx, y + h + 14, 3, 0, 7);
        c.fill();
      }
    }
    if (p.k === 'effect') {
      c.fillStyle = C.scarf;
      for (let x = p.x + 30; x < p.x + p.w - 20; x += 44) {
        c.beginPath();
        c.moveTo(x - 9, y - 5);
        c.lineTo(x, y - 15);
        c.lineTo(x + 9, y - 5);
        c.fill();
      }
    }
    if (p.err) {
      const [a, len] = p.err;
      c.beginPath();
      const n = Math.round(len / 10);
      c.moveTo(p.x + a, y + 3);
      for (let i = 0; i < n; i++) {
        const x = p.x + a + (i * len) / n;
        c.lineTo(x + len / n / 2, y - 13);
        c.lineTo(x + len / n, y + 3);
      }
      c.lineJoin = 'round';
      c.fillStyle = C.bad;
      c.fill();
      c.strokeStyle = C.badDark;
      c.lineWidth = 2;
      c.stroke();
    }
  }

  /** A block that is not in the DOM yet. */
  private ghost(p: Platform) {
    const { ctx: c } = this;
    c.save();
    c.fillStyle = '#15141744';
    c.beginPath();
    c.roundRect(p.x, p.y, p.w, 36, 8);
    c.fill();
    c.setLineDash([8, 7]);
    c.lineWidth = 2;
    c.strokeStyle = C.ink;
    c.stroke();
    if (p.load > 0) {
      c.fillStyle = C.ok;
      c.fillRect(p.x + 8, p.y + 28, (p.w - 16) * Math.min(1, p.load / LOAD), 4);
    }
    c.restore();
    c.font = `600 15px ${MONO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = C.ink;
    c.fillText(
      p.k === 'if' ? `${p.need}() is false` : '@placeholder',
      p.x + p.w / 2,
      p.y + 17,
      p.w - 16,
    );
  }

  /** Small sign above things worth naming. */
  private sign(text: string, x: number, y: number, back: string, front: string) {
    const { ctx: c } = this;
    c.font = `700 13px ${MONO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(text).width + 14;
    c.fillStyle = back;
    c.beginPath();
    c.roundRect(x - w / 2, y - 10, w, 20, 5);
    c.fill();
    c.fillStyle = front;
    c.fillText(text, x, y + 1);
  }

  private item(it: Item) {
    const { ctx: c, s } = this;
    const t = this.calm ? 0 : s.time;
    const { x, y } = it;
    c.strokeStyle = C.ink;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    if (it.kind === 'signal') {
      const on = it.used;
      if (!this.calm) {
        c.strokeStyle = on ? C.ok : C.semi;
        c.lineWidth = 2;
        c.globalAlpha = 1 - ((t * 0.8) % 1);
        c.beginPath();
        c.arc(x, y - 22, 14 + ((t * 0.8) % 1) * 18, 0, 7);
        c.stroke();
        c.globalAlpha = 1;
        c.strokeStyle = C.ink;
        c.lineWidth = 3;
      }
      c.fillStyle = on ? C.ok : C.semi;
      c.beginPath();
      c.arc(x, y - 22, 13, 0, 7);
      c.fill();
      c.stroke();
      this.sign(`${it.name}() ${on ? 'true' : 'false'}`, x, y - 62, C.ink, on ? C.ok : C.semi);
    } else if (it.kind === 'inject') {
      if (it.used) return;
      const by = y - 24 + Math.sin(t * 3) * 3;
      c.save();
      c.translate(x, by);
      c.rotate(-0.6);
      c.fillStyle = C.call;
      c.beginPath();
      c.roundRect(-7, -14, 14, 22, 3);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(0, 8);
      c.lineTo(0, 18);
      c.moveTo(0, -14);
      c.lineTo(0, -21);
      c.moveTo(-7, -21);
      c.lineTo(7, -21);
      c.stroke();
      c.restore();
      this.sign(`inject(${it.name})`, x, y - 64, C.ink, C.call);
    } else if (it.kind === 'link') {
      for (const [q, color] of [
        [1, C.ink],
        [0.82, C.call],
        [0.55, C.hero],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y - 28, (20 + Math.sin(t * 4)) * q, 30 * q, 0, 0, 7);
        c.fill();
      }
      this.sign(it.name, x, y - 74, C.ink, C.call);
    } else {
      const open = s.set.includes(it.name);
      c.fillStyle = C.ink;
      c.fillRect(x - 7, open ? y - 150 : -10, 14, open ? 26 : y + 10);
      if (!open) {
        c.fillStyle = C.bad;
        for (let q = y - 24; q > 0; q -= 30) c.fillRect(x - 7, q, 14, 12);
      }
      this.sign(
        open ? 'canActivate: true' : 'canActivate: false',
        x,
        y - 130,
        open ? C.ok : C.badDark,
        open ? C.ink : '#fff',
      );
    }
  }

  private semi(x: number, y: number) {
    const { ctx: c } = this;
    c.beginPath();
    c.arc(x, y - 6, 5, 0, 7);
    c.moveTo(x + 5, y + 6);
    c.arc(x, y + 6, 5, 0, 3.4, true);
    c.quadraticCurveTo(x, y + 13, x - 5, y + 17);
    c.quadraticCurveTo(x + 6, y + 15, x + 5, y + 6);
    c.lineWidth = 4;
    c.lineJoin = 'round';
    c.strokeStyle = C.ink;
    c.stroke();
    c.fillStyle = C.semi;
    c.fill();
  }

  private bug(b: Bug) {
    const { ctx: c, s } = this;
    const wig = this.calm ? 0 : Math.sin(s.time * 16) * 3;
    c.save();
    c.translate(b.x, b.y);
    c.scale(b.dir, 1);
    c.strokeStyle = C.ink;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    for (const [i, x] of [-9, 0, 9].entries()) {
      c.moveTo(x, -8);
      c.lineTo(x + (i % 2 ? wig : -wig), 0);
    }
    c.moveTo(12, -18);
    c.quadraticCurveTo(17, -28, 23, -26);
    c.moveTo(9, -20);
    c.quadraticCurveTo(11, -31, 16, -32);
    c.stroke();
    c.fillStyle = C.bad;
    c.beginPath();
    c.ellipse(-2, -13, 16, 12, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = C.badDark;
    for (const [x, y] of [
      [-9, -15],
      [-2, -19],
      [-3, -9],
    ]) {
      c.beginPath();
      c.arc(x, y, 2.6, 0, 7);
      c.fill();
    }
    c.fillStyle = C.ink;
    c.beginPath();
    c.arc(13, -13, 7, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(15, -14, 2.4, 0, 7);
    c.fill();
    c.restore();
  }

  /** Caret: a text cursor with feet. */
  private hero() {
    const { ctx: c, s } = this;
    const run = s.on >= 0 && Math.abs(s.vx) > 30;
    const swing = run ? Math.sin(s.time * 22) * 6 : 0;
    const stretch = this.calm ? 0 : Math.max(-0.12, Math.min(0.14, -s.vy / 4500));
    c.save();
    c.translate(s.x, s.y);
    if (s.dash > 0 && !this.calm) {
      c.fillStyle = '#ffffff66';
      for (const k of [1, 2, 3]) c.fillRect(-s.face * k * 17 - 5, -36, 10 - k * 2, 32);
    }
    c.scale(s.face, 1);
    c.rotate(s.dash > 0 ? 0.25 : run ? 0.07 : 0);
    c.strokeStyle = C.ink;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-4, -7);
    c.lineTo(-4 + swing, -2);
    c.moveTo(4, -7);
    c.lineTo(5 - swing, -2);
    c.stroke();
    c.scale(1 - stretch, 1 + stretch);
    // I-beam body: two serifs and a stem.
    c.beginPath();
    c.roundRect(-13, -44, 26, 8, 4);
    c.roundRect(-8, -40, 16, 32, 3);
    c.roundRect(-13, -13, 26, 8, 4);
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = C.hero;
    c.fill('nonzero');
    c.fillStyle = C.heroShade;
    c.fillRect(-8, -36, 4, 24);
    // Scarf.
    const wave = this.calm ? 0 : Math.sin(s.time * 9) * 3;
    c.fillStyle = C.scarf;
    c.fillRect(-9, -23, 18, 5);
    c.beginPath();
    c.moveTo(-8, -23);
    c.quadraticCurveTo(-17, -26 + wave, -25, -19 - wave);
    c.lineTo(-21, -13 - wave);
    c.quadraticCurveTo(-14, -18, -8, -18);
    c.fill();
    c.fillStyle = C.ink;
    const blink = s.time % 3.4 > 3.25;
    c.fillRect(-1, blink ? -30 : -33, 3, blink ? 2 : 7);
    c.fillRect(5, blink ? -30 : -33, 3, blink ? 2 : 7);
    c.restore();
  }

  /**
   * Draws one frame of a 4 x 3 sheet of square frames, facing right, feet at the bottom.
   * Row 1: idle. Row 2: run. Row 3: land, jump, fall, dash.
   */
  private sprite(sheet: HTMLImageElement) {
    const { ctx: c, s } = this;
    const air = s.on < 0;
    if (this.wasAir && !air) this.landed = s.time;
    this.wasAir = air;
    const run = Math.abs(s.vx) > 30;
    const since = s.time - this.landed;
    const n = s.won
      ? 9
      : s.dash > 0
        ? 11
        : air
          ? s.vy < 60
            ? 9
            : 10
          : run
            ? 4 + (Math.floor(s.time * 11) % 4)
            : since >= 0 && since < 0.12
              ? 8
              : this.calm
                ? 0
                : Math.floor(s.time * 4) % 4;
    const size = sheet.naturalWidth / 4;
    const show = 80;
    c.save();
    c.translate(s.x, s.y + 2);
    c.scale(s.face, 1);
    if (s.dash > 0 && !this.calm) {
      c.fillStyle = '#ffffff66';
      for (const k of [1, 2, 3]) {
        c.beginPath();
        c.roundRect(-30 - k * 16, -14 - k * 10, 22, 4, 2);
        c.fill();
      }
    }
    c.drawImage(
      sheet,
      (n % 4) * size,
      Math.floor(n / 4) * size,
      size,
      size,
      -show / 2,
      -show,
      show,
      show,
    );
    c.restore();
  }

  private terminal() {
    const { ctx: c, s } = this;
    const y = s.lines[s.lines.length - 1].y;
    const x = s.goal;
    c.fillStyle = C.ink;
    c.beginPath();
    c.roundRect(x - 34, y - 62, 68, 50, 7);
    c.fill();
    c.fillRect(x - 6, y - 14, 12, 14);
    c.fillRect(x - 20, y - 4, 40, 4);
    c.fillStyle = s.won ? C.ok : C.edge;
    c.beginPath();
    c.roundRect(x - 29, y - 57, 58, 40, 4);
    c.fill();
    c.fillStyle = s.won ? C.ink : C.text;
    c.font = `700 14px ${MONO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(s.won ? 'pass' : '$ build', x, y - 37, 52);
  }

  private hud() {
    const { ctx: c, s, w } = this;
    const small = w < 560;
    c.textBaseline = 'middle';
    c.font = `700 16px ${MONO}`;
    c.fillStyle = C.hero;
    c.textAlign = 'left';
    c.fillText(`; ${s.got}/${s.semis.length}`, 18, 24);
    c.textAlign = 'right';
    c.fillText(`${s.time.toFixed(1)}s`, w - 18, 24);
    c.textAlign = 'center';
    c.fillText(`crashes ${s.crashes}`, w / 2, 24);
    if (s.dead > 0 || (s.shield > 0.2 && s.crashes)) this.note(s.message, 62, small);
    else if (s.tip && s.tipTime > 0) this.lesson(s.tip);
    if (this.phase === 'playing') return;

    c.fillStyle = '#151417cc';
    c.fillRect(0, 0, w, VIEW_H);
    const l = LEVELS[this.level];
    const best = this.best[l.file];
    const [title, a, b] =
      this.phase === 'won'
        ? [
            'Build passed',
            `${s.time.toFixed(1)}s, ${s.got}/${s.semis.length} semicolons, ${s.crashes} crashes`,
            this.level === LEVELS.length - 1
              ? 'That was the last file. Press Space to play again'
              : `Press Space to open ${LEVELS[this.level + 1].file}`,
          ]
        : this.phase === 'paused'
          ? ['Paused', 'The code will wait.', 'Press Space or tap to resume']
          : [l.file, l.hint, 'Press Space or tap to start'];
    c.fillStyle = C.hero;
    c.font = `800 ${small ? 32 : 42}px ${MONO}`;
    c.fillText(title, w / 2, 130, w - 40);
    c.font = `500 17px system-ui, sans-serif`;
    let y = this.wrap(a, 180, w - 48);
    if (best) {
      c.fillStyle = C.dim;
      c.fillText(`Best ${best.toFixed(1)}s`, w / 2, y + 4);
      y += 26;
    }
    c.fillStyle = C.semi;
    c.font = `700 17px system-ui, sans-serif`;
    this.wrap(b, y + 20, w - 48);
  }

  private lesson(tip: Tip) {
    const { ctx: c, w } = this;
    const [name, text] = TIPS[tip];
    c.font = `500 15px system-ui, sans-serif`;
    const width = Math.min(w - 24, c.measureText(text).width + 36);
    c.fillStyle = C.hero;
    c.beginPath();
    c.roundRect((w - width) / 2, 44, width, 52, 8);
    c.fill();
    c.fillStyle = C.ink;
    c.fillText(text, w / 2, 82, width - 20);
    c.fillStyle = '#8001c6';
    c.font = `700 15px ${MONO}`;
    c.fillText(name, w / 2, 61);
  }

  private note(text: string, y: number, small: boolean) {
    const { ctx: c, w } = this;
    c.font = `600 ${small ? 13 : 15}px ${MONO}`;
    const width = Math.min(w - 24, c.measureText(text).width + 28);
    c.fillStyle = C.badDark;
    c.beginPath();
    c.roundRect((w - width) / 2, y - 16, width, 32, 6);
    c.fill();
    c.fillStyle = '#fff';
    c.fillText(text, w / 2, y + 1, width - 20);
  }

  private wrap(text: string, y: number, max: number): number {
    const { ctx: c, w } = this;
    let row = '';
    for (const word of text.split(' ')) {
      if (row && c.measureText(`${row} ${word}`).width > Math.min(max, 560)) {
        c.fillText(row, w / 2, y);
        y += 25;
        row = word;
      } else row = row ? `${row} ${word}` : word;
    }
    c.fillText(row, w / 2, y);
    return y + 28;
  }
}
