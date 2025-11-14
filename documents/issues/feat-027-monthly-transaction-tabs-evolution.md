# Feature #026: Monthly Transaction Tabs with Evolution Tracking

**Status:** 📋 Planned
**Priority:** P1 (High-value UX improvement)
**Created:** 2025-10-17

---

## 1. FEATURE OVERVIEW

**Feature Name:** Monthly Transaction Tabs with Evolution Tracking

**Description:** Display transactions organized by month in tabs, showing monthly evolution and financial trends.

**Business Value:**
- Users can quickly navigate between months to review spending patterns
- Visualize month-over-month financial evolution
- Identify trends and anomalies in specific periods
- Improve financial planning through historical comparison

**Key Metrics:**
- Time to find transactions reduced by 60%
- User engagement with historical data increased
- Monthly budget adherence tracking improved

**Target User Personas:**
- Active financial planners reviewing monthly spending
- Users reconciling bank statements
- Budget-conscious individuals tracking monthly progress

---

## 2. USER STORIES

### Primary Stories
1. **As a user**, I want to see my transactions organized by month in tabs, so that I can quickly navigate to a specific time period
2. **As a user**, I want to see the current month selected by default, so that I immediately see my recent activity
3. **As a user**, I want to see summary metrics for each month (total income, expenses, balance), so that I can compare months at a glance
4. **As a user**, I want to see visual indicators of month-over-month changes, so that I can spot trends quickly
5. **As a user**, I want the dashboard to show monthly evolution charts, so that I can visualize my financial trajectory

### Edge Cases
6. **As a user**, I want to see months with no transactions marked clearly, so that I know there's no missing data
7. **As a user**, I want to navigate to future months for planned transactions, so that I can review upcoming commitments
8. **As a new user**, I want to see helpful messaging when I have no transaction history, so that I understand how to get started

---

## 3. ACCEPTANCE CRITERIA

### Transaction Page Tabs
- **Given** I have transactions across multiple months, **When** I visit the transactions page, **Then** I see tabs for each month with transaction data
- **Given** I'm on the transactions page, **When** the page loads, **Then** the current month tab is selected by default
- **Given** I click on a different month tab, **When** the tab loads, **Then** I see only transactions from that specific month
- **Given** I'm viewing a month tab, **When** I look at the tab label, **Then** I see the month name, year, and transaction count
- **Given** a month has no transactions, **When** I view that month's tab, **Then** I see "No transactions" message with helpful context

### Monthly Summary Metrics
- **Given** I'm viewing a month tab, **When** I look at the summary section, **Then** I see total income, total expenses, and net balance for that month
- **Given** I'm viewing a month after my first month, **When** I see the summary, **Then** I see percentage changes vs previous month with up/down indicators
- **Given** I'm viewing my first month of data, **When** I see the summary, **Then** percentage changes are hidden (no previous month to compare)

### Dashboard Evolution View
- **Given** I have 3+ months of data, **When** I visit the dashboard, **Then** I see a line chart showing monthly income/expense evolution
- **Given** I'm viewing the evolution chart, **When** I hover over a data point, **Then** I see detailed breakdown for that month
- **Given** I click on a month in the chart, **When** the interaction completes, **Then** I'm navigated to that month's transaction tab

### Performance
- **Given** I have 1000+ transactions across 12 months, **When** I switch between month tabs, **Then** the transition completes in <200ms
- **Given** I'm on mobile, **When** I swipe between month tabs, **Then** the gesture is smooth and responsive

---

## 4. DEPENDENCIES & CONSTRAINTS

### Technical Dependencies
- Existing transaction listing API (`GET /transactions`)
- Date filtering already implemented in backend
- Dashboard service for aggregation logic
- UI components: Tabs, Cards, Charts (existing or new)

### Feature Dependencies
- Transaction data must exist (import or manual entry)
- Date fields must be accurate and consistent
- Categories must be properly assigned for meaningful insights

### Constraints
- Must work with existing MongoDB transaction schema
- Must maintain current filter functionality (categories, accounts, search)
- Must be performant with large datasets (1000+ transactions)
- Mobile-first responsive design required

### Security/Compliance
- No new permissions required
- User can only see their own transactions (existing auth)

---

## 5. OUT OF SCOPE

