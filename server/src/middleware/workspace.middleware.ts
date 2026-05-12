import { Request, Response, NextFunction } from 'express';
import { WorkspaceMember, MemberRole } from '../modules/members/member.model';
import { asyncHandler } from './asyncHandler';

export const workspaceAccessMiddleware = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { workspaceId } = req.params;
    const userId = req.user?._id?.toString();

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const membership = await WorkspaceMember.findOne({ workspaceId, userId });

    if (!membership) {
      res.status(403).json({ success: false, message: 'Access denied to this workspace' });
      return;
    }

    req.membership = membership;
    next();
  }
);

export function requireRole(roles: MemberRole[]) {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const role = req.membership?.role;

    if (!role || !roles.includes(role)) {
      res.status(403).json({ success: false, message: 'Insufficient permissions' });
      return;
    }

    next();
  });
}
