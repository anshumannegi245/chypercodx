require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const SnippetFlow = require('./models/SnippetFlow');

const seedData = async () => {
  try {
    await connectDB();

    let demoUser = await User.findOne({ email: 'architect@chypercodx.dev' });
    if (!demoUser) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('ChyperDemo123!', salt);
      demoUser = await User.create({
        username: 'chyper_architect',
        email: 'architect@chypercodx.dev',
        passwordHash,
      });
    }

    const templates = [
      {
        title: 'MERN JWT Auth Flow',
        description:
          'Stateless JWT authentication pipeline with Express middleware, bcrypt password hashing, and MongoDB user persistence.',
        author: demoUser._id,
        language: 'javascript',
        tags: ['MERN', 'Auth', 'API', 'Database'],
        isPublic: true,
        forkCount: 42,
        code: `import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

// 1. Authenticate user & issue signed JWT
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { sub: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({ token, user: { id: user._id, email: user.email } });
};

// 2. Express Middleware to protect private routes
export const verifyJWT = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Expired or invalid token' });
  }
};`,
        flowchart: {
          nodes: [
            {
              id: 'auth-1',
              type: 'archNode',
              position: { x: 60, y: 120 },
              data: { label: 'React Login Form', category: 'frontend' },
            },
            {
              id: 'auth-2',
              type: 'archNode',
              position: { x: 310, y: 40 },
              data: { label: 'POST /api/auth/login', category: 'api' },
            },
            {
              id: 'auth-3',
              type: 'archNode',
              position: { x: 310, y: 200 },
              data: { label: 'verifyJWT Middleware', category: 'auth' },
            },
            {
              id: 'auth-4',
              type: 'archNode',
              position: { x: 580, y: 120 },
              data: { label: 'MongoDB Users Collection', category: 'database' },
            },
            {
              id: 'auth-5',
              type: 'archNode',
              position: { x: 580, y: 260 },
              data: { label: 'Protected Dashboard API', category: 'api' },
            },
          ],
          edges: [
            {
              id: 'e-auth-1-2',
              source: 'auth-1',
              target: 'auth-2',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-auth-2-4',
              source: 'auth-2',
              target: 'auth-4',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-auth-1-3',
              source: 'auth-1',
              target: 'auth-3',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-auth-3-5',
              source: 'auth-3',
              target: 'auth-5',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
          ],
        },
      },
      {
        title: 'Microservices API Gateway',
        description:
          'Edge API Gateway routing requests with rate limiting, JWT validation, and downstream service fan-out.',
        author: demoUser._id,
        language: 'typescript',
        tags: ['Microservices', 'API', 'Auth'],
        isPublic: true,
        forkCount: 31,
        code: `import express, { Request, Response, NextFunction } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import rateLimit from 'express-rate-limit';

const app = express();

// Global sliding-window rate limiter
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
});

app.use(limiter);

// Route to User Service
app.use(
  '/v1/users',
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL || 'http://users:4001',
    changeOrigin: true,
  })
);

// Route to Billing Service
app.use(
  '/v1/billing',
  createProxyMiddleware({
    target: process.env.BILLING_SERVICE_URL || 'http://billing:4002',
    changeOrigin: true,
  })
);

app.listen(8080, () => console.log('API Gateway listening on :8080'));`,
        flowchart: {
          nodes: [
            {
              id: 'gw-1',
              type: 'archNode',
              position: { x: 40, y: 150 },
              data: { label: 'Web & Mobile Clients', category: 'frontend' },
            },
            {
              id: 'gw-2',
              type: 'archNode',
              position: { x: 270, y: 150 },
              data: { label: 'Rate Limiter + Auth', category: 'auth' },
            },
            {
              id: 'gw-3',
              type: 'archNode',
              position: { x: 510, y: 50 },
              data: { label: 'User Service (:4001)', category: 'api' },
            },
            {
              id: 'gw-4',
              type: 'archNode',
              position: { x: 510, y: 160 },
              data: { label: 'Billing Service (:4002)', category: 'api' },
            },
            {
              id: 'gw-5',
              type: 'archNode',
              position: { x: 510, y: 270 },
              data: { label: 'Analytics Worker', category: 'note' },
            },
            {
              id: 'gw-6',
              type: 'archNode',
              position: { x: 750, y: 105 },
              data: { label: 'PostgreSQL Cluster', category: 'database' },
            },
          ],
          edges: [
            {
              id: 'e-gw-1-2',
              source: 'gw-1',
              target: 'gw-2',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-gw-2-3',
              source: 'gw-2',
              target: 'gw-3',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-gw-2-4',
              source: 'gw-2',
              target: 'gw-4',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-gw-2-5',
              source: 'gw-2',
              target: 'gw-5',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-gw-3-6',
              source: 'gw-3',
              target: 'gw-6',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-gw-4-6',
              source: 'gw-4',
              target: 'gw-6',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
          ],
        },
      },
      {
        title: 'E-Commerce Checkout Architecture',
        description:
          'Idempotent checkout flow with inventory reservation, Stripe payment intent, and asynchronous order confirmation.',
        author: demoUser._id,
        language: 'javascript',
        tags: ['API', 'Database', 'MERN', 'Microservices'],
        isPublic: true,
        forkCount: 27,
        code: `// Idempotent Checkout Handler
export async function createCheckoutSession(req, res) {
  const { cartId, idempotencyKey } = req.body;

  // 1. Check idempotency cache to prevent double charges
  const cached = await redis.get(\`checkout:\${idempotencyKey}\`);
  if (cached) return res.status(200).json(JSON.parse(cached));

  // 2. Reserve inventory atomically in MongoDB
  const reservation = await Inventory.reserveCartItems(cartId);
  if (!reservation.ok) {
    return res.status(409).json({ error: 'Insufficient stock' });
  }

  // 3. Create PaymentIntent via Stripe
  const intent = await stripe.paymentIntents.create({
    amount: reservation.totalCents,
    currency: 'usd',
    metadata: { cartId },
  });

  const payload = { clientSecret: intent.client_secret, orderId: reservation.orderId };
  await redis.set(\`checkout:\${idempotencyKey}\`, JSON.stringify(payload), 'EX', 3600);

  return res.status(201).json(payload);
}`,
        flowchart: {
          nodes: [
            {
              id: 'ec-1',
              type: 'archNode',
              position: { x: 50, y: 140 },
              data: { label: 'Checkout UI', category: 'frontend' },
            },
            {
              id: 'ec-2',
              type: 'archNode',
              position: { x: 280, y: 140 },
              data: { label: 'Checkout API', category: 'api' },
            },
            {
              id: 'ec-3',
              type: 'archNode',
              position: { x: 280, y: 20 },
              data: { label: 'Redis Idempotency', category: 'database' },
            },
            {
              id: 'ec-4',
              type: 'archNode',
              position: { x: 530, y: 80 },
              data: { label: 'Inventory DB', category: 'database' },
            },
            {
              id: 'ec-5',
              type: 'archNode',
              position: { x: 530, y: 220 },
              data: { label: 'Stripe Payment Gateway', category: 'auth' },
            },
          ],
          edges: [
            {
              id: 'e-ec-1-2',
              source: 'ec-1',
              target: 'ec-2',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-ec-2-3',
              source: 'ec-2',
              target: 'ec-3',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-ec-2-4',
              source: 'ec-2',
              target: 'ec-4',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
            {
              id: 'e-ec-2-5',
              source: 'ec-2',
              target: 'ec-5',
              animated: true,
              style: { stroke: '#10B981', strokeWidth: 2 },
            },
          ],
        },
      },
    ];

    for (const tpl of templates) {
      await SnippetFlow.findOneAndUpdate(
        { title: tpl.title, author: demoUser._id },
        tpl,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    console.log('Seeded 3 public demo templates successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
