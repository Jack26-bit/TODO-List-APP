import { ensureTasksTable } from '../config/database.js';
import { taskModel } from '../models/taskModel.js';
import { HttpError } from '../middleware/errorMiddleware.js';

export const taskService = {
  async createTask(payload) {
    await ensureTasksTable();
    return taskModel.create(payload);
  },

  async getAllTasks(filters) {
    await ensureTasksTable();
    return taskModel.findAll(filters);
  },

  async getTaskById(id) {
    await ensureTasksTable();
    const task = await taskModel.findById(id);
    if (!task) {
      throw new HttpError(404, 'Task not found.', 'TASK_NOT_FOUND');
    }
    return task;
  },

  async updateTask(id, payload) {
    await ensureTasksTable();
    const updated = await taskModel.update(id, payload);
    if (!updated) {
      throw new HttpError(404, 'Task not found.', 'TASK_NOT_FOUND');
    }
    return updated;
  },

  async updateTaskStatus(id, status) {
    await ensureTasksTable();
    const updated = await taskModel.updateStatus(id, status);
    if (!updated) {
      throw new HttpError(404, 'Task not found.', 'TASK_NOT_FOUND');
    }
    return updated;
  },

  async deleteTask(id) {
    await ensureTasksTable();
    const deleted = await taskModel.remove(id);
    if (!deleted) {
      throw new HttpError(404, 'Task not found.', 'TASK_NOT_FOUND');
    }
    return deleted;
  },
};
