const fmt = (iso) =>
  new Date(iso).toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
  return (
    <li className={`task p-${task.priority} ${task.completed ? 'done' : ''}`}>
      <input
        type="checkbox" checked={task.completed} onChange={() => onToggle(task)}
        aria-label={task.completed ? `Reopen ${task.title}` : `Mark ${task.title} complete`}
      />
      <div className="task-body">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <div className="meta">
          <span className={`pill ${task.priority}`}>{task.priority}</span>
          {task.dueDate && <span className={overdue ? 'due overdue' : 'due'}>{overdue ? 'Overdue: ' : 'Due '}{fmt(task.dueDate)}</span>}
          {task.completed && <span className="due">Completed {fmt(task.completedAt)}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn ghost sm" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn ghost sm danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </li>
  );
}
