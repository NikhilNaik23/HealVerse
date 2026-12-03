const TOKEN_KEY = "healverse_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(endpoint, {
    ...options,
    headers,
    body:
      options.body && !isFormData && typeof options.body !== "string"
        ? JSON.stringify(options.body)
        : options.body,
  });

  let data = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = { message: text };
  }

  if (!res.ok) {
    if (res.status === 401 && !endpoint.includes("/api/login")) {
      setToken(null);
    }
    const errMsg =
      data?.error ||
      data?.message ||
      (Array.isArray(data?.errors) ? data.errors.join(", ") : null) ||
      `Request failed (${res.status})`;
    const error = new Error(errMsg);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
