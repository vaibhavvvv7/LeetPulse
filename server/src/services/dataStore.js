import crypto from 'node:crypto';
import { isMongoConnected } from '../config/db.js';
import {
  buildSeedRecommendations,
  buildSeedRevisions,
} from '../data/mockData.js';
import { QuestionRecommendation } from '../models/QuestionRecommendation.js';
import { RevisionItem } from '../models/RevisionItem.js';
import { UserProfileCache } from '../models/UserProfileCache.js';

// In-memory fallback stores used automatically when MONGODB_URI is unavailable
const memProfiles = new Map();
const memRecommendations = new Map(); // id -> doc
const memRevisions = new Map(); // id -> doc
let memSeeded = false;

function ensureMemorySeeded() {
  if (memSeeded) return;
  memSeeded = true;

  for (const rec of buildSeedRecommendations('vaibhavvvv7')) {
    const id = crypto.randomUUID();
    memRecommendations.set(id, {
      ...rec,
      _id: id,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  for (const rev of buildSeedRevisions('vaibhavvvv7')) {
    const id = crypto.randomUUID();
    memRevisions.set(id, {
      ...rev,
      _id: id,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

function serialize(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject({ virtuals: true }) : { ...doc };
  return {
    ...plain,
    id: String(plain._id || plain.id),
  };
}

export const dataStore = {
  async getCachedProfile(username) {
    const key = username.toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserProfileCache.findOne({ username: key }).lean();
      return doc ? serialize(doc) : null;
    }
    return memProfiles.get(key) || null;
  },

  async saveCachedProfile(profileData) {
    const key = profileData.username.toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserProfileCache.findOneAndUpdate(
        { username: key },
        { ...profileData, username: key },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ).lean();
      return serialize(doc);
    }
    const saved = {
      ...profileData,
      username: key,
      id: key,
      updatedAt: new Date(),
    };
    memProfiles.set(key, saved);
    return saved;
  },

  async listRecommendations(username, { difficulty, topic, status } = {}) {
    const key = username.toLowerCase();
    if (isMongoConnected()) {
      const query = { username: key };
      if (difficulty && difficulty !== 'All') query.difficulty = difficulty;
      if (status === 'practiced') query.practiced = true;
      if (status === 'pending') query.practiced = false;
      if (topic && topic !== 'All') {
        query.topics = { $regex: new RegExp(topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') };
      }

      const docs = await QuestionRecommendation.find(query)
        .sort({ practiced: 1, createdAt: -1 })
        .lean();
      return docs.map(serialize);
    }

    ensureMemorySeeded();
    let list = [...memRecommendations.values()].filter((r) => r.username === key);
    if (difficulty && difficulty !== 'All') {
      list = list.filter((r) => r.difficulty === difficulty);
    }
    if (status === 'practiced') list = list.filter((r) => r.practiced);
    if (status === 'pending') list = list.filter((r) => !r.practiced);
    if (topic && topic !== 'All') {
      const needle = topic.toLowerCase();
      list = list.filter((r) =>
        (r.topics || []).some((t) => t.toLowerCase().includes(needle))
      );
    }
    return list.sort((a, b) => Number(a.practiced) - Number(b.practiced) || b.createdAt - a.createdAt);
  },

  async replaceRecommendations(username, items) {
    const key = username.toLowerCase();
    const batchId = crypto.randomUUID();
    const docsToInsert = items.map((item) => ({
      ...item,
      username: key,
      batchId,
      practiced: Boolean(item.practiced),
      practicedAt: item.practiced ? item.practicedAt || new Date() : null,
    }));

    if (isMongoConnected()) {
      // Keep practiced items as historical record? Better: remove old unpracticed duplicates in same slug or prepend new batch
      const inserted = await QuestionRecommendation.insertMany(docsToInsert);
      return inserted.map(serialize);
    }

    ensureMemorySeeded();
    const existingSlugs = new Set(
      [...memRecommendations.values()]
        .filter((r) => r.username === key)
        .map((r) => r.slug)
    );
    const created = [];
    for (const item of docsToInsert) {
      if (existingSlugs.has(item.slug)) continue;
      const id = crypto.randomUUID();
      const doc = { ...item, _id: id, id, createdAt: new Date(), updatedAt: new Date() };
      memRecommendations.set(id, doc);
      created.push(doc);
    }
    return created.length ? created : docsToInsert.map((item) => {
      const id = crypto.randomUUID();
      const doc = { ...item, _id: id, id, createdAt: new Date(), updatedAt: new Date() };
      memRecommendations.set(id, doc);
      return doc;
    });
  },

  async updateRecommendationPractice(id, practiced) {
    const practicedAt = practiced ? new Date() : null;
    if (isMongoConnected()) {
      const doc = await QuestionRecommendation.findByIdAndUpdate(
        id,
        { practiced, practicedAt },
        { new: true }
      ).lean();
      return doc ? serialize(doc) : null;
    }

    ensureMemorySeeded();
    const existing = memRecommendations.get(id);
    if (!existing) return null;
    const updated = { ...existing, practiced, practicedAt, updatedAt: new Date() };
    memRecommendations.set(id, updated);
    return updated;
  },

  async deleteRecommendation(id) {
    if (isMongoConnected()) {
      const doc = await QuestionRecommendation.findByIdAndDelete(id).lean();
      return doc ? serialize(doc) : null;
    }

    ensureMemorySeeded();
    const existing = memRecommendations.get(id);
    if (!existing) return null;
    memRecommendations.delete(id);
    return existing;
  },

  async listRevisions({ username, dueOnly = false } = {}) {
    const now = new Date();
    if (isMongoConnected()) {
      const query = {};
      if (username) query.username = username.toLowerCase();
      if (dueOnly) {
        query.nextReviewAt = { $lte: now };
        query.status = 'active';
      }
      const docs = await RevisionItem.find(query).sort({ nextReviewAt: 1 }).lean();
      return docs.map(serialize);
    }

    ensureMemorySeeded();
    let list = [...memRevisions.values()];
    if (username) {
      const key = username.toLowerCase();
      // Keep items belonging to user (or show seeded defaults when user has none yet)
      const filtered = list.filter((r) => r.username === key);
      list = filtered.length || key === 'vaibhavvvv7' ? filtered : list;
    }
    if (dueOnly) {
      list = list.filter((r) => r.status === 'active' && new Date(r.nextReviewAt) <= now);
    }
    return list.sort((a, b) => new Date(a.nextReviewAt) - new Date(b.nextReviewAt));
  },

  async getRevisionById(id) {
    if (isMongoConnected()) {
      const doc = await RevisionItem.findById(id).lean();
      return doc ? serialize(doc) : null;
    }

    ensureMemorySeeded();
    return memRevisions.get(id) || null;
  },

  async createRevision(payload) {
    const slug = payload.slug;
    if (isMongoConnected()) {
      // Upsert by username+slug so saving the same problem updates code cleanly
      const existing = await RevisionItem.findOne({
        username: payload.username.toLowerCase(),
        slug,
      });
      if (existing) {
        Object.assign(existing, {
          ...payload,
          username: payload.username.toLowerCase(),
          nextReviewAt: existing.nextReviewAt || new Date(),
        });
        await existing.save();
        return serialize(existing);
      }
      const created = await RevisionItem.create({
        ...payload,
        username: payload.username.toLowerCase(),
        nextReviewAt: new Date(),
      });
      return serialize(created);
    }

    ensureMemorySeeded();
    for (const [existingId, item] of memRevisions.entries()) {
      if (item.username === payload.username.toLowerCase() && item.slug === slug) {
        const updated = { ...item, ...payload, updatedAt: new Date() };
        memRevisions.set(existingId, updated);
        return updated;
      }
    }

    const id = crypto.randomUUID();
    const doc = {
      ...payload,
      username: payload.username.toLowerCase(),
      _id: id,
      id,
      box: 1,
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      status: 'active',
      nextReviewAt: new Date(),
      lastReviewedAt: null,
      flashRecap: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memRevisions.set(id, doc);
    return doc;
  },

  async updateRevision(id, updates) {
    if (isMongoConnected()) {
      const doc = await RevisionItem.findByIdAndUpdate(id, updates, { new: true }).lean();
      return doc ? serialize(doc) : null;
    }

    ensureMemorySeeded();
    const existing = memRevisions.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    memRevisions.set(id, updated);
    return updated;
  },

  async deleteRevision(id) {
    if (isMongoConnected()) {
      const doc = await RevisionItem.findByIdAndDelete(id).lean();
      return doc ? serialize(doc) : null;
    }

    ensureMemorySeeded();
    const existing = memRevisions.get(id);
    if (!existing) return null;
    memRevisions.delete(id);
    return existing;
  },
};
