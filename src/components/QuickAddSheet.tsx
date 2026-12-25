import { useEffect, useRef, useState } from 'react';
import type { AlarmMode, QuickAddMode, Task, TaskCategory, TaskPriority } from '../types';
import {
  formatIsoDate,
  parseTaskInput,
  SAMPLE_OCR_CLEAR_TEXT,
  SAMPLE_WA_MESSAGE
} from '../lib/parser';
import { IconAlert, IconAlarm, IconClipboard, IconClose, IconImage, IconScan } from './Icons';

interface QuickAddSheetProps {
  defaultAlarmMode: AlarmMode;
  defaultCategory?: TaskCategory;
  onClose: () => void;
  onSaveTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
}

type SheetStep = 'input' | 'loading' | 'preview' | 'error' | 'manual';

export function QuickAddSheet({
  defaultAlarmMode,
  defaultCategory = 'Kuliah',
  onClose,
  onSaveTask
}: QuickAddSheetProps) {
  const [mode, setMode] = useState<QuickAddMode>('line');
  const [step, setStep] = useState<SheetStep>('input');
  const [textInput, setTextInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState('');
  const timerRef = useRef<number | null>(null);

  // Editable preview / manual draft
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState(formatIsoDate(new Date()));
  const [draftTime, setDraftTime] = useState('14:00');
  const [draftCategory, setDraftCategory] = useState<TaskCategory>(defaultCategory);
  const [draftPriority, setDraftPriority] = useState<TaskPriority>('Mendesak');
  const [draftH1, setDraftH1] = useState(true);
  const [draftH3, setDraftH3] = useState(true);
  const [draftAtDue, setDraftAtDue] = useState(true);
  const [draftMode, setDraftMode] = useState<AlarmMode>(defaultAlarmMode);
  const [draftNotes, setDraftNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Escape key closes modal (R-32)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [onClose]);

  const runParsing = (rawText: string, forceBlurry = false) => {
    setStep('loading');
    timerRef.current = window.setTimeout(() => {
      if (forceBlurry) {
        setErrorMessage('Teks kurang jelas atau tenggat waktu tidak terdeteksi. Coba foto ulang atau ketik manual.');
        setStep('error');
        return;
      }
      const res = parseTaskInput(rawText, defaultAlarmMode);
      if (!res.ok) {
        setErrorMessage(`${res.reason} Coba perbaiki teks atau isi manual.`);
        setStep('error');
        return;
      }
      setDraftTitle(res.title);
      setDraftDate(res.dueDate);
      setDraftTime(res.dueTime);
      setDraftCategory(res.category);
      setDraftPriority(res.priority);
      setDraftH1(res.reminders.hMinus1Day);
      setDraftH3(res.reminders.hMinus3Hours);
      setDraftAtDue(res.reminders.atDeadline);
      setDraftMode(res.reminders.mode);
      setDraftNotes(res.notes);
      setFormError(null);
      setStep('preview');
    }, 1100);
  };

  const handleProcess = () => {
    if (mode === 'screenshot') {
      if (!imagePreview) {
        setErrorMessage('Belum ada gambar tangkapan layar dipilih. Unggah foto atau gunakan simulasi.');
        setStep('error');
        return;
      }
      // Simulated OCR reading of uploaded screenshot using clean text parser
      runParsing(SAMPLE_OCR_CLEAR_TEXT, false);
      return;
    }
    runParsing(textInput, false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftTitle.trim().length < 2) {
      setFormError('Judul tugas wajib diisi minimal 2 karakter.');
      return;
    }
    if (!draftDate) {
      setFormError('Tanggal tenggat wajib dipilih.');
      return;
    }
    const sourceLabel =
      step === 'manual'
        ? 'Manual'
        : mode === 'wa'
          ? 'Tempel WA'
          : mode === 'screenshot'
            ? 'Screenshot'
            : 'Ketik 1 Baris';

    onSaveTask({
      title: draftTitle.trim(),
      dueDate: draftDate,
      dueTime: draftTime || '23:59',
      category: draftCategory,
      priority: draftPriority,
      reminders: {
        hMinus1Day: draftH1,
        hMinus3Hours: draftH3,
        atDeadline: draftAtDue,
        mode: draftMode
      },
      notes: draftNotes.trim(),
      source: sourceLabel
    });
    onClose();
  };

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="quick-add-title">
        <div className="sheet-grab" aria-hidden="true" />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <h2 id="quick-add-title" className="screen-heading">
            {step === 'preview'
              ? 'Pratinjau Tugas Baru'
              : step === 'manual'
                ? 'Isi Tugas Manual'
                : step === 'loading'
                  ? 'Memproses Input...'
                  : step === 'error'
                    ? 'Deteksi Belum Berhasil'
                    : 'Tambah Tugas Cepat'}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup panel tambah tugas">
            <IconClose size={20} />
          </button>
        </div>

        {step === 'input' && (
          <div className="stack-md">
            <div className="chip-row" role="tablist" aria-label="Mode tambah tugas" style={{ marginBottom: 0 }}>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'line'}
                className={`chip ${mode === 'line' ? 'chip-active' : ''}`}
                onClick={() => setMode('line')}
              >
                Ketik 1 Baris
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'wa'}
                className={`chip ${mode === 'wa' ? 'chip-active' : ''}`}
                onClick={() => setMode('wa')}
              >
                Tempel WA
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'screenshot'}
                className={`chip ${mode === 'screenshot' ? 'chip-active' : ''}`}
                onClick={() => setMode('screenshot')}
              >
                Screenshot
              </button>
            </div>

            {mode === 'line' && (
              <div className="field">
                <label htmlFor="qa-line" className="field-label">
                  Tulis kalimat alami
                </label>
                <textarea
                  id="qa-line"
                  className="textarea"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Contoh: Kumpulkan laporan basis data besok jam 14.00 #Kuliah"
                />
                <span style={{ fontSize: 11, color: 'var(--praksis-text-secondary)' }}>
                  Mendukung tanggal (hari ini, besok, lusa, Jumat), jam (14.00), dan tag (#Kuliah, #Pribadi, #Konten).
                </span>
              </div>
            )}

            {mode === 'wa' && (
              <div className="field">
                <label htmlFor="qa-wa" className="field-label">
                  Tempel teks chat grup WhatsApp
                </label>
                <textarea
                  id="qa-wa"
                  className="textarea"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Salin pesan pengumuman kelas dari WA lalu tempel di sini..."
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: 42 }}
                  onClick={() => setTextInput(SAMPLE_WA_MESSAGE)}
                >
                  <IconClipboard size={16} />
                  Tempel Contoh Chat WA
                </button>
              </div>
            )}

            {mode === 'screenshot' && (
              <div className="stack-sm">
                <label htmlFor="qa-file" className="upload-box">
                  <input
                    id="qa-file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Pratinjau screenshot yang diunggah" className="upload-preview" />
                      <span style={{ fontWeight: 600, color: 'var(--praksis-text-primary)' }}>{imageName}</span>
                    </>
                  ) : (
                    <>
                      <IconImage size={28} />
                      <span style={{ fontWeight: 600, color: 'var(--praksis-text-primary)' }}>
                        Pilih gambar screenshot chat/pengumuman
                      </span>
                      <span style={{ fontSize: 11 }}>
                        Simulasi OCR sisi klien untuk demo & uji SUS.
                      </span>
                    </>
                  )}
                </label>
                <div className="row-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => runParsing(SAMPLE_OCR_CLEAR_TEXT, false)}
                  >
                    <IconScan size={16} />
                    Contoh Jelas
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => runParsing('', true)}
                  >
                    <IconAlert size={16} />
                    Foto Buram
                  </button>
                </div>
              </div>
            )}

            {mode !== 'screenshot' && (
              <div className="row-2">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setMode('wa');
                    setTextInput(SAMPLE_WA_MESSAGE);
                    runParsing(SAMPLE_WA_MESSAGE, false);
                  }}
                >
                  <IconClipboard size={16} />
                  Uji Teks WA
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => runParsing('', true)}
                >
                  <IconAlert size={16} />
                  Uji Error
                </button>
              </div>
            )}

            <button type="button" className="btn btn-primary btn-full" onClick={handleProcess}>
              <IconScan size={18} />
              Proses & Deteksi Jadwal
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => {
                setDraftTitle('');
                setDraftCategory(defaultCategory);
                setDraftPriority('Bisa Ditunda');
                setDraftMode(defaultAlarmMode);
                setFormError(null);
                setStep('manual');
              }}
            >
              Atau Isi Manual
            </button>
          </div>
        )}

        {step === 'loading' && (
          <div className="state-panel" aria-busy="true">
            <div className="state-icon state-icon-brand">
              <IconScan size={30} />
            </div>
            <p className="state-title">Membaca teks & mendeteksi tenggat waktu...</p>
            <p className="state-desc">Menyiapkan kartu pratinjau agar bisa kamu periksa sebelum disimpan.</p>
            <div className="stack-sm" style={{ width: '100%', marginTop: 8 }}>
              <div className="skeleton" style={{ height: 14, width: '100%' }} />
              <div className="skeleton" style={{ height: 14, width: '78%' }} />
              <div className="progress-track" style={{ marginTop: 8 }}>
                <div className="progress-bar" />
              </div>
            </div>
          </div>
        )}

        {step === 'error' && (
          <div className="state-panel" role="alert">
            <div className="state-icon state-icon-urgent">
              <IconAlert size={30} />
            </div>
            <p className="state-title">Teks kurang jelas dibaca</p>
            <p className="state-desc">{errorMessage}</p>
            <div className="stack-sm" style={{ width: '100%', marginTop: 12 }}>
              <button type="button" className="btn btn-primary btn-full" onClick={() => setStep('input')}>
                Coba Lagi
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  setDraftTitle('');
                  setFormError(null);
                  setStep('manual');
                }}
              >
                Isi Manual
              </button>
            </div>
          </div>
        )}

        {(step === 'preview' || step === 'manual') && (
          <form className="stack-md" onSubmit={handleSaveDraft} noValidate>
            {step === 'preview' && (
              <span className="badge badge-success" style={{ width: 'fit-content' }}>
                Hasil Deteksi: Periksa & edit sebelum simpan
              </span>
            )}

            <div className="field">
              <label htmlFor="draft-title" className="field-label">
                Judul Tugas
              </label>
              <input
                id="draft-title"
                type="text"
                className="input"
                value={draftTitle}
                onChange={(e) => {
                  setDraftTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Nama tugas..."
              />
            </div>

            <div className="row-2">
              <div className="field">
                <label htmlFor="draft-date" className="field-label">
                  Tanggal Tenggat
                </label>
                <input
                  id="draft-date"
                  type="date"
                  className="input"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="draft-time" className="field-label">
                  Jam
                </label>
                <input
                  id="draft-time"
                  type="time"
                  className="input"
                  value={draftTime}
                  onChange={(e) => setDraftTime(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <span className="field-label">Kategori</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(['Kuliah', 'Pribadi', 'Konten'] as TaskCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${draftCategory === cat ? 'chip-active' : ''}`}
                    aria-pressed={draftCategory === cat}
                    onClick={() => setDraftCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field-label">Prioritas</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`seg-btn ${draftPriority === 'Mendesak' ? 'seg-btn-active-urgent' : ''}`}
                  aria-pressed={draftPriority === 'Mendesak'}
                  onClick={() => setDraftPriority('Mendesak')}
                >
                  Mendesak
                </button>
                <button
                  type="button"
                  className={`seg-btn ${draftPriority === 'Bisa Ditunda' ? 'seg-btn-active-brand' : ''}`}
                  aria-pressed={draftPriority === 'Bisa Ditunda'}
                  onClick={() => setDraftPriority('Bisa Ditunda')}
                >
                  Bisa Ditunda
                </button>
              </div>
            </div>

            <div className="surface-card stack-sm" style={{ padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Pengingat Bertingkat</span>
                <span className={`badge ${draftMode === 'Tegas' ? 'badge-urgent' : 'badge-neutral'}`}>
                  <IconAlarm size={11} />
                  {draftMode === 'Tegas' ? 'Alarm Tegas' : 'Biasa'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`chip ${draftH1 ? 'chip-active' : ''}`}
                  aria-pressed={draftH1}
                  onClick={() => setDraftH1((v) => !v)}
                >
                  H-1 Hari
                </button>
                <button
                  type="button"
                  className={`chip ${draftH3 ? 'chip-active' : ''}`}
                  aria-pressed={draftH3}
                  onClick={() => setDraftH3((v) => !v)}
                >
                  H-3 Jam
                </button>
                <button
                  type="button"
                  className={`chip ${draftAtDue ? 'chip-active' : ''}`}
                  aria-pressed={draftAtDue}
                  onClick={() => setDraftAtDue((v) => !v)}
                >
                  Saat Tenggat
                </button>
              </div>
            </div>

            {formError && (
              <div className="alert-banner" role="alert">
                <IconAlert size={16} />
                <span>{formError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-full">
              Simpan Tugas
            </button>
            <button type="button" className="btn btn-secondary btn-full" onClick={() => setStep('input')}>
              Ubah Teks Awal
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
