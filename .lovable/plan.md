
# InvestLens — AI Product Interest Analyzer

A simple website where admins generate product ideas with AI, investors review them, and AI ranks products by interest level — broken down by urban vs rural markets.

## Core Pages

1. **Landing / Home** — intro, top-ranked products, filter by city & area type (urban/rural), "Sign in" CTA
2. **Auth** — email/password sign up & login (role chosen at signup: Investor / Admin)
3. **Browse Products** — list of products with filters (category, city, urban/rural), each card shows AI rank score + average rating
4. **Product Detail** — product info, urban score vs rural score (side-by-side), reviews list, "Leave a review" form (investors only)
5. **Admin Dashboard** (admin role only)
   - **Generate Product**: pick category (e.g. Agriculture, Tech, Food, Retail, Healthcare) + target location → AI generates product idea (name, description, target market, price range)
   - Edit/publish/delete generated products
6. **My Reviews** (investor) — list of reviews they've left

## Data Model

- `profiles` — name, email (linked to auth.users)
- `user_roles` — separate table with enum (`admin`, `investor`) — secure role checks
- `products` — name, description, category, target_market, price_range, urban_score, rural_score, overall_rank, created_by
- `reviews` — product_id, investor_id, rating (1–5), interest_level (Low/Medium/High), city, area_type (urban/rural), comment

## AI Flow (Lovable AI — Gemini, free during promo)

Two edge functions:
1. **`generate-product`** — admin sends category + location → AI returns structured product idea → saved to DB
2. **`rank-products`** — triggered after each new review → AI looks at all reviews for a product, computes urban_score and rural_score (0–100), updates product row → ranking on home page reflects this

## Ranking Logic
AI weighs: review ratings, interest level keywords in comments, count of reviews per area type. Outputs separate urban/rural scores so the same product can rank differently in each market.

## Tech
- React + Tailwind + shadcn/ui (clean, simple UI suitable for a final-year project demo)
- Lovable Cloud (Supabase) — auth, database with RLS, edge functions
- Lovable AI Gateway (Gemini) — no API key setup needed

## Out of Scope (keeping it simple)
- No payments, no messaging, no image uploads, no analytics dashboards, no email notifications
