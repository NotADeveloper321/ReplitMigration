// Example consolidated API endpoint for Vercel
// This combines multiple related endpoints to stay under function limits

import { NextRequest, NextResponse } from 'next/server';

// Database setup (adjust based on your database)
import { db } from '../../server/db.js';
import { products } from '../../shared/schema.js';

export default async function handler(req, res) {
  const { method, url } = req;
  const urlParts = url.split('/');
  const endpoint = urlParts[urlParts.length - 1];

  try {
    switch (method) {
      case 'GET':
        if (endpoint === 'products') {
          // Handle GET /api/products
          const allProducts = await db.select().from(products);
          return res.status(200).json(allProducts);
        }
        if (endpoint.match(/^\d+$/)) {
          // Handle GET /api/products/:id
          const productId = parseInt(endpoint);
          const product = await db.select().from(products).where(eq(products.id, productId));
          return res.status(200).json(product[0]);
        }
        break;

      case 'POST':
        if (endpoint === 'products') {
          // Handle POST /api/products
          const newProduct = await db.insert(products).values(req.body).returning();
          return res.status(201).json(newProduct[0]);
        }
        break;

      case 'PUT':
        // Handle PUT /api/products/:id
        const productId = parseInt(urlParts[urlParts.length - 1]);
        const updatedProduct = await db.update(products)
          .set(req.body)
          .where(eq(products.id, productId))
          .returning();
        return res.status(200).json(updatedProduct[0]);

      case 'DELETE':
        // Handle DELETE /api/products/:id
        const deleteId = parseInt(urlParts[urlParts.length - 1]);
        await db.delete(products).where(eq(products.id, deleteId));
        return res.status(204).json({});

      default:
        return res.status(405).json({ message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}