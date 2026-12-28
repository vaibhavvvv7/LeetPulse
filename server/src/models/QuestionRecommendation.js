import mongoose from 'mongoose';

const questionRecommendationSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, lowercase: true, trim: true, index: true },
    batchId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true, index: true },
    targetPattern: { type: String, required: true, trim: true },
    topics: { type: [String], default: [] },
    whyItMatters: { type: String, required: true },
    estimatedMinutes: { type: Number, default: 30 },
    practiced: { type: Boolean, default: false, index: true },
    practicedAt: { type: Date, default: null },
    aiSource: { type: String, enum: ['gemini', 'mock'], default: 'gemini' },
    modelUsed: { type: String, default: null },
  },
  { timestamps: true }
);

questionRecommendationSchema.index({ username: 1, slug: 1 });

export const QuestionRecommendation = mongoose.model(
  'QuestionRecommendation',
  questionRecommendationSchema
);
