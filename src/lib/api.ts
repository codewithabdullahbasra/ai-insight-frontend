/**
 * api.ts — Thin wrapper around the Express backend.
 * Base URL: http://localhost:3000/api
 *
 * All functions throw on non-2xx responses (error.message = server error text).
 */

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

// ─── Token helpers ────────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

// ─── Core fetch ───────────────────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  auth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

const get  = <T>(path: string, auth = true) => request<T>("GET",    path, undefined, auth);
const post = <T>(path: string, body: unknown, auth = true) => request<T>("POST",   path, body, auth);
const put  = <T>(path: string, body: unknown) => request<T>("PUT",    path, body);
const del  = <T>(path: string, body?: unknown) => request<T>("DELETE", path, body);
const patch = <T>(path: string, body: unknown) => request<T>("PATCH", path, body);

// ─── Types matching the backend models ───────────────────────────────────────

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "investor";
  created_at: string;
}

export interface ApiProduct {
  _id: string;
  name: string;
  description: string;
  category: string;
  target_market: string;
  price_range: string;
  city: string;
  area_type: "urban" | "rural";
  urban_score: number;
  rural_score: number;
  created_by: string;
  created_at: string;
  published: boolean;
}

export interface ApiReview {
  _id: string;
  product_id: string;
  investor_id: string;
  investor_name: string;
  rating: number;
  interest_level: "Low" | "Medium" | "High";
  city: string;
  area_type: "urban" | "rural";
  comment: string;
  created_at: string;
  productName?: string; // populated on /mine
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  signup: (name: string, email: string, password: string, role: "admin" | "investor") =>
    post<{ token: string; user: ApiUser }>("/auth/signup", { name, email, password, role }, false),

  login: (email: string, password: string) =>
    post<{ token: string; user: ApiUser }>("/auth/login", { email, password }, false),

  me: () => get<{ user: ApiUser }>("/auth/me"),
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const productsApi = {
  meta: () =>
    get<{ categories: string[]; cities: string[] }>("/products/meta", false),

  list: (params?: { category?: string; city?: string; areaType?: string; published?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.city) qs.set("city", params.city);
    if (params?.areaType) qs.set("areaType", params.areaType);
    if (params?.published !== undefined) qs.set("published", params.published);
    const query = qs.toString() ? `?${qs}` : "";
    return get<{ products: ApiProduct[] }>(`/products${query}`);
  },

  getOne: (id: string) =>
    get<{ product: ApiProduct }>(`/products/${id}`),

  create: (data: {
    name: string;
    description: string;
    category: string;
    targetMarket: string;
    priceRange: string;
    city: string;
    areaType: string;
    urbanScore?: number;
    ruralScore?: number;
  }) => post<{ product: ApiProduct }>("/products", data),

  update: (id: string, data: Partial<{
    name: string;
    description: string;
    published: boolean;
  }>) => put<{ product: ApiProduct }>(`/products/${id}`, data),

  delete: (id: string) =>
    del<{ message: string }>(`/products/${id}`),

  togglePublish: (id: string) =>
    post<{ product: ApiProduct }>(`/products/${id}/toggle-publish`, {}),

  generate: (category: string, city: string, areaType: string) =>
    post<{ draft: {
      name: string;
      description: string;
      category: string;
      targetMarket: string;
      priceRange: string;
      city: string;
      areaType: string;
      urbanScore: number;
      ruralScore: number;
    } }>("/products/generate", { category, city, areaType }),
};

// ─── Reviews ──────────────────────────────────────────────────────────────────

export const reviewsApi = {
  listForProduct: (productId: string) =>
    get<{ reviews: ApiReview[] }>(`/products/${productId}/reviews`, false),

  create: (productId: string, data: {
    rating: number;
    interestLevel: "Low" | "Medium" | "High";
    city: string;
    areaType: string;
    comment?: string;
  }) => post<{ review: ApiReview }>(`/products/${productId}/reviews`, {
    rating: data.rating,
    interestLevel: data.interestLevel,
    city: data.city,
    areaType: data.areaType,
    comment: data.comment ?? "",
  }),

  mine: () =>
    get<{ reviews: ApiReview[] }>("/reviews/mine"),

  update: (id: string, data: Partial<{
    rating: number;
    interestLevel: "Low" | "Medium" | "High";
    city: string;
    areaType: string;
    comment: string;
  }>) => put<{ review: ApiReview }>(`/reviews/${id}`, data),

  delete: (id: string) =>
    del<{ message: string }>(`/reviews/${id}`),
};

// ─── Compare ─────────────────────────────────────────────────────────────────

export const compareApi = {
  list: () =>
    get<{ products: ApiProduct[] }>("/compare"),

  add: (productId: string) =>
    post<{ message: string }>(`/compare/${productId}`, {}),

  remove: (productId: string) =>
    del<{ message: string }>(`/compare/${productId}`),

  clear: () =>
    del<{ message: string }>("/compare"),
};

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  stats: () =>
    get<{
      totalUsers: number;
      totalProducts: number;
      totalReviews: number;
      published: number;
      unpublished: number;
    }>("/admin/stats"),

  listUsers: () =>
    get<{ users: ApiUser[] }>("/admin/users"),

  updateRole: (id: string, role: "admin" | "investor") =>
    patch<{ message: string }>(`/admin/users/${id}/role`, { role }),

  deleteUser: (id: string) =>
    del<{ message: string }>(`/admin/users/${id}`),

  resetDemo: () =>
    post<{ message: string }>("/admin/reset-demo", {}),
};
