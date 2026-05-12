import { Router } from 'express';
import {
  listMembersHandler,
  inviteMemberHandler,
  updateMemberHandler,
  removeMemberHandler,
} from './member.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { workspaceAccessMiddleware, requireRole } from '../../middleware/workspace.middleware';
import { asyncHandler } from '../../middleware/asyncHandler';

const router = Router({ mergeParams: true });

router.use(authMiddleware, workspaceAccessMiddleware);

router.get('/', asyncHandler(listMembersHandler));
router.post('/invite', requireRole(['OWNER']), asyncHandler(inviteMemberHandler));
router.patch('/:memberId', requireRole(['OWNER']), asyncHandler(updateMemberHandler));
router.delete('/:memberId', requireRole(['OWNER']), asyncHandler(removeMemberHandler));

export default router;
