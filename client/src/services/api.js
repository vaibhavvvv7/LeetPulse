const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || (payload && payload.success === false)) {
    const message =
      payload?.error?.message || `Request failed with HTTP ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.code = payload?.error?.code;
    err.details = payload?.error?.details;
    throw err;
  }

  return payload;
}

export const api = {
  getHealth() {
    return request('/health');
  },

  getProfile(username, { refresh = false, mock = false } = {}) {
    const params = new URLSearchParams();
    if (refresh) params.set('refresh', 'true');
    if (mock) params.set('mock', 'true');
    const qs = params.toString();
    return request(`/profile/${encodeURIComponent(username)}${qs ? `?${qs}` : ''}`);
  },

  getRecommendations(username, { difficulty, topic, status } = {}) {
    const params = new URLSearchParams();
    if (difficulty && difficulty !== 'All') params.set('difficulty', difficulty);
    if (topic && topic !== 'All') params.set('topic', topic);
    if (status && status !== 'all') params.set('status', status);
    const qs = params.toString();
    return request(`/recommendations/${encodeURIComponent(username)}${qs ? `?${qs}` : ''}`);
  },

  generateRecommendations(body) {
    return request('/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  togglePracticed(id, practiced) {
    return request(`/recommendations/${encodeURIComponent(id)}/practice`, {
      method: 'PATCH',
      body: JSON.stringify({ practiced }),
    });
  },

  deleteRecommendation(id) {
    return request(`/recommendations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  analyzeCode(body) {
    return request('/optimizer/analyze', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  getRevisions(username, dueOnly = false) {
    const params = new URLSearchParams();
    if (username) params.set('username', username);
    if (dueOnly) params.set('dueOnly', 'true');
    const qs = params.toString();
    return request(`/revisions${qs ? `?${qs}` : ''}`);
  },

  createRevision(body) {
    return request('/revisions', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  reviewRevision(id, rating) {
    return request(`/revisions/${encodeURIComponent(id)}/review`, {
      method: 'POST',
      body: JSON.stringify({ rating }),
    });
  },

  generateFlashRecap(id, refresh = false) {
    return request(`/revisions/${encodeURIComponent(id)}/flash`, {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    });
  },

  deleteRevision(id) {
    return request(`/revisions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
