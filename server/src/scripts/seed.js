import mongoose from 'mongoose';
import { env } from '../config/env.js';
import {
  buildMockProfile,
  buildSeedRecommendations,
  buildSeedRevisions,
} from '../data/mockData.js';
import { QuestionRecommendation } from '../models/QuestionRecommendation.js';
import { RevisionItem } from '../models/RevisionItem.js';
import { UserProfileCache } from '../models/UserProfileCache.js';

async function seed() {
  if (!env.mongodbUri) {
    console.error('[seed] Please set MONGODB_URI in .env before running the seed script.');
    process.exit(1);
  }

  await mongoose.connect(env.mongodbUri);
  console.log(`[seed] Connected to ${mongoose.connection.name}`);

  const username = 'vaibhavvvv7';
  const mockProfile = buildMockProfile(username, 'Seeded initial demo data.');
  await UserProfileCache.findOneAndUpdate(
    { username },
    {
      ...mockProfile,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    { upsert: true, new: true }
  );

  const existingRecs = await QuestionRecommendation.countDocuments({ username });
  if (existingRecs === 0) {
    await QuestionRecommendation.insertMany(buildSeedRecommendations(username));
    console.log('[seed] Inserted sample practice recommendations.');
  } else {
    console.log(`[seed] Skipped recommendations (${existingRecs} already exist).`);
  }

  const existingRevs = await RevisionItem.countDocuments({ username });
  if (existingRevs === 0) {
    await RevisionItem.insertMany(buildSeedRevisions(username));
    console.log('[seed] Inserted sample revision queue items.');
  } else {
    console.log(`[seed] Skipped revisions (${existingRevs} already exist).`);
  }

  await mongoose.disconnect();
  console.log('[seed] Done.');
}

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
