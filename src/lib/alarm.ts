import type { AlarmMode } from '../types';

let activeCtx: AudioContext | null = null;
let stopTimer: number | null = null;

export function stopAlarmPreview(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (activeCtx) {
    activeCtx.close().catch(() => {});
    activeCtx = null;
  }
}

/**
 * Plays a short Web Audio preview so SUS testers can hear the difference
 * between Pengingat Biasa (single soft chime) and Alarm Deadline Tegas (assertive pulses).
 */
export function playAlarmPreview(mode: AlarmMode, onDone?: () => void): boolean {
  stopAlarmPreview();
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    activeCtx = ctx;

    const now = ctx.currentTime;
    if (mode === 'Biasa') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.18); // E5
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
      stopTimer = window.setTimeout(() => {
        stopAlarmPreview();
        onDone?.();
      }, 750);
    } else {
      // Assertive 3-pulse deadline alarm
      for (let i = 0; i < 3; i++) {
        const start = now + i * 0.42;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, start);
        osc.frequency.setValueAtTime(740, start + 0.14);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.34);
      }
      stopTimer = window.setTimeout(() => {
        stopAlarmPreview();
        onDone?.();
      }, 1450);
    }
    return true;
  } catch {
    stopAlarmPreview();
    return false;
  }
}
