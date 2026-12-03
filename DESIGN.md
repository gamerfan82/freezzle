# design.md — Freezzle design system

## Purpose

This document defines visual and interaction rules for Freezzle.

Public site and admin panel are two separate visual systems. Follow the system that matches the surface you are editing.

---

## CRITICAL RED LINES (design)

1. Change only the requested surface  
   If the task is one component, page, or admin tab, restyle only that surface. Do not restyle the rest of the product “for consistency” unless explicitly asked.

2. Do not change global tokens to fix a local issue  
   Prefer local class overrides or component-level styles. Changing shared CSS variables affects the whole product and is out of scope unless requested.

3. Never mix themes  
   Public site = light theme. Admin = dark theme. Do not apply admin dark colors to public pages or public paper/card tokens to admin chrome.

4. No large typography or spacing refactors outside the requested area  
   Do not rewrite global type scales, radii, or spacing systems as a side effect of a small UI task.

5. Keep Persian UI copy  
   Visible labels, empty states, errors, and buttons stay Persian on user-facing screens.

6. Preserve existing component APIs  
   Do not redesign shared primitives (`Btn`, `Card`, `Modal`, Header, Footer, etc.) while implementing an unrelated feature.

---

## Public site theme (light)

Source of truth: `app/globals.css` CSS variables.

Core tokens:

- `--ink`: strong text and primary dark actions
- `--paper`: page background
- `--card`: elevated surfaces
- `--line`: borders and dividers
- `--text`: primary text
- `--muted`: secondary text
- `--green`, `--green-light`, `--green-pale`, `--green-text`: success and green actions
- `--brass`, `--brass-light`, `--brass-pale`: accent (brand highlights)
- `--red-pale`, `--red-text`: errors and destructive emphasis
- `--radius`: default corner radius (14px)

Layout conventions:

- Common content width: about `max-w-[1180px]` with horizontal padding
- Document direction: RTL (`lang="fa"` and `dir="rtl"` on root layout)
- Font family: Vazirmatn through `--font-vazirmatn`
- Prefer calm paper/card surfaces, clear borders, and generous readable line-height for Persian text

---

## Admin theme (dark)

Admin uses a separate dark palette. Do not replace it with public tokens.

Typical admin values already used in the panel:

- Background: `#0B0D12`, `#12151C`
- Panel / elevated blocks: `#1A1E27`
- Borders: `#242A36`
- Primary text: `#ECEEF2`
- Muted text: `#8B93A3`
- Accent gold: `#D4A857`
- Success: `#30A46C`
- Danger: `#E5484D`

Admin UI patterns:

- Dense operational layout
- Pill filters and status chips
- Gold selected/active chip state
- Shared primitives from `components/admin/ui.tsx` (`Btn`, `Card`, `Modal`, `Input`, `Select`, `Badge`, `TextArea`, `Table`, `EmptyState`, `TabHeader`, `Checkbox`)
- Tables and card grids for management queues (listings, dealers, reports, chats)

---

## Typography

- Headings: bold to extrabold, clear hierarchy
- Body: comfortable Persian line-height (approximately 1.6 to 1.8)
- Small labels and meta text: roughly 11px to 13px
- Standard UI text: roughly 13px to 15px
- Use monospace sparingly for IDs, phone numbers, and technical identifiers when the existing screens already do so

Do not invent a second type system on a single page.

---

## Components and patterns

Cards  
Public: white or `--card` surface, light border, rounded corners near `--radius`.  
Admin: dark surface, darker border, hover border accent when interactive.

Buttons  
Reuse existing variants. Public primary actions are typically ink/black or green. Accent brass/gold is used sparingly. Admin buttons follow admin `Btn` variants (`primary`, `success`, `danger`, `outline`, `ghost`, sizes).

Chips and filters  
Pill-shaped. Selected state should match the current theme (public: ink/green/brass patterns already in use; admin: gold fill on dark).

Forms  
Visible labels, required markers in danger/red text token, inline error text under fields. Phone and price inputs are LTR.

Modals  
Centered overlay. Keep existing sizing patterns (`wide` when already used). Do not introduce a second modal system.

Images and empty states  
Use `object-cover` or `object-contain` according to context. Empty states should stay simple and Persian, consistent with current empty illustrations/icons.

Feedback  
Prefer existing loading text, badges, and notification patterns. Do not add a new toast library unless requested.

---

## Motion

Keep motion subtle and short.  
Existing patterns favor simple color/border transitions and lightweight progress feedback.  
Avoid decorative animation systems on operational admin screens unless already present in that screen.

---

## Numbers, direction, and content

- User-visible numbers should follow the project’s Persian formatting helpers where the surrounding screen already uses them
- Phone, OTP, price entry, and similar fields: `dir="ltr"`
- Parse with English-digit normalization when reading numeric values from inputs
- Status labels and marketplace copy remain Persian

---

## What not to do

- Do not introduce a third parallel color system
- Do not restyle Header, Footer, or global layout while editing an unrelated feature
- Do not convert admin screens to the public light theme or public screens to admin dark theme
- Do not replace existing icon usage patterns with a new icon set without request
- Do not change radius, shadows, or spacing tokens globally to solve a one-off layout issue

---

## Implementation guidance

When implementing UI:

1. Identify whether the surface is public or admin
2. Use the matching theme tokens and existing components
3. Match spacing and radius to the nearest existing screen in the same area
4. Ship the minimal visual change needed for the request
5. Leave unrelated pages and components untouched