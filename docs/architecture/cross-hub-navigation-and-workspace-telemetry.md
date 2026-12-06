# Architecture Specification: Cross-Hub Query Routing & Workspace State Telemetry (v2.8)

**Status:** Ratified  
**Author:** Uni-Verse Frontend Core & Platform Architecture Group  
**Domain:** URL Query Synchronization, Local Workspace Snapshots, Persistent Navigation Shell & Modal Dialog Ergonomics  
**Target Runtimes:** Web Application (React 18 / Vite 5), React Router DOM v6, Client LocalStorage

---

## 1. Executive Summary

Following the stabilization of campus service persistence (v2.7), the **Cross-Hub Query Routing & Workspace State Telemetry (v2.8)** specification codifies how independent hubs synchronize search intent, user layout preferences, alert subscriptions, and read-state transitions across the entire platform.

Instead of isolated silos per page, Uni-Verse v2.8 connects dashboard entrypoints directly to parameterized hub filters, aggregates real-time workspace counters across local stores, and establishes strict accessible dialog dismissal contracts across every interactive overlay.

---

## 2. Deep-Link URL Query Synchronization

### 2.1 Trending Dashboard -> Courseware Filter Hydration

Clicking curated topics on the home Dashboard (`Index.tsx`) navigates with semantic query parameters that automatically hydrate course filtering on mount inside `EBooks.tsx`:

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Dash as Dashboard (`Index.tsx`)
    participant Router as React Router (`useSearchParams`)
    participant EBooks as Academic Hub (`EBooks.tsx`)

    Student->>Dash: Click "DBMS Notes" Trending Card
    Dash->>Router: navigate("/ebooks?search=Database%20Management")
    Router-->>EBooks: Provide searchParams.get("search")
    EBooks->>EBooks: Hydrate searchQuery state & filter subject rails
    EBooks-->>Student: Display filtered DBMS courseware cards immediately
```

### 2.2 Workspace Snapshot Aggregation Pipeline

The dashboard workspace strip (`My Workspace Snapshot`) performs constant-time $O(1)$ safe array-length reads over persistent browser keys via `readLocalCount(key, fallback)`:

| Snapshot Card | Storage Key | Target Hub |
|---|---|---|
| **Study Shelf** | `universe_academic_bookmarks` | `/ebooks` |
| **Consultations** | `universe_faculty_consultations` | `/faculty` |
| **Dining Tokens** | `universe_foodcourt_order_history` | `/food` |
| **Career Targets** | `universe_shortlisted_companies` | `/career` |
| **Pinned Tracks** | `universe_pinned_roadmaps` | `/journey` |

---

## 3. Navigation Shell Persistence & Transit Alert Bus

### 3.1 Sidebar Collapse & Mobile Route Parity

- **Sidebar State Preservation (`Sidebar.tsx`)**: Collapse preference is committed to `universe_sidebar_collapsed`, preserving screen real estate preferences across sessions with ARIA `aria-expanded` synchronization.
- **Mobile Bottom Navigation (`BottomNav.tsx`)**: All seven core portals including `Journey` (`/journey`) maintain balanced touch targets (`min-w-[44px]`) and high-contrast `:focus-visible` outlines.

### 3.2 Persistent Shuttle ETA Alerts & Notification Read-State

1. **ETA Subscription Store (`universe_transit_alerts`)**: Toggling alerts on shuttle modals persists active bus route IDs so commuters track active arrival alerts across sessions and inspect `"Alert"` indicators directly on fleet schedule cards.
2. **Per-Item Notification Read Transitions (`MainLayout.tsx`)**: Selecting an individual advisory item in the Notification Center atomically flips `unread = false` for that notification ID before executing cross-hub navigation.

---

## 4. Accessible Modal Dialog & Filtering Contracts

### 4.1 Unified Dietary & Dish Matcher (`FoodCourt.tsx`)

Menu search queries and dietary chips share a unified predicate `matchesDiet(item)`, filtering outlet cards, chef special rails, and modal item lists consistently without drift.

### 4.2 Backdrop & Escape Dismissal Matrix

All modal overlays (`MainLayout.tsx`, `Transport.tsx`, `AIConcierge.tsx`) adhere to WCAG 2.1 AA dialog focus and dismissal standards:
- `role="dialog"` and `aria-modal="true"` semantics bound with descriptive `aria-label` titles.
- Deterministic dismissal via either `Escape` keypress event traps or backdrop click handlers with inner container `e.stopPropagation()` containment.
