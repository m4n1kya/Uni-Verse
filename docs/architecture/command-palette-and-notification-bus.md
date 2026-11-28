# Architecture Specification: Global Command Palette Routing & Campus Notification Bus (v2.6)

**Status:** Ratified  
**Author:** Uni-Verse Frontend Core & Systems Architecture Group  
**Domain:** Global Modal Orchestration, Fuzzy Search Routing, Persistent Authentication Hydration & Notification Event Bus  
**Target Runtimes:** Web Application (React 18 / Vite 5), Client LocalStorage, React Router DOM v6

---

## 1. Executive Summary

As Uni-Verse expands into a unified super-app encompassing academic courseware, real-time shuttle tracking, food court ordering, faculty discovery, career analytics, and student lifecycle journeys, rapid context switching becomes a core productivity bottleneck. 

The **Global Command Palette & Campus Notification Bus (v2.6)** introduces an omni-present, keyboard-accessible command overlay (`Ctrl+K` / `⌘K`) paired with an in-memory reactive notification and persistent auth hydration engine. Students can transition instantaneously across any hub, launch targeted workflows, and inspect live campus notices with zero network latency and complete state preservation across browser sessions.

---

## 2. Omnisearch Command Palette Architecture

### 2.1 Keyboard Accelerators & Event Trapping

The command palette registers a low-latency global `keydown` event listener attached to the `window` object during the root layout mount lifecycle (`MainLayout.tsx`):

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Window as Window Event Target
    participant Hook as Layout Keyboard Hook
    participant State as CommandPalette State
    participant DOM as Accessible Dialog Portal

    Student->>Window: Press Ctrl+K / Cmd+K
    Window->>Hook: Capture keydown event (e.preventDefault())
    Hook->>State: Toggle setIsCommandOpen(prev => !prev)
    State->>DOM: Mount Dialog (role="dialog", aria-modal="true")
    DOM-->>Student: Focus Search Input Box Auto-Selected
    Note over Student,DOM: ArrowUp / ArrowDown updates activeIndex; Enter executes
    Student->>Window: Press Escape
    Window->>Hook: Capture keydown (Escape)
    Hook->>State: setIsCommandOpen(false)
    State->>DOM: Unmount Dialog & Restore Page Scroll
```

### 2.2 Fuzzy Navigation & Action Indexing

The search engine evaluates queries against two primary index classes:
1. **Hub Destinations**: Direct navigation targets (`/`, `/ebooks`, `/faculty`, `/food`, `/transport`, `/career`, `/journey`).
2. **Direct Action Shortcuts**: Atomic action intents (`"Live Bus Tracking"`, `"Order Food Online"`, `"Browse Engineering Books"`, `"Search Faculty Cabins"`, `"Check Placements Cutoff"`, `"Calculate CGPA"`).

The scoring model computes normalized substring overlap across titles, descriptions, and category tags:

$$\text{MatchScore}(q, item) = w_t \cdot \mathbb{I}[q \subseteq \text{title}] + w_d \cdot \mathbb{I}[q \subseteq \text{desc}] + w_c \cdot \mathbb{I}[q \subseteq \text{category}]$$

Where $w_t = 0.5$, $w_d = 0.3$, and $w_c = 0.2$. If $q = \emptyset$, the default prioritized recommendation set is rendered.

```typescript
export interface CommandItem {
  id: string;
  title: string;
  description: string;
  path: string;
  category: "Hubs" | "Actions" | "Academics" | "Services";
  icon: LucideIcon;
  badge?: string;
  shortcut?: string;
}
```

---

## 3. Persistent Authentication & Session Hydration

### 3.1 LocalStorage Schema & Hydration Pipeline

To prevent user session dropouts during hot reloads and page reloads, the authentication state is synchronized with `localStorage` under the key `universe_auth_user`:

```mermaid
stateDiagram-v2
    [*] --> InitialMount
    InitialMount --> HydrateFromStorage: Check localStorage('universe_auth_user')
    HydrateFromStorage --> Authenticated: Valid Serialized User JSON Found
    HydrateFromStorage --> DefaultGuest: Empty / Corrupt Payload
    Authenticated --> IdleState: Bind user object to layout
    DefaultGuest --> IdleState: Fallback to guest profile
    IdleState --> AuthUpdate: User logs in or updates profile
    AuthUpdate --> SerializeStorage: Save JSON to localStorage
    SerializeStorage --> IdleState
```

### 3.2 Resilience and Graceful Fallback

In environments where `localStorage` is disabled or throws a `SecurityError` (e.g., privacy sandbox or cross-origin iframes), the layout catches the exception and falls back to in-memory state, ensuring no unhandled runtime exceptions.

---

## 4. Campus Notification Bus & Unread Badge Counter

### 4.1 State Machine & Unread Tracking

Campus alerts (such as shuttle arrivals, exam schedule publications, and dining order readiness) are dispatched into an in-memory notification collection with unread flags:

```typescript
export interface CampusNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "academic" | "transit" | "food" | "general";
}
```

The unread counter badge displayed on the bell icon is calculated dynamically:

$$\text{UnreadCount} = \sum_{n \in \text{Notifications}} (1 - \mathbb{I}[n.\text{read}])$$

When $\text{UnreadCount} > 0$, an animated pulse indicator ping alerts the student. Clicking **"Mark all read"** executes an atomic update across all notification records in memory.

---

## 5. Accessibility (a11y) & UX Benchmarks

1. **Focus Trapping & Keyboard Ergonomics**:
   - Palette dialog automatically focuses the search input on open.
   - List items support arrow key traversal (`ArrowUp` / `ArrowDown`) with automatic scrolling of `activeItem` into viewport.
   - Pressing `Enter` navigates to the selected route and dispatches dialog dismissal.
2. **WCAG 2.1 AA Compliance**:
   - Contrast ratio of text and keyboard pills exceeds $4.5:1$.
   - Modal background applies a backdrop blur of `backdrop-blur-md` with `bg-background/80` dimming to maintain focus.
   - All interactive controls feature explicit `aria-label` attributes for screen readers.
