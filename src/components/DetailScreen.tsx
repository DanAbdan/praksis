import { useEffect, useState } from 'react';
import type { AlarmMode, Task, TaskCategory, TaskPriority } from '../types';
import { playAlarmPreview, stopAlarmPreview } from '../lib/alarm';
import { IconAlarm, IconBack, IconBell, IconTrash } from './Icons';

interface DetailScreenProps {
  task: Task;
  onBack: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function DetailScreen({ task, onBack, onUpdate, onDelete }: DetailScreenProps) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [dueTime, setDueTime] = useState(task.dueTime);
  const [category, setCategory] = useState<TaskCategory>(task.category);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [h1, setH1] = useState(task.reminders.hMinus1Day);
  const [h3, setH3] = useState(task.reminders.hMinus3Hours);
  const [atDue, setAtDue] = useState(task.reminders.atDeadline);
  const [alarmMode, setAlarmMode] = useState<AlarmMode>(task.reminders.mode);
  const [notes, setNotes] = useState(task.notes);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioMessage, setAudioMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => stopAlarmPreview();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onUpdate({
      ...task,
      title: title.trim(),
      dueDate,
      dueTime,
      category,
      priority,
      reminders: {
        hMinus1Day: h1,
        hMinus3Hours: h3,
        atDeadline: atDue,
        mode: alarmMode
      },
      notes: notes.trim()
    });
    onBack();
  };

  const handleTestSound = () => {
    if (isPlaying) {
      stopAlarmPreview();
      setIsPlaying(false);
      setAudioMessage(null);
      return;
    }
    setIsPlaying(true);
    setAudioMessage(
      alarmMode === 'Tegas'
        ? 'Memutar contoh Alarm Deadline Tegas...'
        : 'Memutar contoh Pengingat Biasa...'
    );
    const ok = playAlarmPreview(alarmMode, () => {
      setIsPlaying(false);
      setAudioMessage(null);
    });
    if (!ok) {
      setIsPlaying(false);
      setAudioMessage('Audio browser tidak tersedia di perangkat ini.');
    }
  };

  return (
    <main className="screen" style={{ paddingBottom: 32 }}>
      <button type="button" className="back-btn" onClick={onBack}>
        <IconBack size={20} />
        Hari Ini
      </button>

      <form className="stack-md" onSubmit={handleSave} style={{ marginTop: 8 }}>
        <div className="field">
          <label htmlFor="detail-title" className="field-label">
            Judul Tugas
          </label>
          <input
            id="detail-title"
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="row-2">
          <div className="field">
            <label htmlFor="detail-date" className="field-label">
              Tanggal Tenggat
            </label>
            <input
              id="detail-date"
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="detail-time" className="field-label">
              Jam
            </label>
            <input
              id="detail-time"
              type="time"
              className="input"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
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
                className={`chip ${category === cat ? 'chip-active' : ''}`}
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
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
              className={`seg-btn ${priority === 'Mendesak' ? 'seg-btn-active-urgent' : ''}`}
              aria-pressed={priority === 'Mendesak'}
              onClick={() => setPriority('Mendesak')}
            >
              Mendesak
            </button>
            <button
              type="button"
              className={`seg-btn ${priority === 'Bisa Ditunda' ? 'seg-btn-active-brand' : ''}`}
              aria-pressed={priority === 'Bisa Ditunda'}
              onClick={() => setPriority('Bisa Ditunda')}
            >
              Bisa Ditunda
            </button>
          </div>
        </div>

        <div>
          <p className="section-label" style={{ marginTop: 4 }}>
            Pengingat Bertingkat
          </p>
          <div className="setting-group">
            {[
              { id: 'sw-h1', label: 'H-1 Hari', desc: 'Persiapan sehari sebelum tenggat', val: h1, set: setH1 },
              { id: 'sw-h3', label: 'H-3 Jam', desc: 'Peringatan akhir sebelum dikumpulkan', val: h3, set: setH3 },
              { id: 'sw-at', label: 'Saat Tenggat', desc: 'Tepat pada jam tenggat waktu', val: atDue, set: setAtDue }
            ].map((item) => (
              <div key={item.id} className="setting-row">
                <div>
                  <div className="setting-title">{item.label}</div>
                  <div className="setting-desc">{item.desc}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.val}
                  aria-label={`Aktifkan pengingat ${item.label}`}
                  className="switch"
                  onClick={() => item.set((v) => !v)}
                >
                  <span className="switch-knob" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label">Mode Notifikasi</span>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${alarmMode === 'Biasa' ? 'seg-btn-active-brand' : ''}`}
              aria-pressed={alarmMode === 'Biasa'}
              onClick={() => setAlarmMode('Biasa')}
            >
              <IconBell size={16} />
              Biasa
            </button>
            <button
              type="button"
              className={`seg-btn ${alarmMode === 'Tegas' ? 'seg-btn-active-urgent' : ''}`}
              aria-pressed={alarmMode === 'Tegas'}
              onClick={() => setAlarmMode('Tegas')}
            >
              <IconAlarm size={16} />
              Alarm Tegas
            </button>
          </div>
          <button type="button" className="btn btn-secondary btn-full" onClick={handleTestSound}>
            <IconAlarm size={16} />
            {isPlaying ? 'Hentikan Suara Alarm' : 'Uji Bunyi Alarm'}
          </button>
          {audioMessage && (
            <span style={{ fontSize: 12, color: 'var(--praksis-text-secondary)' }} role="status">
              {audioMessage}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="detail-notes" className="field-label">
            Catatan Kecil
          </label>
          <textarea
            id="detail-notes"
            className="textarea"
            style={{ minHeight: 84 }}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tambahkan link LMS, format file, atau catatan anggota kelompok..."
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full">
          Simpan Perubahan
        </button>

        {!confirmDelete ? (
          <button type="button" className="btn btn-danger btn-full" onClick={() => setConfirmDelete(true)}>
            <IconTrash size={17} />
            Hapus Tugas
          </button>
        ) : (
          <div className="surface-card stack-sm" role="alertdialog" aria-label="Konfirmasi hapus tugas">
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>Yakin ingin menghapus tugas ini?</p>
            <div className="row-2">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmDelete(false)}>
                Batal
              </button>
              <button type="button" className="btn btn-danger" onClick={() => onDelete(task.id)}>
                Ya, Hapus
              </button>
            </div>
          </div>
        )}
      </form>
    </main>
  );
}