- **NOT** implementing custom date range selection (use existing filters)
- **NOT** adding year-over-year comparison (future iteration)
- **NOT** exporting monthly reports (separate feature)
- **NOT** budgeting features within tabs (planning module handles this)
- **NOT** multi-currency support in evolution charts
- **NOT** predictive analytics or forecasting

---

## 6. SUCCESS METRICS

### Quantifiable KPIs
- **Usage:** 70%+ of active users interact with month tabs within first week
- **Engagement:** Average session time increases by 30%
- **Navigation:** Users view 3+ different months per session on average
- **Performance:** Tab switching <200ms for 95th percentile

### User Behavior Changes
- Reduced reliance on date filters (tabs replace manual date selection)
- Increased discovery of older transactions
- More frequent dashboard visits to check evolution trends

---

## 7. TECHNICAL CONSIDERATIONS

### Affected Packages/Modules
- `packages/web/src/pages/TransactionsPage.tsx` - Main tab implementation
- `packages/web/src/pages/DashboardPage.tsx` - Evolution charts
- `packages/web/src/modules/transactions/components/` - New MonthlyTabs component
- `packages/api/src/services/transaction.service.ts` - Monthly aggregation logic
- `packages/api/src/services/dashboard.service.ts` - Evolution data endpoints

### Database Schema Changes
**None required** - using existing transaction schema with date-based queries

### API Contracts Required

#### New Endpoint: GET /transactions/monthly-summary
```typescript
type MonthlyTransactionSummary = {
  month: string; // "2025-01" format
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  transactionCount: number;
  categoryBreakdown: { category: string; total: number }[];
  vsLastMonth?: {
    incomeChange: number; // percentage
    expenseChange: number;
    balanceChange: number;
  };
};
```

#### New Endpoint: GET /dashboard/evolution
```typescript
type MonthlyEvolution = {
  months: string[]; // ["2024-10", "2024-11", "2024-12"]
  income: number[];
  expenses: number[];
  balance: number[];
};
```

### Third-Party Integrations
- Chart library: Consider recharts or visx for evolution visualization
- No new external APIs required

---

## 8. UI/UX REQUIREMENTS

### Key User Flows

**Flow 1: View Current Month Transactions**
1. User navigates to Transactions page
2. Current month tab auto-selected
3. Transactions listed with summary metrics visible
4. User scrolls to review recent activity

**Flow 2: Compare Previous Month**
1. User on current month tab
2. Clicks previous month tab
3. Summary shows comparison vs even earlier month
4. User identifies spending increase in specific category

**Flow 3: Dashboard Evolution Analysis**
1. User visits Dashboard
2. Sees 6-month evolution chart
3. Hovers over spike in expenses (e.g., December)
4. Clicks on December data point
5. Navigated to December transactions tab with context

### Mobile vs Desktop Considerations

**Desktop:**
- Horizontal tab layout with 6-12 visible months
- Summary metrics displayed as cards above transaction list
- Evolution chart uses full width with interactive tooltips

**Mobile:**
- Scrollable horizontal month tabs (swipeable)
- Collapsed summary metrics (tap to expand)
- Simplified chart with touch-optimized tooltips
- Consider bottom sheet for month selection

### Accessibility Requirements
- Keyboard navigation between tabs (arrow keys)
- Screen reader announcements for tab changes
- ARIA labels for summary metrics and chart data points
- High contrast mode support for trend indicators (↑↓)
- Focus management when switching tabs

---

## 9. TEST SCENARIOS

### PRIORITY 1: Happy Path Flows

#### Scenario 1: First-Time User Experience
**Given:** New user with no transactions
**When:** User navigates to Transactions page
**Then:**
- See empty state message: "No transactions yet. Import data or add your first transaction."
- See current month tab selected by default
- No summary metrics displayed
- CTA buttons visible: "Import Data" and "Add Transaction"

#### Scenario 2: Current Month Default Selection
**Given:** User has transactions in current month (January 2025) and previous months
**When:** User lands on Transactions page
**Then:**
- January 2025 tab is auto-selected
- January transactions displayed
- Summary shows: Total Income, Total Expenses, Net Balance
- Month-over-month comparison displayed vs December 2024

#### Scenario 3: Navigate Between Months
**Given:** User on Transactions page with data from Oct-Dec 2024
**When:** User clicks "November 2024" tab
**Then:**
- Tab switches to November
- Only November transactions visible
- Summary updates to November metrics
- Comparison shows vs October 2024 (e.g., "+12% expenses")
- URL updates to reflect selected month (optional)

