# Architecture Specification: Campus Services Persistence, Appointment Lifecycle & Transit Safety Protocols (v2.7)

**Status:** Ratified  
**Author:** Uni-Verse Campus Services & Safety Architecture Core  
**Domain:** Dining Token Persistence, Faculty Consultation State Machines, Transit Safety SOS & Route Pinning  
**Target Runtimes:** Web Application (React 18 / Vite 5), Client LocalStorage, Telephony URI Handlers (`tel:`)

---

## 1. Executive Summary

As campus student activity scales across dining outlets, academic consultations, and campus transit, students require zero-loss state persistence and rapid emergency safety access. 

The **Campus Services Persistence, Appointment Lifecycle & Transit Safety Protocols (v2.7)** formalizes three operational pillars:
1. **Dining Order Token & History Persistence**: Reliable multi-vendor order decomposition, digital token issuance, and cached receipt recovery (`universe_foodcourt_order_history`).
2. **Faculty Consultation Appointment Bus**: Persistent reservation records (`universe_faculty_consultations`), appointment slot state transitions, and cabin location indexing.
3. **Transit Safety SOS & Route Priority Engine**: Verified 24/7 security dispatch, women's safety patrol routing, and dynamic commuter route pinning (`universe_favorite_routes`).

---

## 2. Contactless Dining Order Token & Re-order Lifecycle

### 2.1 Order State Transition & Persistence Flow

When a student checks out at the Food Court, the cart state is converted into an immutable `ConfirmedOrder` record and serialized atomically into local persistence:

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Cart as FoodCourt Cart State
    participant Storage as LocalStorage (`universe_foodcourt_order_history`)
    participant TokenModal as Digital Receipt Modal
    participant Counter as Vendor Express Counter

    Student->>Cart: Confirm & Pay Order
    Cart->>Cart: Generate Token ID (`#TK-xxx`) & PIN (`xx`)
    Cart->>Storage: Atomically prepend order to history (max 15 records)
    Cart->>TokenModal: Render Digital Pickup Slip
    TokenModal-->>Student: Display Token # and Verification PIN
    Student->>Counter: Present Token & PIN for Contactless Pickup
    Note over Student,Storage: Re-ordering reads historic items and repopulates active tray
```

### 2.2 Re-Order Decomposition Model

The re-order pipeline traverses historical order line items, resolving vendor groupings in $O(K)$ time where $K$ is the number of items:

$$\text{ActiveTray}' = \text{ActiveTray} \cup \left\{ i \in \text{HistoricalOrder.items} \mid \text{quantity}(i) \ge 1 \right\}$$

---

## 3. Faculty Consultation Appointment State Machine

### 3.1 Appointment Lifecycle

Consultation reservations adhere to a strict state machine to prevent double booking and ensure students can track scheduled advisory slots:

```mermaid
stateDiagram-v2
    [*] --> BrowseDirectory: Filter by Name / Dept / Cabin
    BrowseDirectory --> SelectFaculty: Open Academic Profile
    SelectFaculty --> SlotSelection: Click "Book Consultation Slot"
    SlotSelection --> Confirmed: Select Window & Purpose
    Confirmed --> LocalPersistence: Commit to `universe_faculty_consultations`
    Confirmed --> AppointmentsTray: View in "My Appointments" Modal
    Confirmed --> Cancelled: Student Cancels Appointment
    Cancelled --> [*]
```

### 3.2 Cabin & Block Traversal Heuristics

Search queries are matched across multiple dimensions with normalized substring filtering:

$$\mathbb{I}_{\text{match}}(q, f) = \begin{cases} 
1 & \text{if } q \subseteq \text{norm}(f.\text{name}) \lor q \subseteq \text{norm}(f.\text{cabin}) \lor q \subseteq \text{norm}(f.\text{specialization}) \\
0 & \text{otherwise}
\end{cases}$$

---

## 4. Transit Safety SOS & Commute Route Priority

### 4.1 Route Favorite Prioritization Engine

To optimize daily transit lookups, route schedules are sorted using a multi-tier comparator giving immediate precedence to pinned routes:

$$\text{SortScore}(r) = w_{\text{fav}} \cdot \mathbb{I}[r.\text{id} \in \text{FavoriteRoutes}] + w_{\text{status}} \cdot \mathbb{I}[r.\text{status} = \text{"On Time"}]$$

Where $w_{\text{fav}} = 100$ and $w_{\text{status}} = 10$. Commuters' daily routes always surface at the top of the schedule grid.

### 4.2 Emergency SOS & Security Patrol Dispatch

The transit safety subsystem exposes a high-visibility modal connecting commuters to 24/7 verified security lines:

| Service Node | Direct Dispatch Hotline | Target Response SLA | Protocol Scope |
|---|---|---|---|
| **Main Security Control Room** | `+91 755 292 1000` | $< 3\text{ minutes}$ | Perimeter check-post, gate barriers & urgent distress |
| **Campus Health & Ambulance** | `+91 755 292 1008` | $< 2\text{ minutes}$ | Medical transit vehicle, on-call doctor & trauma aid |
| **Late-Night Safety Escort** | `+91 755 292 1012` | $< 5\text{ minutes}$ | Accompanied transit between academic blocks & hostels |

---

## 5. Performance & Fault-Tolerance Verification

- **Resilient Fallback**: Storage read/write calls are wrapped in `try-catch` blocks, ensuring zero page crashes in private browsing or iframe sandboxes where `window.localStorage` throws a `SecurityError`.
- **Zero DOM Regressions**: All interactive modal portals utilize high-contrast accessible dialog semantics (`role="dialog"`, `aria-modal="true"`).
- **Bundle Optimization**: Tree-shaken icon additions (`Siren`, `ShieldAlert`, `Star`, `Trash2`, `History`, `RotateCcw`) maintain strict compliance with production bundle limits.
