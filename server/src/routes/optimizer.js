import { Router } from 'express';
import { analyzeAndOptimizeCode } from '../services/geminiService.js';
import { asyncHandler } from '../utils/errors.js';
import { optimizeCodeSchema } from '../utils/validators.js';

export function createOptimizerRouter(aiLimiter) {
  const router = Router();

  router.post(
    '/analyze',
    aiLimiter,
    asyncHandler(async (req, res) => {
      const payload = optimizeCodeSchema.parse(req.body);
      const result = await analyzeAndOptimizeCode(payload);

      res.json({
        success: true,
        data: result,
      });
    })
  );

  return router;
}
