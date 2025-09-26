import express from 'express';
import cors from 'cors';
import { register, login } from './routes/auth';

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Auth routes
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

export default app;
