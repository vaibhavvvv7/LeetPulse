import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import { createOptimizerRouter } from './routes/optimizer.js';
import profileRouter from './routes/profile.js';
import { createRecommendationsRouter } from './routes/recommendations.js';
import { createRevisionsRouter } from './routes/revisions.js';
import { errorHandler, notFoundHandler } from './utils/errors.js';

export const app = express();

// Trust reverse proxy headers (Vercel, Render, Nginx) for accurate rate limiting
app.set('trust proxy', 1);

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS configuration (allows configured origins + Vercel preview/production origins)
const allowedOrigins = env.clientOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
}

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        env.nodeEnv !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '128kb' }));

// Ensure database connection is initialized (safe for both local server & serverless cold starts)
app.use(async (_req, _res, next) => {
  await connectDatabase();
  next();
});

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a few minutes and try again.',
    },
  },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AI_RATE_LIMITED',
      message: 'AI endpoint rate limit reached (20 requests/min). Please retry shortly.',
    },
  },
});

app.use('/api', apiLimiter);

// Routes
app.use('/api/health', healthRouter);
app.use('/api/profile', profileRouter);
app.use('/api/recommendations', createRecommendationsRouter(aiLimiter));
app.use('/api/optimizer', createOptimizerRouter(aiLimiter));
app.use('/api/revisions', createRevisionsRouter(aiLimiter));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
