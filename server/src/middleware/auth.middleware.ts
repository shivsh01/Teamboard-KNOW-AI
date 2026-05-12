import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';
import { User } from '../modules/users/user.model';
import { asyncHandler } from './asyncHandler';

export const authMiddleware = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies?.token as string | undefined;

  if (!token) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
    return;
  }

  const user = await User.findById(payload.userId).select('-passwordHash');
  if (!user) {
    res.status(401).json({ success: false, message: 'User not found' });
    return;
  }

  req.user = user as typeof req.user;
  next();
});
