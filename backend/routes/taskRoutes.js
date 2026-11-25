import express from 'express';
import { taskController } from '../controllers/taskController.js';
import {
  validateCreateTask,
  validateStatusUpdate,
  validateTaskId,
  validateTaskQuery,
  validateUpdateTask,
} from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/', validateCreateTask, taskController.createTask);
router.get('/', validateTaskQuery, taskController.getTasks);
router.get('/:id', validateTaskId, taskController.getTaskById);
router.put('/:id', validateTaskId, validateUpdateTask, taskController.updateTask);
router.patch('/:id/status', validateTaskId, validateStatusUpdate, taskController.updateTaskStatus);
router.delete('/:id', validateTaskId, taskController.deleteTask);

export default router;
