# AGENTS.md — Freezzle

## Project identity

Freezzle is a specialized marketplace for buying and selling free-zone plate cars in Iran (Qeshm, Kish, Arvand, Aras, Maku, Anzali, Chabahar, Mazandaran, and similar zones).

Secondary product flow: order and import cars from the UAE and other Gulf countries (Dubai, Abu Dhabi, Qatar, Oman, Kuwait, Bahrain, Saudi Arabia).

- UI language: Persian (RTL)
- Font: Vazirmatn
- Stack: Next.js App Router, TypeScript, Tailwind CSS
- Storage model: localStorage-first (backend optional). Every storage key uses the `freezzle_` prefix.

Golden data rule: if a key is not present in localStorage, the site must behave exactly as the coded defaults. Do not invent fallback behavior that changes the product without an explicit override.

---

## CRITICAL RED LINES

These rules override convenience. Never violate them.

1. Surgical changes only  
   When asked to change one section, file, component, tab, or feature, modify only that part. Do not refactor, reformat, rename, restyle, reorganize, or “improve” unrelated code.

2. No cascade edits  
   Changing A must not rewrite B, C, shared helpers, or neighboring components unless the user explicitly asks and those files are strictly required for A to compile or function.

3. Preserve existing behavior  
   Do not change default flows, status enums, storage key names, event names, or public helper signatures unless the task requires it.

4. No drive-by cleanup  
   No opportunistic renames, cross-repo import sorting, mass formatting, or unrelated type cleanups in the same change.

5. Theme separation  
   Public site uses the light theme from `globals.css`. Admin panel uses its own dark theme. Never mix admin dark chrome into public pages or public light tokens into admin chrome.

6. Chat contract  
   In conversations: `who: "in"` means buyer message; `who: "out"` means seller message. Do not invert, rename, or reinterpret this contract.

7. Scope-aware storage  
   Personal panel data uses scoped keys (`base__scope` such as `u_09xxxxxxxxx`, `dealer_…`, `guest`). Conversations and listing view counters remain global. Do not merge or flatten scopes unless explicitly requested.

8. Persian UI only  
   All user-facing copy stays Persian. Agent documentation may be English. Do not translate UI strings to English.

9. No secrets in source  
   Do not hardcode real API keys, passwords, or tokens. Admin password is stored only as SHA-256 hash.

10. Spec autofill from the database only  
    Technical car autofill must go through `getAutoFillFromDb` / `getCarSpec` (and related helpers). Do not duplicate large static spec tables inside random components.

11. Admin concurrency  
    Admin live sessions are limited to a maximum of 2 concurrent sessions. Respect `adminSessions.ts` acquire / heartbeat / release behavior.

12. Listing publication rules  
    Public feed shows only listings with `status === "active"` aggregated across scopes. Do not publish pending, draft, or expired listings to the public grid unless the product explicitly changes that rule.

---

## Repository map
app/
layout.tsx                 Root layout: lang="fa" dir="rtl", Vazirmatn, globals.css
page.tsx                   Home: Header, Stories, Hero, SearchBar, ResultsHeader, BrandPills, ListingsGrid, Footer
car/[id]/page.tsx           Listing detail page + metadata
car/[id]/not-found.tsx     Missing listing page
compare/page.tsx           Car comparison page
order/page.tsx             UAE / Gulf order experience
panel/page.tsx             User panel (requires authenticated phone)
dealer/page.tsx            Dealer panel (approved dealers only)
new-listing/page.tsx       New listing wizard entry
admin/page.tsx             Admin shell entry (noindex)
privacy/page.tsx           Privacy policy
terms/page.tsx             Terms of use
components/
Public UI: Header, Footer, Hero, Stories, SearchBar, ResultsHeader, BrandPills,
ListingsGrid, ListingCard, ListingDetail, Pagination, AdBanner,
AuthModal, NewListingWizard, ComparePage, CarDetailLoader, ComparisonSection
admin/: AdminShell, admin tabs, admin/ui.tsx primitives
panel/: PanelShell, DealerPanelShell
lib/
listings.ts                Listing type, brandCatalog, static listings array, getListingById
myListingsPublic.ts        Convert user listings to public Listing shape; merge with static
panel / my-listings layer  Favorites, conversations, profile, notifications, my listings, views, block/report
adminConfig.ts             Admin data layer, auth helpers, audit, bans, rates, overrides
adminSessions.ts           Concurrent admin session limit and heartbeat
carSpecs                   Brand/model technical database and autofill helpers                                                                                                                                                                                                        
---

## Roles and authentication

User  
- Phone OTP login  
- Stored in `freezzle_user_phone`  
- Valid Iran mobile after digit normalization: `^09\d{9}$`

