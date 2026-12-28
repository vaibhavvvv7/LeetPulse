import { Router } from 'express';
import { dataStore } from '../services/dataStore.js';
import { generatePracticeRecommendations } from '../services/geminiService.js';
import { getUserDiagnostics } from '../services/leetcodeService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  generateRecommendationsSchema,
  togglePracticeSchema,
  usernameParamSchema,
} from '../utils/validators.js';

export function createRecommendationsRouter(aiLimiter) {
  const router = Router();

  router.get(
    '/:username',
    asyncHandler(async (req, res) => {
      const username = usernameParamSchema.parse(req.params.username);
      const { difficulty, topic, status } = req.query;

      const items = await dataStore.listRecommendations(username, {
        difficulty: typeof difficulty === 'string' ? difficulty : undefined,
        topic: typeof topic === 'string' ? topic : undefined,
        status: typeof status === 'string' ? status : undefined,
      });

      res.json({
        success: true,
        data: items,
      });
    })
  );

  router.post(
    '/generate',
    aiLimiter,
    asyncHandler(async (req, res) => {
      const input = generateRecommendationsSchema.parse(req.body);
      const profileData = await getUserDiagnostics(input.username);

      const generated = await generatePracticeRecommendations({
        profileData,
        count: input.count,
        focusTopic: input.focusTopic,
        difficulty: input.difficulty,
      });

      const saved = await dataStore.replaceRecommendations(
        input.username,
        generated.recommendations.map((rec) => ({
          ...rec,
          aiSource: generated.aiSource,
          modelUsed: generated.modelUsed,
        }))
      );

      res.status(201).json({
        success: true,
        data: saved,
        meta: {
          aiSource: generated.aiSource,
          modelUsed: generated.modelUsed,
          generatedCount: saved.length,
        },
      });
    })
  );

  router.patch(
    '/:id/practice',
    asyncHandler(async (req, res) => {
      const { practiced } = togglePracticeSchema.parse(req.body);
      const updated = await dataStore.updateRecommendationPractice(req.params.id, practiced);
      if (!updated) {
        throw new AppError(404, 'RECOMMENDATION_NOT_FOUND', 'Recommendation item not found.');
      }

      res.json({
        success: true,
        data: updated,
      });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const removed = await dataStore.deleteRecommendation(req.params.id);
      if (!removed) {
        throw new AppError(404, 'RECOMMENDATION_NOT_FOUND', 'Recommendation item not found.');
      }

      res.json({
        success: true,
        data: { deleted: true, id: req.params.id },
      });
    })
  );

  return router;
}
