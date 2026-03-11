# BudgetByte

**A visual expense analytics dashboard engineered for students who need clarity, not complexity.**

---

## Project Overview

BudgetByte is a client-side financial analytics dashboard that transforms raw expense data into immediate visual insight. It was designed around a single observation: traditional personal finance tools carry far too much friction for students. They demand accounts, logins, bank integrations, and onboarding flows before a user can do the simplest thing — understand where their money went.

BudgetByte removes all of that. A student opens the app, logs an expense, and instantly sees their spending distribution visualized. There is no authentication, no backend database, and no onboarding. The entire system runs locally in the browser, persists data to `localStorage`, and performs all analytics computations on the client.

The result is a tool that feels closer to a calculator than a banking app — fast, immediate, and zero-friction.

---

## Problem Statement

Students manage irregular, fragmented income. They receive money from part-time jobs, parents, or scholarships at unpredictable intervals, and they spend across categories that shift week to week — food, rent, textbooks, entertainment.

Existing finance tools are designed for adults with stable incomes, recurring bills, and bank-linked accounts. These tools solve problems students don't have while ignoring the one they do: **"Where is my money actually going right now?"**

BudgetByte answers that question with a single screen.

---

## Product Philosophy

Four principles governed every design and engineering decision:

**Fast** — The app must load instantly and respond to interaction without perceptible delay. No spinners, no loading states for core functionality. State mutations reflect in the UI within milliseconds.

**Minimal Friction** — Zero authentication. Zero onboarding. A student should go from opening the app to logging their first expense in under three seconds. Category selection is a single tap, amount entry is a single field, and submission is a single button.

**Visually Informative** — Numbers alone don't communicate spending behavior. A donut chart showing 70% rent allocation communicates urgency in a way that a table of transactions never will. Every UI surface is designed to make spending patterns legible at a glance.

**Local-First** — All data lives on the user's device. All computation happens in the browser. The only external dependency is a lightweight currency exchange API, and even that is called once and cached. This eliminates backend infrastructure, reduces latency, and respects student privacy.

---

## System Architecture

### Architectural Style

BudgetByte follows a **Client-Side Domain Architecture with Modular State Management**. This is a deliberate choice — not a default.

