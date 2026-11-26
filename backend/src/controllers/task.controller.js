const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const SORT_FIELDS = ['createdAt', 'dueDate', 'priority', 'status', 'title'];

exports.getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

  // users only ever see their own tasks
  const filter = { createdBy: req.user._id };
  if (status) filter.status = String(status);
  if (priority) filter.priority = String(priority);
  if (search) filter.$text = { $search: String(search) };

  // sort: ?sort=-createdAt  (whitelisted fields only)
  let sort = '-createdAt';
  if (req.query.sort) {
    const raw = String(req.query.sort);
    if (SORT_FIELDS.includes(raw.replace('-', ''))) sort = raw;
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: tasks,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;
  const task = await Task.create({
    title, description, status, priority, dueDate,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: 'Task created', data: task });
});

async function getOwnedTask(req) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  if (!task.createdBy.equals(req.user._id)) throw new ApiError(403, 'Not allowed');
  return task;
}

exports.getTask = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await getOwnedTask(req) });
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await getOwnedTask(req);
  ['title', 'description', 'status', 'priority', 'dueDate'].forEach((k) => {
    if (req.body[k] !== undefined) task[k] = req.body[k] || undefined;
  });
  await task.save();
  res.json({ success: true, message: 'Task updated', data: task });
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await getOwnedTask(req);
  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted' });
});
