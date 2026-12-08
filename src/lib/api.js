const API_URL = "/api";
const TOKEN_KEY = "bookgram_token";

export const getAuthToken = () => (
  typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY)
);

export const setAuthToken = (token) => {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
};

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({
    status: false,
    message: "The server returned an invalid response",
    errors: [],
  }));

  if (!response.ok) {
    const error = new Error(payload.message || "Request failed");
    error.status = response.status;
    error.errors = payload.errors || [];
    if (response.status === 401 && typeof window !== "undefined") {
      setAuthToken(null);
      window.dispatchEvent(new Event("bookgram:unauthorized"));
    }
    throw error;
  }

  return payload;
}

export const authApi = {
  register: (values) => apiRequest("/users/register", { method: "POST", body: JSON.stringify(values) }),
  login: (values) => apiRequest("/users/login", { method: "POST", body: JSON.stringify(values) }),
  me: () => apiRequest("/users/me"),
};

const queryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) query.set(key, value);
  });
  const value = query.toString();
  return value ? `?${value}` : "";
};

export const booksApi = {
  list: (params) => apiRequest(`/books${queryString(params)}`),
  summary: () => apiRequest("/books/summary"),
  get: (id) => apiRequest(`/books/${id}`),
  add: (result, status) => apiRequest("/books", { method: "POST", body: JSON.stringify({ result, status }) }),
  addManual: (values) => apiRequest("/books", { method: "POST", body: JSON.stringify(values) }),
  update: (id, values) => apiRequest(`/books/${id}`, { method: "PATCH", body: JSON.stringify(values) }),
  remove: (id) => apiRequest(`/books/${id}`, { method: "DELETE" }),
  addQuote: (id, text, page) => apiRequest(`/books/${id}/quotes`, { method: "POST", body: JSON.stringify({ text, page }) }),
  removeQuote: (id, quoteId) => apiRequest(`/books/${id}/quotes/${quoteId}`, { method: "DELETE" }),
  import: (titles, status) => apiRequest("/books/import", { method: "POST", body: JSON.stringify({ titles, status }) }),
};

export const searchApi = {
  search: (q, signal) => apiRequest(`/search${queryString({ q })}`, { signal }),
};

// the reader's own date, so streaks roll over at their midnight
export const localDay = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

export const journeyApi = {
  streak: () => apiRequest(`/me/streak${queryString({ today: localDay() })}`),
  stats: (year) => apiRequest(`/me/stats${queryString({ year })}`),
  log: (values) => apiRequest("/me/logs", { method: "POST", body: JSON.stringify({ today: localDay(), day: localDay(), ...values }) }),
};

export const profileApi = {
  update: (values) => apiRequest("/users/me", { method: "PATCH", body: JSON.stringify(values) }),
  public: (username) => apiRequest(`/u/${encodeURIComponent(username)}`),
};

export const showcaseApi = {
  get: () => apiRequest("/showcase?v=2"), // bump v when the showcase list changes (responses are cached for an hour)
};

// cover images routed through our own domain so they can be drawn on a canvas (story image export)
export const proxiedCover = (url) => (url ? `/api/cover?url=${encodeURIComponent(url)}` : "");
