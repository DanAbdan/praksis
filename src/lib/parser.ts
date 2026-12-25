import type { AlarmMode, ReminderSettings, Task, TaskCategory, TaskPriority } from '../types';

export interface ParseResult {
  ok: true;
  title: string;
  dueDate: string;
  dueTime: string;
  category: TaskCategory;
  priority: TaskPriority;
  reminders: ReminderSettings;
  notes: string;
  detectedDeadline: boolean;
}

export interface ParseFailure {
  ok: false;
  reason: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  minggu: 0,
  ahad: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  "jum'at": 5,
  sabtu: 6
};

const MONTH_MAP: Record<string, number> = {
  januari: 0,
  jan: 0,
  februari: 1,
  feb: 1,
  maret: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  juni: 5,
  jun: 5,
  juli: 6,
  jul: 6,
  agustus: 7,
  agu: 7,
  agt: 7,
  september: 8,
  sep: 8,
  sept: 8,
  oktober: 9,
  okt: 9,
  november: 10,
  nov: 10,
  desember: 11,
  des: 11
};

export const SAMPLE_WA_MESSAGE =
  'Assalamualaikum teman-teman, info dari Pak Dosen: tolong kumpulkan laporan basis data kelompok paling lambat besok jam 14.00 WIB di LMS ya. Jangan lupa format PDF. #Kuliah';

export const SAMPLE_OCR_CLEAR_TEXT =
  'Pengumuman Kelas UX Research\nTugas: Review catatan UX Research & wawancara\nDeadline: Jumat pukul 19.00 WIB\n#Kuliah';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function nextWeekday(base: Date, targetDay: number): Date {
  const current = base.getDay();
  let diff = (targetDay - current + 7) % 7;
  if (diff === 0) diff = 7;
  return addDays(base, diff);
}

