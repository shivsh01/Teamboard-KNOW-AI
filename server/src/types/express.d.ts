import { Types } from 'mongoose';
import { IUser } from '../modules/users/user.model';
import { IWorkspaceMember } from '../modules/members/member.model';

declare global {
  namespace Express {
    interface Request {
      user?: IUser & { _id: Types.ObjectId };
      membership?: IWorkspaceMember;
    }
  }
}