#### Scenario 4: Dashboard Evolution Chart
**Given:** User has 6 months of transaction data
**When:** User visits Dashboard
**Then:**
- Line chart displays 6 months of income/expense trends
- X-axis shows month labels (Aug, Sep, Oct, Nov, Dec, Jan)
- Y-axis shows monetary values
- Two lines: Income (green), Expenses (red)
- Net balance shown as area between lines or separate line

#### Scenario 5: Chart Interaction → Navigation
**Given:** User viewing evolution chart on Dashboard
**When:** User clicks on "November" data point
**Then:**
- Navigated to Transactions page
- November 2024 tab auto-selected
- Transactions list filtered to November
- Smooth transition with loading state if needed

### PRIORITY 2: Edge Cases

#### Scenario 6: Month with No Transactions
**Given:** User has transactions in Jan 2025 and Mar 2025, but not Feb 2025
**When:** User clicks "February 2025" tab
**Then:**
- Tab switches successfully
- Empty state: "No transactions in February 2025"
- Summary shows: Income: R$0, Expenses: R$0, Balance: R$0
- No comparison metrics (or "0% change")

#### Scenario 7: Future Month Selection
**Given:** Current date is January 15, 2025
**When:** User clicks "February 2025" tab
**Then:**
- Tab switches to February
- Shows planned/scheduled transactions (if any)
- Summary includes only future transactions
- Visual indicator: "Future Month" badge or color

#### Scenario 8: First Month (No Previous Comparison)
**Given:** User's first month with data is October 2024
**When:** User views October 2024 tab
**Then:**
- Summary displays totals normally
- Comparison section hidden OR shows "First month - no comparison"
- No percentage change indicators

#### Scenario 9: Large Dataset Performance
**Given:** User has 2000 transactions across 24 months
**When:** User switches from "Jan 2025" to "Jan 2024" tab
**Then:**
- Tab switch completes in <200ms
- Transactions load progressively (pagination or virtual scroll)
- No UI freezing or janky animations
- Loading skeleton shown if query takes >100ms

#### Scenario 10: Mobile Swipe Gesture
**Given:** User on mobile viewing October 2024 transactions
**When:** User swipes left on transaction list
**Then:**
- Tabs scroll to reveal November 2024
- Option 1: Auto-switch to November tab
- Option 2: Manual tap required after scroll
- Smooth animation, no accidental deletions

#### Scenario 11: Month with Mixed Transaction Types
**Given:** November has: 10 income, 50 expenses, 5 transfers
**When:** User views November tab summary
**Then:**
- Income total: Sum of income transactions only
- Expenses total: Sum of expense transactions only
- Transfers: Shown separately OR excluded from totals (define logic)
- Balance calculated correctly

### PRIORITY 3: Error Conditions

#### Scenario 12: API Failure on Tab Switch
**Given:** User clicks "December 2024" tab
**When:** API request fails (500 error)
**Then:**
- Error toast: "Failed to load December transactions. Retry?"
- Tab remains on previous month
- Retry button triggers new API call
- Fallback to cached data if available

#### Scenario 13: Network Timeout on Dashboard Chart
**Given:** User navigates to Dashboard
**When:** Evolution data request times out (>5s)
**Then:**
- Loading skeleton replaced by error state
- Message: "Unable to load evolution chart"
- Retry button available
- Rest of dashboard still functional

#### Scenario 14: Invalid Date Range
**Given:** User somehow triggers query for "2025-13" (invalid month)
**When:** Backend receives malformed request
**Then:**
- Backend returns 400 Bad Request
- Frontend shows: "Invalid date selected"
- Auto-redirect to current month tab
- Error logged for monitoring

#### Scenario 15: Concurrent Tab Switching
**Given:** User rapidly clicks multiple month tabs
**When:** Clicking Jan → Feb → Mar in <1 second
**Then:**
- Only final selection (March) triggers data load
- Debounce mechanism prevents race conditions
- No stale data displayed from earlier clicks
- Smooth UX without flickering

### PRIORITY 4: Performance Scenarios

#### Scenario 16: Initial Page Load with 12 Months
**Given:** User has transactions in all 12 months of 2024
**When:** Transactions page loads
**Then:**
- All 12 month tabs render in <500ms
- Only current month data fetched initially
- Other months load on-demand (lazy loading)
- Tab labels show transaction counts without full data load

