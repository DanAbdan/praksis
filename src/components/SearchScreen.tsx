import { useMemo, useState } from 'react';
import type { Task, TaskCategory } from '../types';
import { sortTasks } from '../lib/parser';
import { TaskCard } from './TaskCard';
import { IconBack, IconClose, IconSearch } from './Icons';

interface SearchScreenProps {
  tasks: Task[];
  onBack: () => void;
  onToggleTask: (id: string) => void;
  onOpenTask: (id: string) => void;
}

type StatusFilter = 'Semua' | 'Aktif' | 'Mendesak' | 'Selesai';

export function SearchScreen({ tasks, onBack, onToggleTask, onOpenTask }: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('Aktif');
  const [category, setCategory] = useState<'Semua' | TaskCategory>('Semua');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortTasks(
      tasks.filter((t) => {
        if (status === 'Aktif' && t.completed) return false;
        if (status === 'Mendesak' && (t.completed || t.priority !== 'Mendesak')) return false;
        if (status === 'Selesai' && !t.completed) return false;
        if (category !== 'Semua' && t.category !== category) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      })
    );
  }, [tasks, query, status, category]);

  return (
    <main className="screen" style={{ paddingBottom: 32 }}>
      <button type="button" className="back-btn" onClick={onBack}>
        <IconBack size={20} />
        Hari Ini
      </button>

      <h1 className="screen-title" style={{ marginTop: 8, marginBottom: 14 }}>
        Cari & Filter
      </h1>

      <div style={{ position: 'relative', marginBottom: 14 }}>
        <label htmlFor="search-input" className="sr-only">
          Cari judul tugas
        </label>
        <IconSearch
          size={18}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--praksis-text-secondary)',
            pointerEvents: 'none'
          }}
        />
        <input
          id="search-input"
          type="search"
          className="input"
          style={{ paddingLeft: 42, paddingRight: query ? 44 : 14 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul tugas atau kata kunci..."
          autoFocus
        />
        {query && (
          <button
            type="button"
            className="icon-btn"
            style={{
              position: 'absolute',
              right: 2,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: 'transparent',
              width: 40,
              height: 40
            }}
            onClick={() => setQuery('')}
            aria-label="Hapus kata kunci pencarian"
          >
            <IconClose size={18} />
          </button>
        )}
      </div>

      <div className="chip-row" aria-label="Filter status tugas" style={{ marginBottom: 10 }}>
        {(['Aktif', 'Mendesak', 'Selesai', 'Semua'] as StatusFilter[]).map((st) => (
          <button
            key={st}
            type="button"
            className={`chip ${status === st ? 'chip-active' : ''}`}
            aria-pressed={status === st}
            onClick={() => setStatus(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="chip-row" aria-label="Filter kategori tugas">
        {(['Semua', 'Kuliah', 'Pribadi', 'Konten'] as const).map((cat) => (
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

      {results.length === 0 ? (
        <div className="state-panel">
          <div className="state-icon" style={{ borderRadius: 999 }}>
            <IconSearch size={28} />
          </div>
          <p className="state-title">Tugas tidak ditemukan</p>
          <p className="state-desc">
            {query.trim()
              ? `Tidak ada tugas yang cocok dengan kata kunci "${query.trim()}".`
              : 'Tidak ada tugas pada kombinasi filter saat ini.'}
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setQuery('');
              setStatus('Semua');
              setCategory('Semua');
            }}
          >
            Hapus Pencarian
          </button>
        </div>
      ) : (
        <div className="task-list">
          {results.map((task) => (
            <TaskCard key={task.id} task={task} onToggle={onToggleTask} onOpen={onOpenTask} />
          ))}
        </div>
      )}

      {query.trim() === '' && (
        <button
          type="button"
          className="btn btn-secondary btn-full"
          style={{ marginTop: 20 }}
          onClick={() => setQuery('xyz')}
        >
          Uji Empty Search (&quot;xyz&quot;)
        </button>
      )}
    </main>
  );
}
