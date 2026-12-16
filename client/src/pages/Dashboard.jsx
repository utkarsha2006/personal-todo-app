import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';

const TABS = [
  ['all', 'All'], ['pending', 'Pending'], ['upcoming', 'Upcoming'], ['overdue', 'Overdue'], ['completed', 'Completed'],
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Debounce search typing
  useEffect(() => { const t = setTimeout(() => setQ(search.trim()), 300); return () => clearTimeout(t); }, [search]);

  const load = useCallback(async () => {
    try {
      const params = { sort };
      if (status !== 'all') params.status = status;
      if (priority) params.priority = priority;
      if (q) params.q = q;
      const [t, s] = await Promise.all([api.tasks(params), api.stats()]);
      setTasks(t.tasks); setStats(s); setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [status, priority, sort, q]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing === 'new') await api.createTask(data);
    else await api.updateTask(editing._id, data);
    setEditing(null); load();
  };
  const toggle = async (t) => { await api.setComplete(t._id, !t.completed).catch((e) => setError(e.message)); load(); };
  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.title}"? This cannot be undone.`)) return;
    await api.deleteTask(t._id).catch((e) => setError(e.message)); load();
  };

  const filtered = status !== 'all' || priority || q;

  return (
    <>
      <div className="page-head">
        <h1>Your tasks</h1>
        <button className="btn primary" onClick={() => setEditing('new')}>New task</button>
      </div>

      <div className="stats">
        {TABS.map(([key, label]) => (
          <button key={key} className={`stat ${key} ${status === key ? 'active' : ''}`} onClick={() => setStatus(key)}>
            <span className="n">{stats[key] ?? 0}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input type="search" placeholder="Search title or description" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search tasks" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">Any priority</option><option value="high">High</option>
          <option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="due">Sort by due date</option><option value="priority">Sort by priority</option>
          <option value="newest">Sort by newest</option>
        </select>
      </div>

      {error && <p className="alert" role="alert">{error}</p>}

      {loading ? <p className="muted">Loading tasks…</p> : tasks.length === 0 ? (
        <div className="empty">
          <p>{filtered ? 'No tasks match these filters.' : 'No tasks yet.'}</p>
          {!filtered && <button className="btn primary" onClick={() => setEditing('new')}>Add your first task</button>}
        </div>
      ) : (
        <ul className="tasks">
          {tasks.map((t) => <TaskItem key={t._id} task={t} onToggle={toggle} onEdit={setEditing} onDelete={remove} />)}
        </ul>
      )}

      {editing && <TaskForm task={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />}
    </>
  );
}