#### Scenario 17: Dashboard Chart with 24 Months
**Given:** User has 2 years of transaction history
**When:** Dashboard loads evolution chart
**Then:**
- Chart displays last 12 months by default
- Option to expand to 24 months
- Data aggregation happens server-side
- Chart renders in <1 second even with 24 data points

#### Scenario 18: Memory Leak Prevention
**Given:** User switches between 20 different month tabs in one session
**When:** Monitoring memory usage
**Then:**
- No memory leaks from unmounted components
- Old month data cleared from cache appropriately
- Browser memory usage stable over time

### PRIORITY 5: Security Considerations

#### Scenario 19: User Isolation
**Given:** User A and User B both have transactions in January 2025
**When:** User A views January tab
**Then:**
- Only User A's transactions visible
- API enforces user ID filtering
- No data leakage in cached responses
- JWT/session validation on every request

#### Scenario 20: SQL Injection in Date Filter
**Given:** Malicious user manipulates month parameter
**When:** Sending `?month=2025-01'; DROP TABLE transactions--`
**Then:**
- Backend rejects malformed input (TypeBox validation)
- Returns 400 Bad Request
- No database query executed
- Attack attempt logged

---

## 10. TECHNICAL IMPLEMENTATION PLAN

### Phase 1: Backend API Enhancements

#### Task 1.1: Monthly Summary Endpoint
**File:** `packages/api/src/services/transaction.service.ts`

**Implementation:**
```typescript
async getMonthlyTransactionSummary(
  userId: string,
  month: string // "2025-01"
): Promise<MonthlyTransactionSummary>
```

**Logic:**
1. Validate month format (YYYY-MM)
2. Query transactions for user + month range
3. Aggregate:
   - Total income (tipo: 'receita')
   - Total expenses (tipo: 'despesa')
   - Net balance (income - expenses)
   - Transaction count
   - Category breakdown using existing categorization
4. Fetch previous month summary for comparison
5. Calculate percentage changes
6. Return typed response

**Reuse Existing:**
- `TransacaoModel.find()` with date range filter
- Existing aggregation pipeline patterns from dashboard service
- Category grouping logic

#### Task 1.2: Evolution Data Endpoint
**File:** `packages/api/src/services/dashboard.service.ts`

**Implementation:**
```typescript
async getMonthlyEvolution(
  userId: string,
  monthCount: number = 6
): Promise<MonthlyEvolution>
```

**Logic:**
1. Calculate date range (last N months from current)
2. Group transactions by month using MongoDB aggregation
3. For each month, calculate income/expenses/balance
4. Return arrays aligned by month index
5. Cache results (5 min TTL) - consider Redis

**Reuse Existing:**
- Dashboard aggregation patterns from `dashboard.service.ts:getDashboardMetrics`
- Date utility functions for month calculations

#### Task 1.3: API Route Registration
**File:** `packages/api/src/routes/transaction.routes.ts`

**New Routes:**
- `GET /transactions/monthly-summary?month=2025-01`
- `GET /transactions/months` (list available months with counts)

**File:** `packages/api/src/routes/dashboard.routes.ts`
- `GET /dashboard/evolution?months=6`

**Validation:** Use TypeBox schemas for query params

---

### Phase 2: Frontend - Transaction Page Tabs

#### Task 2.1: Monthly Tabs Component
**New File:** `packages/web/src/modules/transactions/components/MonthlyTabs.tsx`

**Component Structure:**
```typescript
type MonthTab = {
  month: string; // "2025-01"
  label: string; // "January 2025"
  transactionCount: number;
  isActive: boolean;
  isCurrent: boolean;
  isFuture: boolean;
};

export function MonthlyTabs({
  onMonthChange
}: {
  onMonthChange: (month: string) => void
})
```

**Implementation:**
1. Generate month tabs (current - 11 months, current, current + 2 months)
2. Fetch transaction counts per month (new API endpoint)
3. Render horizontal scrollable tab list
4. Highlight current month
5. Handle click → call `onMonthChange`
6. Keyboard navigation (arrow keys)

**Styling:**
- Mobile: Horizontal scroll, swipeable
- Desktop: Fixed width tabs, show 6-8 at once, scroll arrows
- Active state: Bottom border + bold text
- Future months: Lighter color

**Reuse Existing:**
- Tab styling patterns from existing UI
- Date formatting utilities