export function detectCategory(raw: string): TaskCategory {
  const lower = raw.toLowerCase();
  if (/#kuliah\b/.test(lower)) return 'Kuliah';
  if (/#konten\b/.test(lower)) return 'Konten';
  if (/#pribadi\b/.test(lower)) return 'Pribadi';

  if (/(laporan|tugas|dosen|kuliah|uts|uas|kuis|praktikum|makalah|lms|kelas|presentasi|semester|basis data|ux)/i.test(lower)) {
    return 'Kuliah';
  }
  if (/(video|konten|reel|reels|tiktok|youtube|desain|poster|caption|upload|unggah|edit|naskah|thumbnail)/i.test(lower)) {
    return 'Konten';
  }
  return 'Pribadi';
}

export function parseTaskInput(
  rawInput: string,
  defaultMode: AlarmMode = 'Tegas',
  now: Date = new Date()
): ParseResult | ParseFailure {
  const cleaned = rawInput.trim();
  if (cleaned.length < 5) {
    return {
      ok: false,
      reason: 'Teks terlalu pendek. Tulis minimal nama tugas agar dapat dideteksi.'
    };
  }

  const lower = cleaned.toLowerCase();
  let detectedDate: Date | null = null;
  let detectedTime: string | null = null;

  // 1. Relative date keywords
  if (/\bhari ini\b|\bmalam ini\b|\bsore ini\b|\bpagi ini\b|\bsiang ini\b/.test(lower)) {
    detectedDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (/\blusa\b/.test(lower)) {
    detectedDate = addDays(now, 2);
  } else if (/\bbesok\b/.test(lower)) {
    detectedDate = addDays(now, 1);
  } else {
    // Explicit date e.g. "28 Desember" or "28 des"
    const namedDate = lower.match(/\b(\d{1,2})\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\b/);
    if (namedDate) {
      const day = Number(namedDate[1]);
      const month = MONTH_MAP[namedDate[2]];
      let year = now.getFullYear();
      const candidate = new Date(year, month, day);
      if (candidate.getTime() < addDays(now, -1).getTime()) year += 1;
      detectedDate = new Date(year, month, day);
    } else {
      // Explicit numeric date DD/MM or DD-MM
      const numericDate = lower.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
      if (numericDate) {
        const day = Number(numericDate[1]);
        const month = Number(numericDate[2]) - 1;
        const yrRaw = numericDate[3];
        const year = yrRaw ? (yrRaw.length === 2 ? 2000 + Number(yrRaw) : Number(yrRaw)) : now.getFullYear();
        if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
          detectedDate = new Date(year, month, day);
        }
      } else {
        // Weekday names
        const weekdayMatch = lower.match(/\b(minggu|ahad|senin|selasa|rabu|kamis|jumat|jum'at|sabtu)\b/);
        if (weekdayMatch) {
          detectedDate = nextWeekday(now, WEEKDAY_MAP[weekdayMatch[1]]);
        }
      }
    }
  }

  // 2. Time extraction (supports "jam 14.00", "pukul 19:30", "jam 9 pagi", "jam 8 malam")
  const timeMatch = lower.match(/(?:jam|pukul)\s*(\d{1,2})(?:[.:](\d{2}))?\s*(pagi|siang|sore|malam|wib|wita|wit)?/i)
    ?? lower.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\s*(wib|wita|wit)?\b/i);

  if (timeMatch) {
    let hour = Number(timeMatch[1]);
    const minute = timeMatch[2] ? Number(timeMatch[2]) : 0;
    const period = (timeMatch[3] || '').toLowerCase();
    if ((period === 'malam' || period === 'sore' || period === 'siang') && hour >= 1 && hour <= 11) {
      hour += 12;
    }
    if (hour === 12 && period === 'pagi') hour = 0;
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      detectedTime = `${pad(hour)}:${pad(minute)}`;
    }
  }

  // 3. Category & Priority
  const category = detectCategory(cleaned);
  const urgentByKeyword = /\b(mendesak|urgent|penting|wajib|paling lambat|deadline|segera|harus|hari ini|besok)\b/i.test(lower);
  const priority: TaskPriority = urgentByKeyword ? 'Mendesak' : 'Bisa Ditunda';

  // 4. Title cleanup (strip WA greetings, hashtags, detected date/time phrases)
  let title = cleaned
    .replace(/\r?\n+/g, ' ')
    .replace(/assalamualaikum[^:,.]*[,:.]?/gi, '')
    .replace(/\binfo dari (?:pak|bu)\s+dosen\s*[:,]?/gi, '')
    .replace(/\bteman-teman[,!]?/gi, '')
    .replace(/\bpengumuman kelas[^:,.]*[:,]?/gi, '')
    .replace(/\btugas\s*:/gi, '')
    .replace(/\bdeadline\s*:[^.#\n]*/gi, '')
    .replace(/\btolong\b/gi, '')
    .replace(/#(kuliah|pribadi|konten)\b/gi, '')
    .replace(/\bpaling lambat\b/gi, '')
    .replace(/\b(?:di lms(?:\s+ya)?\.?)/gi, '')
    .replace(/\bjangan lupa[^.#\n]*/gi, '')
    .replace(/\bya\.\s*$/gi, '')
    .replace(/\b(hari ini|malam ini|sore ini|pagi ini|siang ini|besok|lusa)\b/gi, '')
    .replace(/\b(?:pada\s+)?(?:hari\s+)?(minggu|ahad|senin|selasa|rabu|kamis|jumat|jum'at|sabtu)\b/gi, '')
    .replace(/\b\d{1,2}\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\b/gi, '')
    .replace(/\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/gi, '')
    .replace(/(?:jam|pukul)\s*\d{1,2}(?:[.:]\d{2})?\s*(?:pagi|siang|sore|malam|wib|wita|wit)?/gi, '')
    .replace(/\b([01]?\d|2[0-3])[:.][0-5]\d\s*(?:wib|wita|wit)?\b/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,:;!-]+|[\s.,:;!-]+$/g, '');

  if (title.length < 3) {
    title = cleaned.replace(/#(kuliah|pribadi|konten)\b/gi, '').trim().slice(0, 60);
  }
  if (title.length < 3) {
    return {
      ok: false,
      reason: 'Teks kurang jelas atau nama tugas tidak terdeteksi. Coba foto ulang atau ketik manual.'
    };
  }
  title = title.charAt(0).toUpperCase() + title.slice(1);

  const detectedDeadline = detectedDate !== null || detectedTime !== null;
  const dueDate = formatIsoDate(detectedDate ?? addDays(now, 1));
  const dueTime = detectedTime ?? '23:59';

  const reminders: ReminderSettings = {
    hMinus1Day: true,
    hMinus3Hours: true,
    atDeadline: priority === 'Mendesak',
    mode: priority === 'Mendesak' ? defaultMode : 'Biasa'
  };

  return {
    ok: true,
    title: title.slice(0, 80),
    dueDate,
    dueTime,
    category,
    priority,
    reminders,
    notes: cleaned.length > 70 ? cleaned : '',
    detectedDeadline
  };
}

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.priority !== b.priority) return a.priority === 'Mendesak' ? -1 : 1;
    const da = `${a.dueDate}T${a.dueTime}`;
    const db = `${b.dueDate}T${b.dueTime}`;
    return da.localeCompare(db);
  });
}

export function formatFriendlyDeadline(dueDate: string, dueTime: string, now: Date = new Date()): string {
  const todayStr = formatIsoDate(now);
  const tomorrowStr = formatIsoDate(addDays(now, 1));
  const timeDisplay = dueTime.replace(':', '.');
  if (dueDate === todayStr) return `Hari ini, ${timeDisplay}`;
  if (dueDate === tomorrowStr) return `Besok, ${timeDisplay}`;
  const [y, m, d] = dueDate.split('-').map(Number);
  if (!y || !m || !d) return `${dueDate} ${timeDisplay}`;
  const dt = new Date(y, m - 1, d);
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${dayNames[dt.getDay()]}, ${d} ${monthNames[dt.getMonth()]} ${timeDisplay}`;
}

export function buildSeedTasks(now: Date = new Date()): Task[] {
  const tomorrow = formatIsoDate(addDays(now, 1));
  const in3Days = formatIsoDate(addDays(now, 3));
  const in4Days = formatIsoDate(addDays(now, 4));
  const created = now.toISOString();

  // Intentionally leave category "Konten" empty so tapping the Konten chip naturally shows the Blank State for SUS testing.
  return [
    {
      id: 'seed-1',
      title: 'Kumpulkan laporan basis data',
      dueDate: tomorrow,
      dueTime: '14:00',
      category: 'Kuliah',
      priority: 'Mendesak',
      reminders: {
        hMinus1Day: true,
        hMinus3Hours: true,
        atDeadline: true,
        mode: 'Tegas'
      },
      notes: 'Format PDF, unggah ke LMS sebelum jam 14.00 WIB.',
      completed: false,
      createdAt: created,
      source: 'Tempel WA'
    },
    {
      id: 'seed-2',
      title: 'Review catatan UX Research',
      dueDate: in3Days,
      dueTime: '19:00',
      category: 'Kuliah',
      priority: 'Bisa Ditunda',
      reminders: {
        hMinus1Day: true,
        hMinus3Hours: false,
        atDeadline: false,
        mode: 'Biasa'
      },
      notes: 'Rangkum hasil kuesioner 7 responden untuk bahan presentasi.',
      completed: false,
      createdAt: created,
      source: 'Ketik 1 Baris'
    },
    {
      id: 'seed-3',
      title: 'Bayar langganan cloud kampus',
      dueDate: in4Days,
      dueTime: '12:00',
      category: 'Pribadi',
      priority: 'Bisa Ditunda',
      reminders: {
        hMinus1Day: true,
        hMinus3Hours: false,
        atDeadline: false,
        mode: 'Biasa'
      },
      notes: 'Cek tagihan bulanan sebelum jatuh tempo.',
      completed: false,
      createdAt: created,
      source: 'Manual'
    }
  ];
}
