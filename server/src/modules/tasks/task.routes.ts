import { Router } from 'express';
import {
  listTasksHandler,
  createTaskHandler,
  updateTaskHandler,
  deleteTaskHandler,
} from './task.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { workspaceAccessMiddleware, requireRole } from '../../middleware/workspace.middleware';
import { asyncHandler } from '../../middleware/asyncHandler';

const router = Router({ mergeParams: true });

router.use(authMiddleware, workspaceAccessMiddleware);

router.get('/', asyncHandler(listTasksHandler));
router.post('/', requireRole(['OWNER', 'MEMBER']), asyncHandler(createTaskHandler));
router.patch('/:taskId', requireRole(['OWNER', 'MEMBER']), asyncHandler(updateTaskHandler));
router.delete('/:taskId', requireRole(['OWNER', 'MEMBER']), asyncHandler(deleteTaskHandler));

export default router;
