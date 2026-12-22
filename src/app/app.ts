import { Component } from '@angular/core';
import { CaretGameComponent } from './caret-game/caret-game.component';

@Component({
  selector: 'app-root',
  imports: [CaretGameComponent],
  template: `
    <main>
      <h1>Caret</h1>
      <p>
        Signals open paths, guards close them, the router carries you across. Get the build to
        green.
      </p>
      @defer (on immediate) {
        <caret-game />
      } @placeholder {
        <p>Loading the game</p>
      }
      <p>Arrows to run, Space to jump (again in mid-air), X to dash, R to restart, Esc to pause.</p>
    </main>
  `,
  styles: `
    main {
      max-width: 1240px;
      margin: auto;
      padding: 20px 16px 32px;
    }
    h1 {
      margin: 0;
      font:
        800 clamp(32px, 5vw, 48px) / 1.05 ui-monospace,
        Menlo,
        Consolas,
        monospace;
    }
  `,
})
export class App {}
