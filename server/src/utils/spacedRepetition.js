// SM-2 / Leitner hybrid interval schedule (days)
export const LEITNER_INTERVALS = [1, 3, 7, 14, 30];

/**
 * Computes next review metadata using Leitner boxes [1d, 3d, 7d, 14d, 30d]
 * paired with SM-2 ease factor adjustments.
 *
 * @param {object} current - Current item scheduling state
 * @param {'again'|'hard'|'good'|'easy'} rating
 * @returns {object} Updated scheduling fields
 */
export function calculateNextReview(current, rating) {
  const now = new Date();
  let box = Math.min(Math.max(Number(current.box || 1), 1), 5);
  let easeFactor = Number(current.easeFactor || 2.5);
  let repetitions = Number(current.repetitions || 0);
  let status = current.status || 'active';

  switch (rating) {
    case 'again':
      box = 1;
      repetitions = 0;
      easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
      status = 'active';
      break;
    case 'hard':
      box = Math.max(1, box - 1);
      repetitions += 1;
      easeFactor = Math.max(1.3, Number((easeFactor - 0.14).toFixed(2)));
      status = 'active';
      break;
    case 'good':
      box = Math.min(5, box + 1);
      repetitions += 1;
      easeFactor = Number(Math.max(1.3, easeFactor).toFixed(2));
      status = box === 5 && repetitions >= 4 ? 'mastered' : 'active';
      break;
    case 'easy':
      box = Math.min(5, box + 2);
      repetitions += 1;
      easeFactor = Number(Math.min(3.2, easeFactor + 0.15).toFixed(2));
      status = box === 5 ? 'mastered' : 'active';
      break;
    default:
      throw new Error(`Unsupported review rating: ${rating}`);
  }

  const baseDays = LEITNER_INTERVALS[box - 1];
  const intervalDays =
    rating === 'easy' && box === 5
      ? Math.max(30, Math.round(baseDays * (easeFactor / 2.5)))
      : baseDays;

  const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    box,
    intervalDays,
    easeFactor,
    repetitions,
    status,
    nextReviewAt,
    lastReviewedAt: now,
  };
}
