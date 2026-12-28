import mongoose from 'mongoose';

const flashRecapSchema = new mongoose.Schema(
  {
    bullets: { type: [String], default: [] },
    trickEdgeCase: { type: String, default: '' },
    recallQuestion: { type: String, default: '' },
    recallHint: { type: String, default: '' },
    generatedAt: { type: Date, default: null },
    modelUsed: { type: String, default: null },
    aiSource: { type: String, enum: ['gemini', 'mock'], default: 'mock' },
  },
  { _id: false }
);

const revisionItemSchema = new mongoose.Schema(
  {
    username: { type: String, default: 'vaibhavvvv7', lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    url: { type: String, default: '' },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    language: { type: String, enum: ['cpp', 'python', 'javascript', 'typescript'], default: 'cpp' },
    targetPattern: { type: String, default: 'Core Pattern' },
    topics: { type: [String], default: [] },
    userCode: { type: String, default: '' },
    optimizedCode: { type: String, default: '' },
    timeComplexity: { type: String, default: '' },
    spaceComplexity: { type: String, default: '' },
    notes: { type: String, default: '' },
    box: { type: Number, min: 1, max: 5, default: 1 },
    intervalDays: { type: Number, default: 1 },
    easeFactor: { type: Number, default: 2.5 },
    repetitions: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'mastered'], default: 'active', index: true },
    nextReviewAt: { type: Date, default: Date.now, index: true },
    lastReviewedAt: { type: Date, default: null },
    flashRecap: { type: flashRecapSchema, default: null },
  },
  { timestamps: true }
);

export const RevisionItem = mongoose.model('RevisionItem', revisionItemSchema);