#### Task 2.2: Monthly Summary Card
**New File:** `packages/web/src/modules/transactions/components/MonthlySummary.tsx`

**Component:**
```typescript
export function MonthlySummary({
  summary: MonthlyTransactionSummary
})
```

**Display:**
- Three metric cards: Income, Expenses, Balance
- Comparison badges (↑ +12%, ↓ -5%)
- Color coding: green (income/positive), red (expenses/negative)
- Responsive grid layout

**Reuse Existing:**
- Card component from UI package
- Metric display patterns from dashboard

#### Task 2.3: Update TransactionsPage
**File:** `packages/web/src/pages/TransactionsPage.tsx`

**Changes:**
1. Add state: `selectedMonth` (default: current month)
2. Render `<MonthlyTabs onMonthChange={setSelectedMonth} />`
3. Render `<MonthlySummary />` (fetch data via API)
4. Update `<TransactionList />` to filter by `selectedMonth`
5. Modify API call to include month param: `GET /transactions?month=2025-01`

**Existing Filters:**
- Keep category, account, search filters
- Combine with month filter (AND logic)

**Performance:**
- Debounce month changes (200ms)
- Cache summaries in React Query (5 min)
- Prefetch adjacent months on hover

---

### Phase 3: Dashboard Evolution Chart

#### Task 3.1: Evolution Chart Component
**New File:** `packages/web/src/modules/dashboard/components/EvolutionChart.tsx`

**Implementation:**
- Use `recharts` (if already in deps) or `visx`
- Line chart: Income (green), Expenses (red)
- Optional: Area chart for balance
- X-axis: Month labels
- Y-axis: Currency formatted
- Tooltip: Detailed breakdown on hover
- Click handler: Navigate to month's transactions

**Data Fetching:**
- React Query: `useEvolutionData()`
- Fetch from `GET /dashboard/evolution`
- Cache for 10 minutes

**Responsive:**
- Desktop: Full width, 600px height
- Mobile: Full width, 300px height, simplified legend

#### Task 3.2: Update DashboardPage
**File:** `packages/web/src/pages/DashboardPage.tsx`

**Changes:**
1. Add `<EvolutionChart />` below existing metrics
2. Handle click → navigate to `/transactions?month=YYYY-MM`
3. Ensure chart updates when new transactions added

**Layout:**
- Place in new section: "Monthly Evolution"
- Full-width card container
- Optional: Toggle between 6/12 month views

---

### Phase 4: Testing

#### Task 4.1: Unit Tests

**API Tests:**
- `packages/api/src/services/__tests__/transaction.service.spec.ts`
  - `getMonthlyTransactionSummary` with various months
  - Edge case: First month (no previous comparison)
  - Edge case: Month with no transactions
  - Percentage calculation accuracy

- `packages/api/src/services/__tests__/dashboard.service.spec.ts`
  - `getMonthlyEvolution` with different month counts
  - Data alignment across months

**Component Tests:**
- `packages/web/src/modules/transactions/components/__tests__/MonthlyTabs.spec.tsx`
  - Renders correct number of tabs
  - Current month selected by default
  - Click handler called with correct month
  - Keyboard navigation works

- `packages/web/src/modules/transactions/components/__tests__/MonthlySummary.spec.tsx`
  - Displays metrics correctly
  - Comparison indicators shown when available
  - First month: No comparison displayed

#### Task 4.2: Integration Tests
**File:** `packages/api/test/transactions.spec.ts`

**Scenarios:**
1. Create transactions across 3 months
2. Call `GET /transactions/monthly-summary?month=2024-11`
3. Verify response structure and calculations
4. Verify comparison vs October

**File:** `packages/api/test/dashboard.spec.ts`
1. Create 6 months of transactions
2. Call `GET /dashboard/evolution?months=6`
3. Verify array lengths match
4. Verify income/expense totals per month

#### Task 4.3: E2E Tests (Optional - Manual Priority)
**Using Playwright:**
1. Seed database with 12 months of transactions
2. Navigate to `/transactions`
3. Verify current month selected
4. Click previous month tab
5. Verify URL updates (if implemented)
6. Verify transaction list updates
7. Navigate to `/dashboard`
8. Click on chart data point
9. Verify redirected to correct month

---

### Phase 5: Performance Optimization

#### Task 5.1: Database Indexes
**File:** `packages/api/src/models/transacao.model.ts`

