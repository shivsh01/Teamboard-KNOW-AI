import { Router } from 'express';
import {
  createWorkspaceHandler,
  listWorkspacesHandler,
  getWorkspaceHandler,
  deleteWorkspaceHandler,
} from './workspace.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { workspaceAccessMiddleware, requireRole } from '../../middleware/workspace.middleware';
import { asyncHandler } from '../../middleware/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.post('/', asyncHandler(createWorkspaceHandler));
router.get('/', asyncHandler(listWorkspacesHandler));
router.get('/:workspaceId', workspaceAccessMiddleware, asyncHandler(getWorkspaceHandler));
router.delete(
  '/:workspaceId',
  workspaceAccessMiddleware,
  requireRole(['OWNER']),
  asyncHandler(deleteWorkspaceHandler)
);

export default router;
