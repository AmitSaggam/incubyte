import { PrismaClient } from '@prisma/client';
import { Response } from 'express';
import { AuthRequest } from './auth';

const prisma = new PrismaClient();

export const purchaseSweet = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    // Validation
    if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number' });
    }

    // Find the sweet
    const sweet = await prisma.sweet.findUnique({
      where: { id: parseInt(id) }
    });

    if (!sweet) {
      return res.status(404).json({ error: 'Sweet not found' });
    }

    // Check if sufficient quantity available
    if (sweet.quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient quantity available' });
    }

    // Update quantity
    const updatedSweet = await prisma.sweet.update({
      where: { id: parseInt(id) },
      data: {
        quantity: sweet.quantity - quantity
      }
    });

    res.json({
      message: 'Purchase successful',
      sweet: {
        id: updatedSweet.id,
        name: updatedSweet.name,
        price: updatedSweet.price,
        remainingQuantity: updatedSweet.quantity
      }
    });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const restockSweet = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    // Validation
    if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number' });
    }

    // Find the sweet
    const sweet = await prisma.sweet.findUnique({
      where: { id: parseInt(id) }
    });

    if (!sweet) {
      return res.status(404).json({ error: 'Sweet not found' });
    }

    // Update quantity
    const updatedSweet = await prisma.sweet.update({
      where: { id: parseInt(id) },
      data: {
        quantity: sweet.quantity + quantity
      }
    });

    res.json({
      message: 'Restock successful',
      sweet: {
        id: updatedSweet.id,
        name: updatedSweet.name,
        price: updatedSweet.price,
        newQuantity: updatedSweet.quantity
      }
    });
  } catch (error) {
    console.error('Restock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