Dealer  
- Stored in `freezzle_dealer`  
- Status values: `pending | approved | rejected | suspended`  
- Dealer panel access only when `status === "approved"`

Admin  
- Password verified via SHA-256 against `freezzle_admin_pass_hash` (default password hash corresponds to `"admin"` until changed)  
- Session flag in sessionStorage: `freezzle_admin_session`  
- Live sessions tracked with max 2 online admins

Storage scope (`currentStorageScope`):  
- `dealer_USERNAME` or `dealer_{mobile}`  
- `u_09xxxxxxxxx`  
- `guest`  
Personal keys are written as `key__scope`. Global keys stay unscoped by design.

---

## Core data contracts

Listing / MyListing status: `pending | active | expired | draft`

Important listing fields include: id, title, brand, model, year, price, priceCurrency (`toman | usd | aed | negotiable`), priceOriginal, km, cityLabel, zoneId, bodyType, images, phone, features, plate fields, premium, vip, verified, timestamps, and optional technical fields.

Conversation:  
- Preferred id form: `listing-{listingId}-b-{buyerPhone}`  
- Message shape includes `who`, `text`, `time`, optional `status` (`sent | read`)

Exchange rates key: `freezzle_exchange_rates_v2` → `{ aed: number, usd: number }` in Toman.

After successful localStorage writes that affect shared UI state, dispatch `freezzle-store`. Auth-related changes may also use `freezzle-auth`.

Default listing TTL: 30 days.  
If image storage hits quota: try fewer images (for example 3), then no images, and inform the user through the existing notification pattern.

High-value keys (non-exhaustive):  
`freezzle_my_listings`, `freezzle_favorites`, `freezzle_conversations`, `freezzle_notifications`, `freezzle_listing_views`, `freezzle_dealers`, `freezzle_banned_users`, `freezzle_ad_banners`, `freezzle_stories`, `freezzle_reports`, `freezzle_uae_orders`, `freezzle_dubai_inventory`, `freezzle_uae_price_list`, `freezzle_compare_pairs`, `freezzle_brand_catalog`, `freezzle_brand_models`, `freezzle_free_zones`, `freezzle_body_types`, `freezzle_gulf_countries`, `freezzle_hero_content`, `freezzle_footer_content`, `freezzle_site_contact`, `freezzle_legal_content`, `freezzle_listing_rules`, `freezzle_auth_settings`, `freezzle_seo_settings`, `freezzle_site_stats`, `freezzle_backend_config`, `freezzle_sort_defaults`, `freezzle_admin_audit`, `freezzle_admin_live_sessions`, `freezzle_saved_search`, `freezzle_static_listings`.

Admin helpers to prefer when working in admin surfaces: `readAdminJson`, `writeAdminJson`, `getAllMyListings`, `updateListingInStorage`, `deleteListingFromStorage`, `logAdminAction`, `banPhone`, `unbanPhone`, `faNum`, `formatDate`, `toEnglishDigits`, `uid`, `isValidIranPhone`, rate/banner/story/compare getters.

---

## Home page and search behavior

Home merges active user listings with static listings (`mergeWithStaticListings`).  
Filters may include city, brand (id and/or normalized name), keyword, price range, year range, km range, and body types.  
Sorting supports newest, price asc/desc, year asc/desc, km asc/desc.  
Persian search normalization must remain flexible (آ/ا، ی/ي، ک/ك، ZWNJ, spaces).  
Saved search key: `freezzle_saved_search`.  
Query param `?q=` may resolve to a known brand alias or a free keyword.

---

## Coding standards

- Use TypeScript. Add `"use client"` only when the module needs state, effects, or browser APIs.
- Prefer early returns and small focused functions.
- Reuse `components/admin/ui.tsx` primitives inside admin tabs.
- Public UI should reuse existing layout components and CSS variables instead of inventing parallel systems.
- Phone and numeric inputs: `dir="ltr"` plus English digit normalization for parsing.
- Display numbers for users with Persian digit formatting helpers already used in the project.
- Do not introduce heavy dependencies without a clear need stated by the user.

---

## Feature work checklist

1. If the work is admin data: use the correct `freezzle_*` key, the matching admin tab patterns, and `logAdminAction`.
2. If the work is user listings: use scoped my-listing helpers (`saveMyListing`, `updateMyListing`, and related functions).
3. If the work is public UI: keep RTL, Persian copy, and light-theme tokens.
4. Touch only the files required for the requested change.
5. Keep storage key names and chat/listing contracts stable unless the user explicitly requests a migration.

---

## Commands

```bash
npm run dev
npm run build
npm run lint