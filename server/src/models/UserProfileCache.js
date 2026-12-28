import mongoose from 'mongoose';

const topicBreakdownSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true },
    slug: { type: String, required: true },
    tier: { type: String, enum: ['fundamental', 'intermediate', 'advanced'], default: 'intermediate' },
    solved: { type: Number, default: 0 },
    benchmark: { type: Number, default: 15 },
    masteryScore: { type: Number, default: 0 },
    status: { type: String, enum: ['weak', 'developing', 'strong'], default: 'developing' },
  },
  { _id: false }
);

const recentSubmissionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    titleSlug: { type: String, required: true },
    url: { type: String, required: true },
    timestamp: { type: String, required: true },
    statusDisplay: { type: String, required: true },
    lang: { type: String, default: 'unknown' },
  },
  { _id: false }
);

const userProfileCacheSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    source: { type: String, enum: ['live', 'mock'], default: 'live' },
    fallbackReason: { type: String, default: null },
    profile: {
      realName: { type: String, default: '' },
      avatar: { type: String, default: '' },
      ranking: { type: Number, default: null },
      reputation: { type: Number, default: 0 },
      countryName: { type: String, default: '' },
      aboutMe: { type: String, default: '' },
      streak: { type: Number, default: 0 },
      totalActiveDays: { type: Number, default: 0 },
      acceptanceRate: { type: Number, default: 0 },
    },
    difficultyStats: {
      easy: { solved: { type: Number, default: 0 }, total: { type: Number, default: 850 } },
      medium: { solved: { type: Number, default: 0 }, total: { type: Number, default: 1800 } },
      hard: { solved: { type: Number, default: 0 }, total: { type: Number, default: 800 } },
      totalSolved: { type: Number, default: 0 },
      totalAvailable: { type: Number, default: 3450 },
    },
    contestRating: {
      rating: { type: Number, default: null },
      globalRanking: { type: Number, default: null },
      attendedContestsCount: { type: Number, default: 0 },
      topPercentage: { type: Number, default: null },
    },
    topicBreakdown: { type: [topicBreakdownSchema], default: [] },
    weakTopics: { type: [topicBreakdownSchema], default: [] },
    recentSubmissions: { type: [recentSubmissionSchema], default: [] },
    publicApiNote: {
      type: String,
      default:
        'LeetCode public GraphQL exposes up to ~20 recent submission metadata entries without source code. Paste your solution in the Code Optimizer for AI analysis.',
    },
    fetchedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

export const UserProfileCache = mongoose.model('UserProfileCache', userProfileCacheSchema);
