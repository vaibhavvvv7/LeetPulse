import { Router } from 'express';
import { dataStore } from '../services/dataStore.js';
import { generateFlashRevisionRecap } from '../services/geminiService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { calculateNextReview, LEITNER_INTERVALS } from '../utils/spacedRepetition.js';
import {
  createRevisionSchema,
  reviewRevisionSchema,
  slugifyTitle,
} from '../utils/validators.js';

export function createRevisionsRouter(aiLimiter) {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const username = typeof req.query.username === 'string' ? req.query.username : undefined;
      const dueOnly = req.query.dueOnly === 'true';

      const items = await dataStore.listRevisions({ username, dueOnly });
      const now = new Date();
      const dueCount = items.filter(
        (item) => item.status === 'active' && new Date(item.nextReviewAt) <= now
      ).length;
      const masteredCount = items.filter((item) => item.status === 'mastered').length;

      res.json({
        success: true,
        data: items,
        meta: {
          total: items.length,
          dueCount,
          masteredCount,
          intervalsDays: LEITNER_INTERVALS,
        },
      });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const payload = createRevisionSchema.parse(req.body);
      const slug = payload.slug || slugifyTitle(payload.title);
      const url = payload.url || `https://leetcode.com/problems/${slug}/`;

      const saved = await dataStore.createRevision({
        ...payload,
        slug,
        url,
      });

      res.status(201).json({
        success: true,
        data: saved,
      });
    })
  );

  router.post(
    '/:id/review',
    asyncHandler(async (req, res) => {
      const { rating } = reviewRevisionSchema.parse(req.body);
      const existing = await dataStore.getRevisionById(req.params.id);
      if (!existing) {
        throw new AppError(404, 'REVISION_NOT_FOUND', 'Revision item not found.');
      }

      const schedule = calculateNextReview(existing, rating);
      const updated = await dataStore.updateRevision(req.params.id, schedule);

      res.json({
        success: true,
        data: updated,
      });
    })
  );

  router.post(
    '/:id/flash',
    aiLimiter,
    asyncHandler(async (req, res) => {
      const existing = await dataStore.getRevisionById(req.params.id);
      if (!existing) {
        throw new AppError(404, 'REVISION_NOT_FOUND', 'Revision item not found.');
      }

      const forceRegenerate = req.body?.refresh === true;
      if (existing.flashRecap && existing.flashRecap.bullets?.length === 3 && !forceRegenerate) {
        return res.json({
          success: true,
          data: existing,
          meta: { cacheHit: true },
        });
      }

      const flashRecap = await generateFlashRevisionRecap(existing);
      const updated = await dataStore.updateRevision(req.params.id, { flashRecap });

      res.json({
        success: true,
        data: updated,
        meta: {
          cacheHit: false,
          aiSource: flashRecap.aiSource,
          modelUsed: flashRecap.modelUsed,
        },
      });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const deleted = await dataStore.deleteRevision(req.params.id);
      if (!deleted) {
        throw new AppError(404, 'REVISION_NOT_FOUND', 'Revision item not found.');
      }

      res.json({
        success: true,
        data: { deleted: true, id: req.params.id },
      });
    })
  );

  return router;
}
