import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const apiFetch = async (endpoint, options = {}) => {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Please sign in again.");
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      Authorization: `Bearer ${data.token}`,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Something went wrong");
  return result;
};

// Response-style helper for existing screens that need response.ok and response.json().
export const apiRequest = async (url, options = {}) => {
  const { data } = await authClient.token().catch(() => ({ data: null }));
  const headers = new Headers(options.headers || {});
  if (data?.token) headers.set('Authorization', `Bearer ${data.token}`);
  return fetch(url, { ...options, credentials: 'include', headers });
};
