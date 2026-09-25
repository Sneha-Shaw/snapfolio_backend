import mongoose from 'mongoose';
import { env } from './env';

mongoose.set('strictQuery', true);

let connecting: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (connecting) return connecting;

  connecting = mongoose
    .connect(env.MONGODB_URI)
    .then((instance) => {
      console.log(`✅ MongoDB connected → ${mongoose.connection.name}`);
      return instance;
    })
    .catch((err) => {
      connecting = null;
      console.error('❌ MongoDB connection failed:', err instanceof Error ? err.message : err);
      throw err;
    });

  return connecting;
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  connecting = null;
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});
