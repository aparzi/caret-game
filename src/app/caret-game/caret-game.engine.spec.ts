import { LEVELS, createState, step, type Input, type State } from './caret-game.engine';

const idle: Input = { left: false, right: false, jump: false, dash: false };
const run = (s: State, input: Partial<Input>, seconds: number) => {
  for (let i = 0; i < seconds * 120; i++) step(s, { ...idle, ...input }, 1 / 120);
};
const stand = (s: State, line: number, x: number) => {
  s.x = x;
  s.y = s.lines[line].y;
  s.on = line;
};

describe('Caret engine', () => {
  it('runs right and jumps', () => {
    const s = createState(LEVELS[0]);
    const { x, y } = s;
    run(s, { right: true }, 0.3);
    expect(s.x).toBeGreaterThan(x);
    run(s, { jump: true }, 0.1);
    expect(s.y).toBeLessThan(y);
  });

  it('sets a signal on touch', () => {
    const s = createState(LEVELS[0]);
    const orb = s.items.find((i) => i.kind === 'signal')!;
    stand(s, orb.to - 1, orb.x);
    run(s, {}, 0.05);
    expect(s.set).toContain(orb.name);
  });

  it('keeps the guard closed until its signal is set', () => {
    const s = createState(LEVELS[3]);
    const guard = s.items.find((i) => i.kind === 'guard')!;
    s.bugs = [];
    stand(s, guard.to - 1, guard.x - 60);
    run(s, { right: true }, 0.5);
    expect(s.x).toBeLessThan(guard.x);
    s.set.push(guard.name);
    run(s, { right: true }, 0.4);
    expect(s.x).toBeGreaterThan(guard.x);
  });

  it('respawns after a fall', () => {
    const s = createState(LEVELS[0]);
    s.on = -1;
    s.y = 600;
    run(s, {}, 1);
    expect(s.crashes).toBe(1);
    expect(s.on).toBe(0);
  });
});
