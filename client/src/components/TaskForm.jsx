import { useState } from 'react';

// Converts an ISO date to the value format <input type="datetime-local"> expects (local time).
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    dueDate: toLocalInput(task?.dueDate),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await onSave({ ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null });
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form className="panel modal" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <h2>{task ? 'Edit task' : 'New task'}</h2>
        {error && <p className="alert" role="alert">{error}</p>}
        <label>Title<input required maxLength={120} autoFocus value={form.title} onChange={set('title')} /></label>
        <label>Description
          <textarea rows={3} maxLength={1000} value={form.description} onChange={set('description')} />
        </label>
        <div className="row">
          <label>Priority
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label>Due date and time
            <input type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
          </label>
        </div>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={busy}>{task ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
    </div>
  );
}
