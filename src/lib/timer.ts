import * as THREE from 'three';

let guardInstalled = false;

/**
 * Installs a narrowly scoped filter via Three.js's official setConsoleFunction() API
 * solely for @react-three/fiber@9.8.2's internal createStore() instantiation of THREE.Clock,
 * since SceneCanvas immediately swaps state.clock to our THREE.Timer-backed adapter.
 * All other Three.js warnings, errors, and logs pass straight through unmodified.
 */
export function ensureUpstreamClockWarningGuarded(): void {
  if (guardInstalled) return;
  guardInstalled = true;

  const prev = THREE.getConsoleFunction();
  THREE.setConsoleFunction((type, message, ...params) => {
    if (
      type === 'warn' &&
      typeof message === 'string' &&
      message.includes('THREE.Clock') &&
      message.includes('deprecated')
    ) {
      return;
    }

    if (prev) {
      prev(type, message, ...params);
      return;
    }

    if (type === 'error') {
      console.error(message, ...params);
    } else if (type === 'warn') {
      console.warn(message, ...params);
    } else {
      console.log(message, ...params);
    }
  });
}

/**
 * Adapts Three.js r183's supported THREE.Timer API to R3F's RootState['clock'] contract
 * so every useFrame delta and elapsedTime flows through THREE.Timer with Page Visibility support.
 */
export class TimerClockAdapter {
  private readonly timer: THREE.Timer;
  private manualElapsedOverride: number | null = null;
  public autoStart = true;
  public startTime = 0;
  public oldTime = 0;
  public running = true;

  constructor(doc?: Document) {
    this.timer = new THREE.Timer();
    if (doc) {
      this.timer.connect(doc);
    }
    this.timer.reset();
  }

  get elapsedTime(): number {
    return this.manualElapsedOverride ?? this.timer.getElapsed();
  }

  set elapsedTime(value: number) {
    if (value === 0) {
      this.manualElapsedOverride = null;
      this.timer.reset();
    } else {
      this.manualElapsedOverride = value;
    }
  }

  start(): void {
    this.running = true;
    this.manualElapsedOverride = null;
    this.timer.reset();
  }

  stop(): void {
    this.running = false;
  }

  getDelta(): number {
    if (!this.running) return 0;
    this.manualElapsedOverride = null;
    this.timer.update();
    return this.timer.getDelta();
  }

  getElapsedTime(): number {
    return this.elapsedTime;
  }

  dispose(): void {
    this.timer.dispose();
  }
}
