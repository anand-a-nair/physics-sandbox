import './style.css';
import { Simulation } from './core/Simulation';
import { GravityForce } from './core/forces/Gravity';
import { createSolarSystemScenario } from './scenarios/solarSystem';
import { SceneRenderer } from './graphics/Renderer';
import { createHud } from './ui/hud';

const app = document.querySelector<HTMLDivElement>('#app')!;

const simulation = new Simulation();
simulation.registry.register(new GravityForce());
simulation.reset(createSolarSystemScenario());

const renderer = new SceneRenderer(app);

const hud = createHud(app, {
  onTogglePause() {
    simulation.paused = !simulation.paused;
    hud.setPaused(simulation.paused);
  },
  onReset() {
    simulation.reset(createSolarSystemScenario());
  },
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    simulation.paused = !simulation.paused;
    hud.setPaused(simulation.paused);
  } else if (event.code === 'KeyR') {
    simulation.reset(createSolarSystemScenario());
  }
});

let last = performance.now();
let frames = 0;
let fpsWindowStart = last;

function frame(now: number): void {
  const dt = (now - last) / 1000;
  last = now;

  simulation.advance(dt);
  renderer.render(simulation.objects);

  frames++;
  if (now - fpsWindowStart >= 500) {
    const fps = Math.round((frames * 1000) / (now - fpsWindowStart));
    hud.setStats(
      `${simulation.objects.length} bodies · ${fps} fps · t = ${simulation.elapsed.toFixed(1)}s`,
    );
    frames = 0;
    fpsWindowStart = now;
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
