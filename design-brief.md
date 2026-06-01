# Design Reference — Family Management Dashboard (Skylight-style)

Use the visual layout and design language of the reference image (design.jpg) as the
foundation, but apply it to a family management web app in the style of Skylight —
a shared family hub for tasks, schedules, meals, and reminders.

---

## Overall Layout

Two-column layout: fixed left sidebar for navigation + main content area filling the
rest of the viewport. A slim top header spans the full width above the content.
Clean light theme throughout. Subtle colourful blurred background visible at the
edges of the app shell (decorative only, like the reference image).

---

## Left Sidebar

- Family name or app logo top-left (e.g. "Sheffield Family" with a small house icon)
- Grouped navigation with section labels:
  - **Home**: Dashboard, Today, Calendar
  - **Family**: Chores, Meals, Shopping List, Photos
  - **Other**: Settings, Help
- Active nav item has a coloured left-border accent and bold label
- Each family member listed as a sub-item under a "Members" group, with their
  avatar/initial and colour dot (blue = Lucas, pink = Olivia, green = Dad)
- Sub-items are indented with small dot indicators, matching the reference design

---

## Top Header

- Left: breadcrumb or back link (e.g. "← Back to Dashboard")
- Centre or left: current view title (e.g. "Tuesday · Chores")
- Right: notification bell icon, overlapping family member avatar cluster,
  and a prominent dark "**+ Add**" CTA button

---

## Stats Summary Strip

A horizontal row of 5 metric tiles directly below the page title, matching the
reference image's stat cards. Map to family context:

| Tile | Family equivalent |
|---|---|
| Contracted | Tasks completed today |
| Average Offer | Streak (days in a row all tasks done) |
| Unping Contracts | Overdue tasks |
| Missing Freelancers | Tasks not yet assigned |
| Unread Messages | Unread family notes/reminders |

Each tile shows a large number, a small label beneath it, and a subtle icon.

---

## Primary Tabs (below the title)

Three tabs matching the reference layout:

- **Overview** (default) — today's full family summary
- **This Week** — weekly calendar view per member
- **Settings** — family preferences, member management

---

## Metadata Row

A horizontal strip of label/value pairs below the primary tabs. Map to:

- **Day**: Monday
- **Date**: 2 June 2025
- **Members active**: 3 of 3
- **Next event**: AFL Training · 4:00pm
- **Managed by**: Dad

---

## Secondary Tab Bar

Below the metadata row, a tab bar filters the content by family member.
Tabs include: **All** · **Dad** (green badge) · **Lucas** (blue badge) ·
**Olivia** (pink badge) · **Chores** · **Events** · **Meals**

Each tab can show a count badge (number of pending items).

---

## Member / Task Cards

The main content area shows a 3-column responsive card grid — one card per family
member or task grouping — matching the freelancer card layout in the reference image.

**Family Member Card contains:**
- Circular avatar with colour ring (blue/pink/green per member)
- Member name + age
- Progress bar or "X of Y tasks done today"
- Star or streak indicator (days completing all tasks)
- Status label: "All done 🎉", "2 tasks left", "Not started"
- Two action buttons: **View Tasks** · **Add Task**

**Visual states to support:**
- All done → card has a soft green tint
- Overdue tasks → card has a soft amber/red indicator
- "New" tag for recently added tasks (maps to "New to cadre" label in reference)

---

## Visual Style (from reference image)

- White/light grey content background; slightly off-white sidebar
- Rounded corners on all cards and inputs (~10px radius)
- Subtle drop shadows on cards (soft, low-spread)
- Clean sans-serif typeface (e.g. Inter or Nunito), strong size hierarchy
- Accent colours: blue, pink, green — one per family member, used sparingly
- CTAs and active states use the member's accent colour or a neutral dark button
- Colour coding carried consistently through badges, borders, and progress indicators
- Search bar + toggle + filter button pattern above the card grid (as per reference)

---

## Reference Image Mapping Summary

| Reference element | Family app equivalent |
|---|---|
| Project title + tag pill | Day/date heading + "Today" tag |
| Freelancer cards grid | Family member task summary cards |
| Stats strip (5 tiles) | Daily family summary metrics |
| Primary tabs | Overview / This Week / Settings |
| Secondary tabs (Freelancers, Contracts…) | All / Dad / Lucas / Olivia / Chores… |
| "+ Project" button | "+ Add" (task, event, or meal) |
| "8 Freelancers Found" + search | "3 Members" + search/filter bar |
| Invited / Wishlist buttons | View Tasks / Add Task buttons |
| Availability status labels | Task completion status labels |
