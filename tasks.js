const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.use(auth); // every task route requires a signed-in user

// PRIVACY: every query below includes { owner: req.user._id }.
// A task that belongs to someone else is indistinguishable from one that doesn't exist (404).
const mine = (req, extra = {}) => ({ owner: req.user._id, ...extra });
const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(404).json({ message: 'Task not found' });

// Only these fields may be set by the client. `owner` can never be supplied or changed.
const pick = (b) => {
  const out = {};
  for (const k of ['title', 'description', 'priority']) if (b[k] !== undefined) out[k] = b[k];
  if (b.dueDate !== undefined) out.dueDate = b.dueDate ? new Date(b.dueDate) : null;
  if (out.dueDate && isNaN(out.dueDate)) out.dueDate = undefined;
  return out;
};

const statusFilter = (status, now = new Date()) => ({
  pending: { completed: false },
  completed: { completed: true },
  overdue: { completed: false, dueDate: { $lt: now } },
  upcoming: { completed: false, dueDate: { $gte: now } },
}[status] || {});

router.get('/', async (req, res, next) => {
  try {
    const { status, priority, q, sort = 'due' } = req.query;
    const filter = mine(req, statusFilter(status));
    if (['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
    if (q) {
      const rx = new RegExp(String(q).slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }
    const order = {
      due: { dueDate: 1, createdAt: -1 }, // MongoDB sorts nulls first; handled below
      newest: { createdAt: -1 },
      priority: { createdAt: -1 },
    }[sort] || { createdAt: -1 };
    let tasks = await Task.find(filter).sort(order);
    if (sort === 'due') tasks = [...tasks.filter((t) => t.dueDate), ...tasks.filter((t) => !t.dueDate)];
    if (sort === 'priority') {
      const rank = { high: 0, medium: 1, low: 2 };
      tasks.sort((a, b) => rank[a.priority] - rank[b.priority]);
    }
    res.json({ tasks });
  } catch (e) { next(e); }
});

router.get('/stats', async (req, res, next) => {
  try {
    const now = new Date();
    const count = (s) => Task.countDocuments(mine(req, statusFilter(s, now)));
    const [all, pending, completed, overdue, upcoming] = await Promise.all(
      [undefined, 'pending', 'completed', 'overdue', 'upcoming'].map(count)
    );
    res.json({ all, pending, completed, overdue, upcoming });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const task = await Task.create({ ...pick(req.body), owner: req.user._id });
    res.status(201).json({ task });
  } catch (e) { next(e); }
});

router.get('/:id', validId, async (req, res, next) => {
  try {
    const task = await Task.findOne(mine(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (e) { next(e); }
});

router.put('/:id', validId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(mine(req, { _id: req.params.id }), pick(req.body), {
      new: true, runValidators: true,
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (e) { next(e); }
});

// Mark complete / reopen
router.patch('/:id/complete', validId, async (req, res, next) => {
  try {
    const completed = Boolean(req.body.completed);
    const task = await Task.findOneAndUpdate(
      mine(req, { _id: req.params.id }),
      { completed, completedAt: completed ? new Date() : null },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (e) { next(e); }
});

router.delete('/:id', validId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete(mine(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
