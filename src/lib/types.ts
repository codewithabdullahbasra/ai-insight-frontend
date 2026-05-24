import type { ApiProduct, ApiReview, ApiUser } from "./api";

export type Role = "admin" | "investor";
export type AreaType = "urban" | "rural";
export type InterestLevel = "Low" | "Medium" | "High";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  targetMarket: string;
  priceRange: string;
  city: string;
  areaType: AreaType;
  urbanScore: number;
  ruralScore: number;
  createdBy: string;
  createdAt: string;
  published: boolean;
}

export interface Review {
  id: string;
  productId: string;
  investorId: string;
  investorName: string;
  rating: number;
  interestLevel: InterestLevel;
  city: string;
  areaType: AreaType;
  comment: string;
  createdAt: string;
  productName?: string;
}

export const CATEGORIES = [
  "Agriculture",
  "Technology",
  "Food & Beverage",
  "Retail",
  "Healthcare",
  "Education",
  "Renewable Energy",
] as const;

export const CITIES = [
  "Karachi", "Lahore", "Islamabad", "Faisalabad",
  "Rawalpindi", "Peshawar", "Quetta", "Multan",
] as const;

// ─── Mappers: backend → frontend ─────────────────────────────────────────────

export function mapProduct(p: ApiProduct): Product {
  return {
    id: p._id,
    name: p.name,
    description: p.description,
    category: p.category,
    targetMarket: p.target_market,
    priceRange: p.price_range,
    city: p.city,
    areaType: p.area_type as AreaType,
    urbanScore: p.urban_score,
    ruralScore: p.rural_score,
    createdBy: typeof p.created_by === "string" ? p.created_by : String(p.created_by),
    createdAt: p.created_at,
    published: p.published,
  };
}

export function mapReview(r: ApiReview): Review {
  return {
    id: r._id,
    productId: typeof r.product_id === "string" ? r.product_id : String(r.product_id),
    investorId: typeof r.investor_id === "string" ? r.investor_id : String(r.investor_id),
    investorName: r.investor_name,
    rating: r.rating,
    interestLevel: r.interest_level as InterestLevel,
    city: r.city,
    areaType: r.area_type as AreaType,
    comment: r.comment,
    createdAt: r.created_at,
    productName: r.productName,
  };
}

export function mapUser(u: ApiUser): User {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role as Role,
  };
}