The system was designed for a domain where:
- Data volumes are small (dozens to hundreds of expense records)
- Computation is lightweight (aggregation, percentage calculation, string generation)
- Persistence requirements are minimal (no multi-device sync, no collaborative editing)
- Privacy matters (students shouldn't need to send financial data to a server)

Under these constraints, a server-side architecture would introduce complexity (deployment, hosting, database management, API security) without solving any actual problem. The client-side approach eliminates that entire surface area.

### Architecture Layers

The system is composed of four distinct layers, each with clear responsibilities and boundaries:

```
┌─────────────────────────────────────────────────────────┐
│                      UI Layer                           │
│  ExpenseForm · TotalSpentCard · CategoryChart           │
│  TransactionList · SpendingInsightCard · Footer         │
├─────────────────────────────────────────────────────────┤
│                 State Management Layer                  │
│           Zustand Store + localStorage                  │
│     expenses · rates · currency · derived state         │
├─────────────────────────────────────────────────────────┤
│                   Analytics Layer                       │
│          Insight Engine · Currency Converter             │
│       Category Aggregation · Percentage Analysis        │
├─────────────────────────────────────────────────────────┤
│              External Service Integration               │
│           Frankfurter Exchange Rate API                  │
│             (fetched once, cached in state)              │
└─────────────────────────────────────────────────────────┘
```

**UI Layer** — Composed of independent, self-contained dashboard modules. Each component subscribes only to the specific slice of state it needs. This eliminates unnecessary re-renders and keeps each module independently testable.

**State Management Layer** — A single Zustand store acts as the central source of truth. It manages raw expense records, currency preferences, exchange rates, and exposes derived analytics through computed selectors. State is persisted to `localStorage` via Zustand's `persist` middleware, enabling instant reload without authentication.

**Analytics Layer** — Pure functions that transform raw expense data into insights. This includes category aggregation, percentage distribution calculation, currency conversion, and the rule-based insight engine. These functions are stateless and deterministic — given the same inputs, they always produce the same outputs.

**External Service Integration** — The Frankfurter API provides real-time exchange rates. Rather than calling the API for every conversion, the system fetches rates once per session and performs all subsequent conversions client-side. This reduces API calls from O(n) to O(1) and eliminates rate-limit concerns.

---

## High Level Design

### Data Model

The core data structure is intentionally minimal:

```typescript
type Category = "Food" | "Rent" | "Books" | "Fun" | "Others";

interface Expense {
  id: string;
  amount: number;
  category: Category;
  note?: string;
  date: string;
  originalCurrency: string;
}
```

The `Category` type is a discriminated union rather than a free-form string. This ensures compile-time safety — it is impossible to create an expense with an unsupported category. Adding a new category requires updating the type definition, which forces the developer to handle the new case in every switch statement and icon mapping across the codebase. TypeScript guides correctness.

Each expense stores its `originalCurrency` alongside the `amount`. This is a critical design decision: amounts are stored in their entry currency rather than being converted at write time. This preserves fidelity — if exchange rates change, the original data remains accurate. Conversion happens at read time, using the latest available rates.

### State Architecture

The Zustand store manages both raw data and derived computations:

```
Raw State:
  expenses[]           — Ordered list of all logged expenses
  baseCurrency         — User's selected display currency (default: INR)
  rates{}              — Cached exchange rate map
  ratesLastFetched     — Timestamp for cache invalidation

Derived State:
  getCategoryTotals()  — Aggregated spending per category, converted to base currency

Transient State:
  hoveredCategory      — Currently highlighted category (for chart-list sync)
  lastAddedExpense     — Most recent expense (for undo functionality)
```

The separation between raw and derived state is intentional. `getCategoryTotals()` is a computed selector, not a stored value. This means it always reflects the current state of `expenses`, `baseCurrency`, and `rates` without requiring manual synchronization. There is zero risk of stale analytics data.

### Currency Conversion Strategy

The system implements a **fetch-once, convert-everywhere** pattern:

1. On load, the app fetches the current exchange rate table relative to the user's base currency from the Frankfurter API.
2. Rates are stored in state as a flat `Record<string, number>` map.
3. Every component that displays a monetary value converts it on the fly using a pure utility function.

This means changing the base currency triggers an automatic re-render of every monetary display across the dashboard — the hero metric, chart tooltips, transaction amounts, and insight calculations all update simultaneously from a single state change.

---

## Low Level Design

### Centralized State Pattern

All application data flows through a single Zustand store. This was chosen over React Context for performance reasons — Zustand supports selector-based subscriptions, meaning a component only re-renders when the specific slice of state it subscribes to changes. With Context, any state change triggers a re-render of every consumer.

This matters in a dashboard with six independently reactive components. Without selector-based subscriptions, hovering over a chart slice (which updates `hoveredCategory`) would re-render the expense form, the insight card, and the total — none of which depend on hover state.

### Derived Analytics Pattern

Rather than pre-computing and storing analytics results, the system derives them on demand:

```
expenses[] + rates{} + baseCurrency → getCategoryTotals() → generateInsight()
```

This pipeline ensures that analytics are always consistent with the underlying data. Adding or removing an expense, changing the currency, or receiving updated exchange rates all flow naturally through the same computation path. There is no cache invalidation logic because there is no cache — just a function that reads current state.

### Component Isolation Pattern

Each dashboard module is self-contained:

| Component | Subscribes To | Renders |
|---|---|---|
| `ExpenseForm` | `addExpense`, `baseCurrency` | Input fields, category chips |
| `TotalSpentCard` | `expenses`, `rates`, `baseCurrency` | Animated hero metric |
| `CategoryChart` | `expenses`, `rates`, `baseCurrency`, `hoveredCategory` | Donut chart with interactive legend |
| `TransactionList` | `expenses`, `rates`, `baseCurrency`, `hoveredCategory` | Scrollable feed with undo |
| `SpendingInsightCard` | `expenses`, `getCategoryTotals` | AI-style insight text |

No component passes data to another through props. All communication happens through the shared store. This means components can be reordered, removed, or duplicated without affecting sibling behavior.

### Chart-List Synchronization

The `CategoryChart` and `TransactionList` components share a `hoveredCategory` state in the store. When a user hovers over a chart slice, the corresponding transactions in the list are highlighted — and vice versa. When the user hovers over a transaction row, the associated chart slice scales up while non-matching slices dim.

This bidirectional synchronization is achieved through a single shared state value rather than event callbacks, keeping the communication channel clean and debuggable.

---

## Data Flow Walkthrough

A complete lifecycle of a single expense entry:

```
User selects "Food" category chip
  → ExpenseForm updates local component state

User types "250" in amount field
  → ExpenseForm updates local component state

User clicks "Quick Log"
  → ExpenseForm calls store.addExpense({ amount: 250, category: "Food", originalCurrency: "INR", date: now })
  → Zustand generates UUID, prepends to expenses[], sets lastAddedExpense
  → localStorage automatically persists the updated state

  → TotalSpentCard re-renders:
      - Reads expenses[], converts each amount to baseCurrency
      - useSpring animates the hero metric from old total to new total

  → CategoryChart re-renders:
      - Aggregates expenses by category
      - Recalculates donut chart slices with animation

  → TransactionList re-renders:
      - New entry slides in with y-axis spring animation
      - Framer Motion AnimatePresence handles enter/exit transitions

  → SpendingInsightCard re-renders:
      - getCategoryTotals() recomputes category sums
      - generateInsight() evaluates rules against new percentages
      - Insight text fades in with motion transition

  → Sonner toast appears with "Undo" action
      - If user clicks Undo → undoLastExpense() removes the entry
      - All components re-render with the reverted state
```

Every step in this flow is reactive and automatic. The developer does not manually trigger re-renders or invalidate caches. The architecture guarantees consistency by design.

---

## Insight Engine Logic

The insight engine (`lib/insightEngine.ts`) is a deterministic rule evaluator. It receives category totals, computes percentage distributions, and returns the first matching insight string.

The evaluation cascade:

```
1. No expenses logged → "Log an expense to generate insights."

2. Dominant category > 60%
   → Rent-specific: "Rent is consuming most of your budget."
   → Generic: "You spent X% of your budget on {category}. Consider balancing."

3. Largest category > 40%
   → Food-specific: "Food spending is relatively high this week."
   → Generic: "{category} is currently your largest expense category."

4. Largest category < 25%
   → "Your spending is evenly distributed across categories."

5. Fun spending < 5%
   → "You haven't spent much on fun recently."

6. Default fallback
   → "Your spending looks balanced this week."
```

The rules are ordered by severity. The engine exits at the first match, ensuring only the most relevant insight is surfaced. This creates the perception of intelligent analysis while maintaining complete determinism — no external AI API, no network dependency, no unpredictable outputs.

Category-specific rules (Rent, Food, Fun) demonstrate domain awareness. A generic finance tool wouldn't know that 60% rent is alarming for a student. BudgetByte does.

---

## Technology Stack Rationale

| Technology | Role | Why This Over Alternatives |
|---|---|---|
| **Next.js** | Application framework | Optimized React rendering, file-system routing, API routes for the exchange rate proxy, seamless Vercel deployment |
| **TypeScript** | Type safety | Financial data demands strict contracts. A `number` where a `string` is expected causes silent bugs. TypeScript catches these at compile time |
| **TailwindCSS** | Styling | Atomic utility classes enable rapid UI iteration. Design tokens are co-located with components rather than scattered across CSS files |
| **Zustand** | State management | Minimal boilerplate, selector-based subscriptions for efficient re-renders, built-in `persist` middleware for localStorage. Chosen over Redux (too heavy) and React Context (re-render performance) |
| **Recharts** | Data visualization | Declarative, composable, React-native charting. Supports responsive containers, animated transitions, and custom tooltips without dropping into D3 |
| **Framer Motion** | Micro-interactions | Spring-based animations for the hero metric ticker, staggered layout reveals, hover interactions, and list entry/exit transitions. Declarative API keeps animation logic readable |
| **Sonner** | Toast notifications | Lightweight, headless toast system. Used for the undo pipeline — expenses can be reverted within seconds of logging |
| **Frankfurter API** | Exchange rates | Free, reliable, no API key required. Returns rates relative to any base currency, enabling the fetch-once-convert-everywhere pattern |

---

## Human + AI Development Model

BudgetByte was developed through a deliberate Human-AI collaborative workflow.

### Human Architect Role

The human architect was responsible for:

- **Product Vision** — Defining BudgetByte as a student-first, visual-first analytics tool rather than a generic expense tracker
- **UX Philosophy** — Establishing the zero-friction, local-first interaction model
- **Architectural Strategy** — Choosing client-side domain architecture, selecting Zustand over heavier alternatives, designing the fetch-once conversion pattern
- **Design Language** — Directing the evolution from light Apple-inspired aesthetics to the final dark glassmorphism system with ambient lighting
- **Feature Prioritization** — Sequencing phases: core functionality → visual refinement → glass UI → insight engine → category extension

### AI Accelerator Role

AI tooling was used to accelerate:

- **Implementation Velocity** — Translating architectural decisions into working code across multiple files simultaneously
- **Pattern Application** — Consistently applying the glass-card styling system, Framer Motion variants, and Zustand subscription patterns across all components
- **Iteration Speed** — Rapidly prototyping UI variations (light theme → dark theme → glassmorphism) based on human design direction
- **Quality Assurance** — Automated browser verification of UI states, interaction flows, and responsive behavior

This model preserves human ownership of *what* to build and *why*, while using AI to accelerate *how* it gets built. The architecture reflects human judgment. The implementation speed reflects AI capability.

---

## Future Improvements

**Budget Targets** — Allow users to set monthly category-level spending limits. The insight engine would then compare actual spending against targets, generating warnings like "You've used 85% of your Food budget with 12 days remaining."

**Temporal Analytics** — Weekly and monthly trend charts showing spending velocity over time. This transforms BudgetByte from a snapshot tool into a trajectory tool — students could see if their spending is accelerating or decelerating.

**Export & Sharing** — CSV/PDF export of expense data for students who need to report spending to parents or financial aid offices. The local-first design means this requires no server — export runs entirely in the browser.

**Recurring Expenses** — Mark an expense as recurring (e.g., monthly rent) to auto-generate entries. This reduces daily friction for fixed costs while preserving manual control for variable spending.

**PWA Support** — Convert the application to a Progressive Web App for offline access and home screen installation. The architecture already supports this — localStorage persistence and client-side computation mean no network is required for core functionality.

---

<p align="center">
  <sub>Designed by Likhith · Implemented with vibe · Programmed with TypeScript & Next.js · Built as a task for IncuxAI Internship</sub>
</p>
