const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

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
