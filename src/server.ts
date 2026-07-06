import mongoose from 'mongoose';
import { createApp } from './app';
import { env } from './config/env';

async function start() {
  await mongoose.connect(env.MONGODB_URI);
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`);
    console.log(`Swagger UI: http://localhost:${env.PORT}/docs`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
