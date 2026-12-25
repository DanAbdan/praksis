import { useEffect, useState } from 'react';
import type { Task } from '../types';
import { formatFriendlyDeadline, sortTasks } from '../lib/parser';
import { IconAlarm, IconBack, IconPlus } from './Icons';

interface WidgetScreenProps {
  tasks: Task[];
  onBack: () => void;
  onQuickAdd: () => void;
  onOpenTask: (id: string) => void;
}

export function WidgetScreen({ tasks, onBack, onQuickAdd, onOpenTask }: WidgetScreenProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(now);

  const pending = sortTasks(tasks.filter((t) => !t.completed));
  const urgentCount = pending.filter((t) => t.priority === 'Mendesak').length;
  const topTasks = pending.slice(0, 3);

  return (
    <main className="screen-widget">
      <button type="button" className="back-btn" onClick={onBack}>
        <IconBack size={20} />
        Kembali ke Aplikasi
      </button>

      <p className="widget-clock" aria-label={`Pukul ${hh}:${mm}`}>
        {hh}:{mm}
      </p>
      <p className="widget-date">{dateLabel}</p>

      <section className="widget-card" aria-label="Mockup Widget Layar Utama Praksis">
        <div className="widget-header">
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Praksis · Hari Ini</div>
            <div style={{ fontSize: 11, color: 'var(--praksis-text-secondary)' }}>
              {pending.length === 0
                ? 'Semua tugas hari ini selesai'
                : `${pending.length} tugas tersisa, ${urgentCount} mendesak`}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: 44, height: 44, minHeight: 44, padding: 0 }}
            onClick={onQuickAdd}
            aria-label="Tambah tugas cepat dari widget"
          >
            <IconPlus size={22} />
          </button>
        </div>

        {topTasks.length === 0 ? (
          <div style={{ padding: '14px 10px', textAlign: 'center', fontSize: 13, color: 'var(--praksis-text-secondary)' }}>
            Semua beres! Ketuk + untuk menambah tugas baru.
          </div>
        ) : (
          <div className="stack-sm">
            {topTasks.map((task) => {
              const urgent = task.priority === 'Mendesak';
              return (
                <button
                  key={task.id}
                  type="button"
                  className={`widget-item ${urgent ? 'widget-item-urgent' : ''}`}
                  onClick={() => onOpenTask(task.id)}
                >
                  <span
                    className={`task-check-circle ${urgent ? 'task-check-circle-urgent' : ''}`}
                    style={{ width: 18, height: 18, flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--praksis-text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {task.title}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 500,
                        color: urgent ? 'var(--praksis-semantic-urgent-text)' : 'var(--praksis-text-secondary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4
                      }}
                    >
                      {urgent && <IconAlarm size={11} />}
                      {formatFriendlyDeadline(task.dueDate, task.dueTime)} · {task.category}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <p
        style={{
          margin: '14px auto 0',
          maxWidth: 300,
          textAlign: 'center',
          fontSize: 12,
          color: 'var(--praksis-text-secondary)'
        }}
      >
        Pratinjau widget layar utama. Ketuk tombol <strong>+</strong> untuk langsung membuka Quick Add tanpa masuk ke Beranda.
      </p>
    </main>
  );
}
