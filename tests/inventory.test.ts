import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

describe('Inventory endpoints', () => {
  let userToken: string;
  let adminToken: string;
  let userId: number;
  let adminId: number;
  let sweetId: number;

  beforeEach(async () => {
    // Clean up test data
    await prisma.sweet.deleteMany();
    await prisma.user.deleteMany();

    // Create test user with unique email
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: `user-${Date.now()}@example.com`,
        password: 'password123'
      });
    userToken = userResponse.body.token;
    userId = userResponse.body.user.id;

    // Create admin user with unique email
    const adminUser = await prisma.user.create({
      data: {
        email: `admin-${Date.now()}@example.com`,
        password: 'hashedpassword',
        role: 'ADMIN'
      }
    });
    adminToken = jwt.sign(
      { userId: adminUser.id, email: adminUser.email, role: adminUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    adminId = adminUser.id;

    // Create test sweet
    const sweet = await prisma.sweet.create({
      data: {
        name: 'Ladoo',
        category: 'Traditional',
        price: 10.0,
        quantity: 20
      }
    });
    sweetId = sweet.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/sweets/:id/purchase', () => {
    it('should purchase a sweet and decrease quantity', async () => {
      const purchaseData = { quantity: 3 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(purchaseData);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('Purchase successful');
      expect(response.body.sweet.remainingQuantity).toBe(17);

      // Verify quantity was updated in database
      const updatedSweet = await prisma.sweet.findUnique({
        where: { id: sweetId }
      });
      expect(updatedSweet?.quantity).toBe(17);
    });

    it('should not allow purchase when insufficient quantity', async () => {
      const purchaseData = { quantity: 25 }; // More than available (20)

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(purchaseData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Insufficient quantity');
    });

    it('should not allow purchase when quantity is zero', async () => {
      // Set sweet quantity to 0
      await prisma.sweet.update({
        where: { id: sweetId },
        data: { quantity: 0 }
      });

      const purchaseData = { quantity: 1 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(purchaseData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Insufficient quantity');
    });

    it('should validate purchase quantity', async () => {
      const purchaseData = { quantity: 0 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(purchaseData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Quantity must be a positive number');
    });

    it('should require authentication', async () => {
      const purchaseData = { quantity: 3 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .send(purchaseData);

      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent sweet', async () => {
      const purchaseData = { quantity: 3 };

      const response = await request(app)
        .post('/api/sweets/999/purchase')
        .set('Authorization', `Bearer ${userToken}`)
        .send(purchaseData);

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('Sweet not found');
    });
  });

  describe('POST /api/sweets/:id/restock', () => {
    it('should restock a sweet and increase quantity (admin only)', async () => {
      const restockData = { quantity: 10 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(restockData);

      expect(response.status).toBe(200);
      expect(response.body.message).toContain('Restock successful');
      expect(response.body.sweet.newQuantity).toBe(30);

      // Verify quantity was updated in database
      const updatedSweet = await prisma.sweet.findUnique({
        where: { id: sweetId }
      });
      expect(updatedSweet?.quantity).toBe(30);
    });

    it('should reject restock for regular users', async () => {
      const restockData = { quantity: 10 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(restockData);

      expect(response.status).toBe(403);
      expect(response.body.error).toContain('Admin access required');
    });

    it('should validate restock quantity', async () => {
      const restockData = { quantity: 0 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(restockData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Quantity must be a positive number');
    });

    it('should require authentication', async () => {
      const restockData = { quantity: 10 };

      const response = await request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .send(restockData);

      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent sweet', async () => {
      const restockData = { quantity: 10 };

      const response = await request(app)
        .post('/api/sweets/999/restock')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(restockData);

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('Sweet not found');
    });
  });
});
