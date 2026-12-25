import type { Task } from '../types';
import { formatFriendlyDeadline } from '../lib/parser';
import { IconAlarm, IconCheck } from './Icons';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

export function TaskCard({ task, onToggle, onOpen }: TaskCardProps) {
  const isUrgent = task.priority === 'Mendesak' && !task.completed;
  const deadlineText = formatFriendlyDeadline(task.dueDate, task.dueTime);

  return (
    <article className={`task-card ${isUrgent ? 'task-card-urgent' : ''}`}>
      <button
        type="button"
        className="task-check-btn"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? `Batalkan selesai: ${task.title}` : `Tandai selesai: ${task.title}`}
        aria-pressed={task.completed}
      >
        <span
          className={`task-check-circle ${
            task.completed ? 'task-check-circle-done' : isUrgent ? 'task-check-circle-urgent' : ''
          }`}
        >
          {task.completed && <IconCheck size={14} />}
        </span>
      </button>

      <button
        type="button"
        className="task-body-btn"
        onClick={() => onOpen(task.id)}
        aria-label={`Buka detail tugas ${task.title}`}
      >
        <span className={`task-title ${task.completed ? 'task-title-done' : ''}`}>{task.title}</span>
        <span className="task-meta">
          {isUrgent && <span className="badge badge-urgent">Mendesak</span>}
          {task.completed && <span className="badge badge-success">Selesai</span>}
          <span className="badge badge-neutral">{task.category}</span>
          <span className={`task-time ${isUrgent ? 'task-time-urgent' : ''}`}>{deadlineText}</span>
          {!task.completed && task.reminders.mode === 'Tegas' && (
            <span className="badge badge-warning">
              <IconAlarm size={11} />
              Tegas
            </span>
          )}
        </span>
      </button>
    </article>
  );
}
