const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const apiBaseUrl = configuredApiUrl.replace(/\/+$/, "");
const API_URL = apiBaseUrl.endsWith("/api") ? apiBaseUrl : `${apiBaseUrl}/api`;

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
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
      window.dispatchEvent(new Event("bookgram:unauthorized"));
    }
    throw error;
  }

  return payload;
}

export const authApi = {
  register: (values) => apiRequest("/users/register", { method: "POST", body: JSON.stringify(values) }),
  login: (values) => apiRequest("/users/login", { method: "POST", body: JSON.stringify(values) }),
  logout: () => apiRequest("/users/logout", { method: "POST" }),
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
  create: (values) => apiRequest("/books", { method: "POST", body: JSON.stringify(values) }),
  update: (id, values) => apiRequest(`/books/${id}`, { method: "PATCH", body: JSON.stringify(values) }),
  updateStatus: (id, status) => apiRequest(`/books/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  remove: (id) => apiRequest(`/books/${id}`, { method: "DELETE" }),
};