**Add Compound Index:**
```typescript
schema.index({ userId: 1, data: -1 }); // For month range queries
```

**Verify existing indexes cover:**
- `userId + data` for filtering
- `userId + categoria` for category breakdown

#### Task 5.2: API Response Caching
**Implementation:**
- Add Redis caching layer (optional, if not already present)
- Cache keys: `monthly-summary:${userId}:${month}` (TTL: 5 min)
- Cache keys: `evolution:${userId}:${monthCount}` (TTL: 10 min)
- Invalidate on new transaction creation

**Fallback:** In-memory Map cache if Redis not available

#### Task 5.3: Frontend Optimizations
- React Query caching for API responses
- Prefetch adjacent months on tab hover
- Virtual scrolling for transaction list (if >100 transactions/month)
- Debounce month selection changes
- Lazy load chart library (code splitting)

---

### Phase 6: Polish & Accessibility

#### Task 6.1: Accessibility
- ARIA labels on tabs: `aria-label="January 2025, 45 transactions"`
- Keyboard nav: Tab/Shift+Tab, Arrow keys for month selection
- Screen reader announcements on month change
- Focus management: Focus first transaction on tab change
- High contrast mode support for trend indicators

#### Task 6.2: Mobile UX
- Swipeable tabs (consider `react-swipeable`)
- Bottom sheet for month picker (alternative to tabs on small screens)
- Collapsible summary metrics
- Touch-optimized chart (larger hit areas)

#### Task 6.3: Empty States
- No transactions overall: "Get started" CTA
- No transactions in month: "No activity in [Month]"
- No evolution data (new user): "Add more months of data to see trends"

---

## 11. IMPLEMENTATION ORDER

### Sprint 1: Backend Foundation (3-5 days)
1. Task 1.1: Monthly summary endpoint
2. Task 1.2: Evolution endpoint
3. Task 1.3: Route registration
4. Task 4.1: API unit tests
5. Task 4.2: Integration tests
6. Task 5.1: Database indexes

### Sprint 2: Transaction Page (3-5 days)
1. Task 2.1: MonthlyTabs component
2. Task 2.2: MonthlySummary component
3. Task 2.3: Update TransactionsPage
4. Task 4.1: Component unit tests
5. Task 6.1: Accessibility basics

### Sprint 3: Dashboard & Polish (2-3 days)
1. Task 3.1: EvolutionChart component
2. Task 3.2: Update DashboardPage
3. Task 5.2: API caching
4. Task 5.3: Frontend optimizations
5. Task 6.2: Mobile UX
6. Task 6.3: Empty states

### Sprint 4: Testing & Launch (1-2 days)
1. Task 4.3: E2E tests (manual)
2. Performance testing with large datasets
3. Cross-browser testing
4. Bug fixes and refinements

---

## 12. RISKS & MITIGATIONS

### Risk 1: Performance with Large Datasets
**Mitigation:**
- Server-side aggregation (MongoDB pipelines)
- Database indexes on userId + date
- Pagination for transaction lists
- API response caching
- Virtual scrolling on frontend

### Risk 2: Month Calculation Edge Cases
**Mitigation:**
- Use `date-fns` for reliable date math
- Timezone consistency (store UTC, display local)
- Unit tests for boundary months (Jan→Dec, Dec→Jan)

### Risk 3: Mobile Tab Overflow
**Mitigation:**
- Horizontal scroll with visual indicators
- Consider dropdown selector as alternative
- Limit visible tabs to 6-8 on mobile

### Risk 4: Chart Library Bundle Size
**Mitigation:**
- Code splitting (lazy load chart)
- Tree shaking (import only needed components)
- Consider lightweight alternatives (e.g., `visx` vs `recharts`)

---

## 13. DEFINITION OF DONE

✅ All acceptance criteria met
✅ Unit test coverage >80% for new code
✅ Integration tests pass for both endpoints
✅ Tab switching <200ms (measured via Performance API)
✅ Mobile responsive (tested on iOS/Android)
✅ Accessibility audit passed (Lighthouse >90)
✅ No console errors or warnings
✅ Code reviewed and approved
✅ Documentation updated (if API changes)
✅ Biome + TypeScript checks pass

---

## 14. NOTES

This feature follows existing codebase patterns, reuses utilities, introduces minimal new dependencies, and maintains TDD principles throughout.
