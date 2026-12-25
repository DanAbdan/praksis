import { describe, expect, it } from 'vitest';
import {
  buildSeedTasks,
  detectCategory,
  formatFriendlyDeadline,
  parseTaskInput,
  SAMPLE_WA_MESSAGE,
  sortTasks
} from './parser';

const FIXED_NOW = new Date(2026, 11, 25, 10, 0, 0); // Friday, 25 Dec 2026

describe('parseTaskInput', () => {
  it('parses single-line Indonesian natural language with tag and time', () => {
    const res = parseTaskInput(
      'Kumpulkan laporan basis data besok jam 14.00 #Kuliah',
      'Tegas',
      FIXED_NOW
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.title.toLowerCase()).toContain('laporan basis data');
    expect(res.dueDate).toBe('2026-12-26');
    expect(res.dueTime).toBe('14:00');
    expect(res.category).toBe('Kuliah');
    expect(res.priority).toBe('Mendesak');
    expect(res.reminders.mode).toBe('Tegas');
    expect(res.detectedDeadline).toBe(true);
  });

  it('parses WhatsApp announcement text cleanly', () => {
    const res = parseTaskInput(SAMPLE_WA_MESSAGE, 'Tegas', FIXED_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.dueDate).toBe('2026-12-26');
    expect(res.dueTime).toBe('14:00');
    expect(res.category).toBe('Kuliah');
    expect(res.priority).toBe('Mendesak');
    expect(res.title).toBe('Kumpulkan laporan basis data kelompok');
    expect(res.title.toLowerCase()).not.toContain('assalamualaikum');
    expect(res.notes).toContain('Jangan lupa format PDF');
  });

  it('handles evening time phrases like jam 8 malam', () => {
    const res = parseTaskInput('Edit video tugas akhir hari ini jam 8 malam #Konten', 'Biasa', FIXED_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.dueDate).toBe('2026-12-25');
    expect(res.dueTime).toBe('20:00');
    expect(res.category).toBe('Konten');
  });

  it('returns error state when input is empty or too short', () => {
    expect(parseTaskInput('', 'Tegas', FIXED_NOW).ok).toBe(false);
    expect(parseTaskInput('hai', 'Tegas', FIXED_NOW).ok).toBe(false);
  });

  it('falls back gracefully for weekday name Jumat', () => {
    const res = parseTaskInput('Presentasi desain poster jumat pukul 19.30', 'Tegas', FIXED_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.dueDate).toBe('2027-01-01');
    expect(res.dueTime).toBe('19:30');
  });
});

describe('detectCategory', () => {
  it('prioritizes explicit hashtags', () => {
    expect(detectCategory('Beli buku #Pribadi')).toBe('Pribadi');
    expect(detectCategory('Draft script reel #Konten')).toBe('Konten');
    expect(detectCategory('Praktikum jaringan #Kuliah')).toBe('Kuliah');
  });

  it('infers category from Indonesian keywords', () => {
    expect(detectCategory('Kirim tugas dosen UTS')).toBe('Kuliah');
    expect(detectCategory('Upload video thumbnail youtube')).toBe('Konten');
    expect(detectCategory('Bayar listrik kos')).toBe('Pribadi');
  });
});

describe('sortTasks & seed data', () => {
  it('keeps Konten empty in initial seed tasks for SUS Blank State testing', () => {
    const seed = buildSeedTasks(FIXED_NOW);
    expect(seed.length).toBeGreaterThanOrEqual(3);
    expect(seed.filter((t) => t.category === 'Konten').length).toBe(0);
  });

  it('sorts active urgent tasks before deferred and completed tasks', () => {
    const seed = buildSeedTasks(FIXED_NOW);
    const modified = seed.map((t, i) => (i === 0 ? { ...t, completed: true } : t));
    const sorted = sortTasks(modified);
    expect(sorted[sorted.length - 1].completed).toBe(true);
    expect(sorted[0].completed).toBe(false);
  });

  it('formats friendly Indonesian deadline strings', () => {
    expect(formatFriendlyDeadline('2026-12-25', '14:00', FIXED_NOW)).toBe('Hari ini, 14.00');
    expect(formatFriendlyDeadline('2026-12-26', '09:30', FIXED_NOW)).toBe('Besok, 09.30');
  });
});
