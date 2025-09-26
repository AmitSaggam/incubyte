import request from 'supertest';
import app from '../src/app';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

describe('Sweets endpoints', () => {
  let userToken: string;
  let adminToken: string;
  let userId: number;
  let adminId: number;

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
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/sweets', () => {
    it('should create a new sweet (admin only)', async () => {
      const sweetData = {
        name: 'Gulab Jamun',
        category: 'Milk',
        price: 12.5,
        quantity: 15
      };

      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sweetData);

      expect(response.status).toBe(201);
      expect(response.body.name).toBe(sweetData.name);
      expect(response.body.category).toBe(sweetData.category);
      expect(parseFloat(response.body.price)).toBe(sweetData.price);
      expect(response.body.quantity).toBe(sweetData.quantity);
    });

    it('should reject sweet creation for regular users', async () => {
      const sweetData = {
        name: 'Gulab Jamun',
        category: 'Milk',
        price: 12.5,
        quantity: 15
      };

      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .send(sweetData);

      expect(response.status).toBe(403);
      expect(response.body.error).toContain('Admin access required');
    });

    it('should require authentication', async () => {
      const sweetData = {
        name: 'Gulab Jamun',
        category: 'Milk',
        price: 12.5,
        quantity: 15
      };

      const response = await request(app)
        .post('/api/sweets')
        .send(sweetData);

      expect(response.status).toBe(401);
      expect(response.body.error).toContain('Access token required');
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('required');
    });
  });

  describe('GET /api/sweets', () => {
    beforeEach(async () => {
      // Create test sweets
      await prisma.sweet.createMany({
        data: [
          { name: 'Ladoo', category: 'Traditional', price: 10.0, quantity: 20 },
          { name: 'Barfi', category: 'Milk', price: 15.5, quantity: 10 },
          { name: 'Rasgulla', category: 'Milk', price: 8.0, quantity: 0 }
        ]
      });
    });

    it('should get all sweets', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(3);
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('category');
      expect(response.body[0]).toHaveProperty('price');
      expect(response.body[0]).toHaveProperty('quantity');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/sweets');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/sweets/search', () => {
    beforeEach(async () => {
      await prisma.sweet.createMany({
        data: [
          { name: 'Ladoo', category: 'Traditional', price: 10.0, quantity: 20 },
          { name: 'Barfi', category: 'Milk', price: 15.0, quantity: 10 },
          { name: 'Rasgulla', category: 'Milk', price: 8.0, quantity: 5 }
        ]
      });
    });

    it('should search sweets by name', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ name: 'Ladoo' })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Ladoo');
    });

    it('should search sweets by category', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ category: 'Milk' })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.every((sweet: any) => sweet.category === 'Milk')).toBe(true);
    });

    it('should search sweets by price range', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ minPrice: 10, maxPrice: 15 })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.every((sweet: any) => 
        parseFloat(sweet.price) >= 10 && parseFloat(sweet.price) <= 15
      )).toBe(true);
    });

    it('should combine multiple search criteria', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ category: 'Milk', minPrice: 10 })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Barfi');
    });
  });

  describe('PUT /api/sweets/:id', () => {
    let sweetId: number;

    beforeEach(async () => {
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

    it('should update sweet (admin only)', async () => {
      const updateData = {
        name: 'Premium Ladoo',
        price: 12.0,
        quantity: 25
      };

      const response = await request(app)
        .put(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe(updateData.name);
      expect(parseFloat(response.body.price)).toBe(updateData.price);
      expect(response.body.quantity).toBe(updateData.quantity);
    });

    it('should reject update for regular users', async () => {
      const updateData = {
        name: 'Premium Ladoo',
        price: 12.0
      };

      const response = await request(app)
        .put(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .put('/api/sweets/999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/sweets/:id', () => {
    let sweetId: number;

    beforeEach(async () => {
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

    it('should delete sweet (admin only)', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(204);

      // Verify sweet is deleted
      const deletedSweet = await prisma.sweet.findUnique({
        where: { id: sweetId }
      });
      expect(deletedSweet).toBeNull();
    });

    it('should reject deletion for regular users', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${sweetId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .delete('/api/sweets/999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });
});
