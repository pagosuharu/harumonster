/**
 * どんな がめんの リフレッシュレートでも おなじ はやさで うごくように、
 * ロジックを 1/60びょう ごとに まとめて すすめます。
 */

import { FIXED_STEP_MS } from './constants';

export class FixedStep {
  private acc = 0;
  private stepMs: number;
  private maxSteps: number;

  constructor(stepMs: number = FIXED_STEP_MS, maxSteps = 3) {
    this.stepMs = stepMs;
    this.maxSteps = maxSteps;
  }

  run(deltaMs: number, fn: () => void): void {
    this.acc += deltaMs;
    // タブを もどしたときなど、たまりすぎたら すてる
    if (this.acc > this.stepMs * 10) this.acc = this.stepMs;
    let n = 0;
    while (this.acc >= this.stepMs && n < this.maxSteps) {
      this.acc -= this.stepMs;
      fn();
      n++;
    }
  }
}
