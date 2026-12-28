import { Router } from 'express';
import { getDbStatus } from '../config/db.js';
import { getAiStatus } from '../services/geminiService.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    success: true,
    data: {
      service: 'leetpulse-api',
      status: 'ok',
      timestamp: new Date().toISOString(),
      db: getDbStatus(),
      ai: getAiStatus(),
    },
  });
});

export default router;
