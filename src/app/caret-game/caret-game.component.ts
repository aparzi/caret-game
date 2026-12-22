import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CaretGame, LEVELS, type Input, type Status } from './caret-game.engine';

@Component({
  selector: 'caret-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bar">
      @for (level of levels; track level.file; let i = $index) {
        <button
          type="button"
          class="tab"
          [attr.aria-pressed]="status().level === i"
          (click)="open(i)"
        >
          {{ level.file }}
        </button>
      }
      <button type="button" class="sound" [attr.aria-pressed]="sound()" (click)="toggleSound()">
        Sound {{ sound() ? 'on' : 'off' }}
      </button>
    </div>
    <canvas
      #canvas
      tabindex="0"
      role="application"
      aria-label="Caret, a platform game. Arrow keys to run, Space to jump, X to dash, Escape to pause."
    ></canvas>
    <div class="pad">
      @for (b of pad; track b.action) {
        <button
          type="button"
          (pointerdown)="press($event, b.action, true)"
          (pointerup)="press($event, b.action, false)"
          (pointercancel)="press($event, b.action, false)"
          (contextmenu)="$event.preventDefault()"
        >
          {{ b.label }}
        </button>
      }
    </div>
    <p class="live" aria-live="polite">{{ status().text }}</p>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      background: #151417;
    }
    .bar {
      display: flex;
      overflow-x: auto;
    }
    button {
      min-height: 44px;
      border: 0;
      padding: 0 16px;
      background: none;
      color: #ccc9cf;
      font:
        600 14px ui-monospace,
        monospace;
      cursor: pointer;
      white-space: nowrap;
    }
    .tab[aria-pressed='true'] {
      background: #8514f5;
      color: #ffffff;
    }
    .sound {
      margin-left: auto;
    }
    canvas {
      display: block;
      width: 100%;
      height: clamp(300px, 52vw, 460px);
      touch-action: manipulation;
    }
    button:focus-visible,
    canvas:focus-visible {
      outline: 3px solid #ffd84d;
      outline-offset: -3px;
    }
    .pad {
      display: none;
      grid-template-columns: 1fr 1fr 1.4fr 1.4fr;
      gap: 8px;
      padding: 10px;
    }
    .pad button {
      min-height: 60px;
      border-radius: 10px;
      background: #413e46;
      color: #ffffff;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    @media (pointer: coarse) {
      .pad {
        display: grid;
      }
    }
    .live {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: 0;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
})
export class CaretGameComponent {
  /** URL of the hero's sprite sheet: 4 x 3 square frames. */
  readonly sprite = input('hero-sprite.webp');

  protected readonly levels = LEVELS;
  protected readonly pad: { action: keyof Input; label: string }[] = [
    { action: 'left', label: 'Left' },
    { action: 'right', label: 'Right' },
    { action: 'dash', label: 'Dash' },
    { action: 'jump', label: 'Jump' },
  ];
  protected readonly status = signal<Status>({ phase: 'ready', level: 0, text: '' });
  protected readonly sound = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private game?: CaretGame;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Browser only: nothing here runs during SSR or prerendering.
    afterNextRender(() => {
      const game = new CaretGame(this.canvas().nativeElement, (s) => this.status.set(s));
      game.setSprite(this.sprite());
      this.game = game;
      destroyRef.onDestroy(() => game.destroy());
    });
  }

  protected open(level: number) {
    this.game?.load(level);
    this.canvas().nativeElement.focus({ preventScroll: true });
  }

  protected toggleSound() {
    this.sound.update((on) => !on);
    if (this.game) this.game.muted = !this.sound();
  }

  protected press(event: PointerEvent, action: keyof Input, down: boolean) {
    event.preventDefault();
    if (down) (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.game?.press(action, down);
  }
}
