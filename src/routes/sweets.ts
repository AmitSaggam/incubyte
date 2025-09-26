import { PrismaClient } from '@prisma/client';
import { Request, Response } from 'express';
import { AuthRequest } from './auth';

const prisma = new PrismaClient();

export const createSweet = async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, price, quantity } = req.body;

    // Validation
    if (!name || !category || price === undefined || quantity === undefined) {
      return res.status(400).json({ error: 'Name, category, price, and quantity are required' });
    }

    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    if (typeof quantity !== 'number' || quantity < 0) {
      return res.status(400).json({ error: 'Quantity must be a non-negative number' });
    }

    const sweet = await prisma.sweet.create({
      data: {
        name,
        category,
        price,
        quantity
      }
    });

    res.status(201).json(sweet);
  } catch (error) {
    console.error('Create sweet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllSweets = async (req: AuthRequest, res: Response) => {
  try {
    const sweets = await prisma.sweet.findMany({
      orderBy: { name: 'asc' }
    });

    res.json(sweets);
  } catch (error) {
    console.error('Get sweets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchSweets = async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;

    let where: any = {};

    if (name) {
      where.name = {
        contains: name as string
      };
    }

    if (category) {
      where.category = {
        contains: category as string
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) {
        where.price.gte = parseFloat(minPrice as string);
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice as string);
      }
    }

    const sweets = await prisma.sweet.findMany({
      where,
      orderBy: { name: 'asc' }
    });

    res.json(sweets);
  } catch (error) {
    console.error('Search sweets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSweet = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove undefined values
    const cleanUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined)
    );

    if (cleanUpdateData.price !== undefined && (typeof cleanUpdateData.price !== 'number' || cleanUpdateData.price <= 0)) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    if (cleanUpdateData.quantity !== undefined && (typeof cleanUpdateData.quantity !== 'number' || cleanUpdateData.quantity < 0)) {
      return res.status(400).json({ error: 'Quantity must be a non-negative number' });
    }

    const sweet = await prisma.sweet.update({
      where: { id: parseInt(id) },
      data: cleanUpdateData
    });

    res.json(sweet);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Sweet not found' });
    }
    console.error('Update sweet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteSweet = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.sweet.delete({
      where: { id: parseInt(id) }
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Sweet not found' });
    }
    console.error('Delete sweet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
