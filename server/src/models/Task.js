const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    // Every task is owned by exactly one user. All queries filter on this field.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    priority: { type: String, enum: { values: ['low', 'medium', 'high'], message: 'Priority must be low, medium or high' }, default: 'medium' },
    dueDate: { type: Date, default: null },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
