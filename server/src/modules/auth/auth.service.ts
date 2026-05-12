import bcrypt from 'bcryptjs';
import { User } from '../users/user.model';
import { signToken } from '../../lib/jwt';
import { SignupInput, LoginInput } from './auth.validation';

export async function signupUser(data: SignupInput) {
  const existing = await User.findOne({ email: data.email });
  if (existing) {
    throw Object.assign(new Error('Email already in use'), { statusCode: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({ email: data.email, passwordHash });

  const token = signToken({ userId: user._id.toString() });
  return { user: { _id: user._id, email: user.email }, token };
}

export async function loginUser(data: LoginInput) {
  const user = await User.findOne({ email: data.email });
  if (!user) {
    throw Object.assign(new Error('User not found'), { statusCode: 401 });
  }

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
  }

  const token = signToken({ userId: user._id.toString() });
  return { user: { _id: user._id, email: user.email }, token };
}
