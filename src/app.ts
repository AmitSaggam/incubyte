import express from 'express';
import cors from 'cors';
import { register, login, authenticateToken, requireAdmin } from './routes/auth';
import { createSweet, getAllSweets, searchSweets, updateSweet, deleteSweet } from './routes/sweets';
import { purchaseSweet, restockSweet } from './routes/inventory';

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

// Sweet routes (all require authentication)
app.get('/api/sweets', authenticateToken, getAllSweets);
app.get('/api/sweets/search', authenticateToken, searchSweets);

// Admin-only sweet routes
app.post('/api/sweets', authenticateToken, requireAdmin, createSweet);
app.put('/api/sweets/:id', authenticateToken, requireAdmin, updateSweet);
app.delete('/api/sweets/:id', authenticateToken, requireAdmin, deleteSweet);

// Inventory routes
app.post('/api/sweets/:id/purchase', authenticateToken, purchaseSweet);
app.post('/api/sweets/:id/restock', authenticateToken, requireAdmin, restockSweet);

export default app;
