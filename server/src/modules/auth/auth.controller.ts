import { Request, Response } from 'express';
import { signupSchema, loginSchema } from './auth.validation';
import { signupUser, loginUser } from './auth.service';
import { env } from '../../config/env';

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export async function signup(req: Request, res: Response): Promise<void> {
  const data = signupSchema.parse(req.body);
  const { user, token } = await signupUser(data);
  res.cookie('token', token, cookieOptions);
  res.status(201).json({ success: true, data: { user } });
}

export async function login(req: Request, res: Response): Promise<void> {
  const data = loginSchema.parse(req.body);
  const { user, token } = await loginUser(data);
  res.cookie('token', token, cookieOptions);
  res.json({ success: true, data: { user } });
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out' });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: { user: req.user } });
}
