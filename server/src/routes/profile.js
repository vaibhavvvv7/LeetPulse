import { Router } from 'express';
import { getUserDiagnostics } from '../services/leetcodeService.js';
import { asyncHandler } from '../utils/errors.js';
import { usernameParamSchema } from '../utils/validators.js';

const router = Router();

router.get(
  '/:username',
  asyncHandler(async (req, res) => {
    const username = usernameParamSchema.parse(req.params.username);
    const forceRefresh = req.query.refresh === 'true';
    const forceMock = req.query.mock === 'true';

    const profile = await getUserDiagnostics(username, { forceRefresh, forceMock });

    res.json({
      success: true,
      data: profile,
    });
  })
);

export default router;
