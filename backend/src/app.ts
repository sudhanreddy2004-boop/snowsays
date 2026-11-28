/**
 * app.ts — Express application setup.
 *
 * We separate app creation from server startup so we can import the app
 * in tests without actually starting a server.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env';

// Routes
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/event.routes';
import bookingRoutes from './routes/booking.routes';
import userRoutes from './routes/user.routes';

// Error handler (must be last)
import { errorMiddleware } from './middleware/error.middleware';

const app = express();

// ── Security middleware ───────────────────────────────────────────────────────
// Helmet sets various HTTP headers to protect against common web vulnerabilities.
app.use(helmet());

// CORS: Only allow requests from the configured frontend origin.
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
}));

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check (for Render deployment) ─────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/events',  eventRoutes);
app.use('/api',         bookingRoutes);  // /api/holds/* and /api/bookings/*
app.use('/api/users',   userRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// ── Global error handler (MUST be last) ──────────────────────────────────────
app.use(errorMiddleware);

export default app;
