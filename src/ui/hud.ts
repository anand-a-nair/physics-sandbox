export interface HudCallbacks {
  onTogglePause(): void;
  onReset(): void;
}

export interface Hud {
  setPaused(paused: boolean): void;
  setStats(text: string): void;
}

export function createHud(parent: HTMLElement, callbacks: HudCallbacks): Hud {
  const root = document.createElement('div');
  root.className = 'hud';
  root.innerHTML = `
    <h1>Physics Sandbox</h1>
    <p class="hud-subtitle">N-body gravity &middot; velocity Verlet</p>
    <div class="hud-controls">
      <button data-action="pause">Pause</button>
      <button data-action="reset">Reset</button>
    </div>
    <p class="hud-stats"></p>
    <p class="hud-hint">drag to orbit &middot; scroll to zoom &middot; space to pause &middot; R to reset</p>
  `;
  parent.appendChild(root);

  const pauseButton = root.querySelector<HTMLButtonElement>('[data-action="pause"]')!;
  const resetButton = root.querySelector<HTMLButtonElement>('[data-action="reset"]')!;
  const stats = root.querySelector<HTMLParagraphElement>('.hud-stats')!;

  pauseButton.addEventListener('click', () => {
    callbacks.onTogglePause();
    pauseButton.blur();
  });
  resetButton.addEventListener('click', () => {
    callbacks.onReset();
    resetButton.blur();
  });

  return {
    setPaused(paused: boolean) {
      pauseButton.textContent = paused ? 'Resume' : 'Pause';
    },
    setStats(text: string) {
      stats.textContent = text;
    },
  };
}
