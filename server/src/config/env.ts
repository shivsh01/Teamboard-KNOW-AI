import dotenv from 'dotenv';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env variable: ${key}`);
  return value;
}

export const env = {
  port: parseInt(process.env['PORT'] ?? '5000', 10),
  mongoUri: requireEnv('MONGODB_URI'),
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpiresIn: process.env['JWT_EXPIRES_IN'] ?? '7d',
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  clientUrl: process.env['CLIENT_URL'] ?? 'http://localhost:3000',
};
