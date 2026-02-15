import { EventEmitter } from 'events';
import { StepAction } from '../types';
import { getI18nText } from "./text-tools";

interface ActionState {
  thisStep: StepAction;
  gaps: string[];
  totalStep: number;
}


export class ActionTracker extends EventEmitter {
  private state: ActionState = {
    thisStep: { action: 'answer', answer: '', references: [], think: '' },
    gaps: [],
    totalStep: 0
  };
  private highestPhaseEmitted = -1;
  /** Phases that have been emitted (for pipeline logic: e.g. retrieval=1, ranking=2 done). */
  private completedPhases = new Set<number>();

  trackAction(newState: Partial<ActionState>) {
    this.state = { ...this.state, ...newState };
    this.emit('action', this.state.thisStep);
  }

  trackThink(think: string, lang?: string, params = {}) {
    if (lang) {
      think = getI18nText(think, lang, params);
    }
    this.state = { ...this.state, thisStep: { ...this.state.thisStep, URLTargets: [], think } as StepAction };
    this.emit('action', this.state.thisStep);
  }

  trackPhase(phase: number, payload: any) {
    if (phase < this.highestPhaseEmitted) return;
    this.highestPhaseEmitted = Math.max(this.highestPhaseEmitted, phase);
    this.completedPhases.add(phase);
    this.state = {
      ...this.state,
      thisStep: {
        action: 'phase',
        phase,
        payload,
        think: ''
      } as unknown as StepAction
    };
    this.emit('action', this.state.thisStep);
  }

  getState(): ActionState {
    return { ...this.state };
  }

  /** Whether a phase has been emitted (e.g. retrieval=1, ranking=2). */
  hasCompletedPhase(phase: number): boolean {
    return this.completedPhases.has(phase);
  }

  reset() {
    this.highestPhaseEmitted = -1;
    this.completedPhases.clear();
    this.state = {
      thisStep: { action: 'answer', answer: '', references: [], think: '' },
      gaps: [],
      totalStep: 0
    };
  }
}
