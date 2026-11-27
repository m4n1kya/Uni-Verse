# Architecture Specification: Academic Knowledge Engine & Campus Copilot Runtime (v2.5)

**Status:** Ratified  
**Author:** Uni-Verse Academic Systems & Intelligent Assistant Engineering Core  
**Domain:** Digital Courseware Indexing, Offline Study Shelves & Natural Language Intent Routing  
**Target Runtimes:** Web Application (React 18 / Vite 5), Edge Storage (Cloudflare Workers KV / CDN), Client LocalStorage Cache

---

## 1. Executive Summary

As academic courseware scales beyond 80+ accredited engineering subjects, the **Academic Knowledge Engine & Campus Copilot Runtime** establishes high-performance client indexing, persistent offline study bookmarking, and natural language intent parsing. The architecture bridges static courseware repositories with an on-device contextual AI copilot capable of routing students directly into interactive application states (such as transit tracking, food court token pickup, and CGPA estimation).

This specification establishes the contracts, state machine transitions, and UI integration patterns implemented across `EBooks.tsx` and `AIConcierge.tsx`.

---

## 2. Academic Courseware & Study Shelf Architecture

### 2.1 Study Shelf Hydration Lifecycle

To ensure continuity across browsing sessions and intermittent connectivity, course bookmarking adheres to an offline-first hydration model:

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as EBooks Hub
    participant Memory as React Component State
    participant Storage as LocalStorage (`universe_academic_bookmarks`)
    participant Toast as Notification Service

    Student->>UI: Click "Bookmark" on Subject Modal
    UI->>Memory: Compute Next Bookmark Set
    Memory->>Storage: Atomically Serialize JSON Array
    Memory->>Toast: Emit Confirmation ("Bookmarked to Study Shelf 📚")
    UI-->>Student: Update UI State to "Bookmarked" (Filled Bookmark Icon)
```

### 2.2 Course Module & Question Bank Filtering

When inspecting courseware containing multiple Units (`UNIT-1`, `UNIT-2`, etc.) and Previous Year Questions (PYQs), an in-memory linear filter operates with $O(M)$ complexity where $M \le 50$, eliminating redundant network requests and DOM reflows:

$$\text{VisibleModules} = \{ m \in \text{Modules} \mid \text{SearchQuery} \subseteq \text{Normalize}(m.\text{title}) \}$$

---

## 3. Campus Copilot Natural Language Intent Routing

### 3.1 Intent Classification Engine

The client copilot evaluates input queries using deterministic keyword tokenization and fuzzy category matching, returning structured actions with deep navigation links:

```typescript
export interface CampusAction {
  label: string;  // e.g. "Track Live Shuttles"
  path: string;   // e.g. "/transport"
}

export interface SmartResponse {
  content: string;
  action?: CampusAction;
}
```

### 3.2 Contextual Intent Transition Table

| Trigger Tokens | Resolved Domain | Contextual Navigation Link | Target Hub |
|---|---|---|---|
| `cgpa`, `gpa`, `grade`, `credit` | Academic Evaluation | `"Open CGPA Engine"` | `/ebooks` |
| `bus`, `shuttle`, `transit`, `transport` | Campus Mobility | `"Track Live Shuttles"` | `/transport` |
| `faculty`, `professor`, `cabin`, `teacher` | Academic Directory | `"Search Faculty Cabins"` | `/faculty` |
| `placement`, `career`, `salary`, `cutoff` | Placements Cell | `"Check Placement Cutoffs"` | `/career` |
| `food`, `dining`, `lunch`, `dosa`, `burger` | Food Court | `"Order at Food Court"` | `/food` |
| `book`, `library`, `notes`, `pyq`, `pdf` | Courseware Repository | `"Browse Digital Books"` | `/ebooks` |

---

## 4. Performance & Accessibility Metrics

- **Instant Zero-Network Navigation**: Contextual chips trigger client-side React Router navigation without triggering full document reload.
- **Micro-Interaction Feedback**: 1-click clipboard responses provide visual icon state transitions (`Copy` $\to$ `Check`) alongside screen reader alerts.
- **Simulated Cognitive Processing**: A 400ms synthetic thinking delay coupled with animated 3-dot pulse indicators prevents sudden layout pops and aligns with conversational UX heuristics.
