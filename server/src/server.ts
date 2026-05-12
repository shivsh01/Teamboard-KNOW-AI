import { connectDB } from './config/db';
import { env } from './config/env';
import app from './app';

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start();
