# Issue #025: Advanced Table Component Framework

**Prioridade:** P1 (High Value for Data-Heavy Features)
**Tipo:** Feature Enhancement
**Estimativa:** 5-7 dias
**Status:** 📋 **PLANNING**

---

## 🎯 PRODUCT OWNER SPECIFICATION (QPO)

### 1. FEATURE OVERVIEW

**Feature Name:** Advanced Data Table Component Framework
**One-line Description:** Implement a powerful, accessible, and performant table component using TanStack Table v8 with Ark UI integration for rendering complex financial data with sorting, filtering, pagination, and virtualization.

**Business Value:**
- **Improved UX for Data-Heavy Features:** Import history, transaction lists, account statements, loan installments all need robust table functionality
- **Performance at Scale:** Virtualization enables rendering 10k+ rows without performance degradation
- **Developer Productivity:** Reusable table component reduces implementation time by 70% for data-heavy features
- **Accessibility:** Full keyboard navigation, screen reader support, ARIA compliance out-of-the-box
- **Consistent Data Patterns:** Standardized sorting, filtering, pagination UX across all tables in the app

**Key Metrics:**
- **Time to implement new table:** 2 hours (vs 8 hours with custom implementation)
- **Performance (10k rows):** <100ms render time with virtualization
- **Accessibility score:** 95%+ (WAI-ARIA compliant)
- **Bundle size impact:** <30 KB (gzipped) for TanStack Table + custom wrapper
- **Developer satisfaction:** 90%+ (reusable, type-safe, well-documented)

**Target User Personas:**
- **Power users:** Need to analyze large datasets (import history, transaction reports)
- **Accountants:** Need to sort/filter financial data efficiently
- **Mobile users:** Need responsive tables that work on small screens
- **Accessibility users:** Need keyboard navigation and screen reader support

**Priority:** P1 (Critical for scaling data-heavy features like import history, transaction analytics)

---

### 2. USER STORIES

#### Primary Stories

**US-1:** As a user, I want to sort transaction lists by any column (date, amount, category, status), so that I can find specific transactions quickly.

**US-2:** As a user, I want to filter transactions by multiple criteria (date range, category, status, amount), so that I can analyze spending patterns.

**US-3:** As a user, I want to paginate through large datasets (1000+ rows), so that the page loads quickly and remains responsive.

**US-4:** As a user, I want to see loading states when table data is fetching, so that I know the system is working.

**US-5:** As a user, I want to select multiple rows (checkboxes), so that I can perform bulk actions (delete, categorize, export).

**US-6:** As a power user, I want to view 10k+ import records with smooth scrolling, so that I can review historical imports without performance issues.

**US-7:** As a developer, I want a reusable table component with TypeScript types, so that I can implement new data tables in <2 hours.

#### Edge Case Stories

**US-8:** As a user, I want to see an empty state when tables have no data, so that I'm not confused by a blank screen.

**US-9:** As a user, I want column resize functionality (optional), so that I can adjust column widths for better readability.

**US-10:** As a user, I want responsive tables on mobile (horizontal scroll or stacked layout), so that I can view data on small screens.

**US-11:** As a keyboard user, I want to navigate table rows with arrow keys and select with Space/Enter, so that I can use the app without a mouse.

**US-12:** As a developer, I want to customize cell rendering (badges, icons, buttons), so that I can create rich table UIs.

---

### 3. ACCEPTANCE CRITERIA

#### Core Functionality

**AC-1:** Given a dataset of transactions, When I render a Table component, Then:
- Columns are defined with id, header, accessor function
- Rows render data correctly
- Table is accessible (ARIA table role, th/td elements)
- Type-safe props (TypeScript enforced)

**AC-2:** Given a table with sortable columns, When I click a column header, Then:
- Data sorts ascending first click
- Data sorts descending second click
- Sort indicator shows (↑ ↓ icons)
- Multi-column sort supported (Shift+Click)

**AC-3:** Given a table with pagination, When I navigate pages, Then:
- Page size options: 10, 25, 50, 100
- "Previous" and "Next" buttons work correctly
- Current page indicator shows (e.g., "Page 1 of 10")
- URL updates with page parameter (optional, for deep linking)

**AC-4:** Given a table with 10k+ rows, When I enable virtualization, Then:
- Only visible rows are rendered (~20-30 rows)
- Scrolling is smooth (60 FPS)
- Memory usage stays constant (<50 MB)

**AC-5:** Given a table with filters, When I apply multiple filters, Then:
- Filters combine with AND logic
- Filter UI updates (selected state)
- Table re-renders with filtered data
- Filter state persists in URL (optional)

#### Row Selection

**AC-6:** Given a table with selectable rows, When I interact with checkboxes, Then:
- Header checkbox selects/deselects all visible rows
- Individual row checkboxes toggle selection
- Selected count shows (e.g., "3 of 50 selected")
- Bulk actions appear when rows are selected

#### Empty & Loading States

**AC-7:** Given a table with no data, When it renders, Then:
- Empty state component shows (icon + message + CTA)
- No "0 of 0" text or broken UI

**AC-8:** Given a table fetching data, When loading, Then:
- Loading skeleton shows (pulsing rows)
- Table structure (columns) is visible
- User cannot interact with rows while loading

#### Accessibility

**AC-9:** Given any table, When using keyboard navigation, Then:
- Tab moves between interactive elements (sortable headers, checkboxes, buttons)
- Arrow keys navigate cells (optional, advanced)
- Space/Enter activates checkboxes and buttons
- Focus indicators are visible (outline)

**AC-10:** Given any table, When using a screen reader, Then:
- Table is announced as "table with X rows and Y columns"
- Column headers are read correctly
- Sort state is announced (e.g., "sorted ascending")
- Selected rows are announced (e.g., "row 3 selected")

#### Mobile Responsiveness

**AC-11:** Given a table on mobile (<768px), When it renders, Then:
- **Option 1 (Horizontal Scroll):** Table scrolls horizontally with sticky first column
- **Option 2 (Stacked Cards):** Rows render as stacked cards (mobile-first approach)
- Headers are always visible
- Touch gestures work (swipe to scroll)

---

### 4. OUT OF SCOPE

**Explicitly NOT included in this feature:**

- ❌ **CSV/Excel export** (separate feature, not table framework responsibility)
- ❌ **Inline editing** (CRUD operations use Sheet/Modal, not inline table editing)
- ❌ **Column reordering via drag-and-drop** (complex, low value for MVP)
- ❌ **Advanced filtering UI** (date pickers, multi-select dropdowns) - use simple text/select inputs first
- ❌ **Server-side sorting/filtering** (MVP uses client-side, backend enhancement later)
- ❌ **Custom table themes** (use Tailwind classes, no separate theme system)
- ❌ **Built-in search bar** (search is a separate component, table accepts pre-filtered data)
- ❌ **Column visibility toggle** (all columns shown, future enhancement)
- ❌ **Grouping/Tree data** (flat tables only for MVP)
- ❌ **Excel-like keyboard shortcuts** (Ctrl+C, Ctrl+V, etc.)

---

### 5. SUCCESS METRICS

#### Quantifiable KPIs

- **Development Time:** New table implementation reduced from 8h → 2h (75% improvement)
- **Performance:** 10k rows render in <100ms with virtualization (60 FPS scrolling)
- **Accessibility Score:** 95%+ (Lighthouse, WAVE, Axe DevTools)
- **Bundle Size:** <30 KB (gzipped) for TanStack Table core
- **Adoption:** 80% of data-heavy features use Table component within 30 days

#### User Behavior Changes Expected

- **Faster data discovery:** Users spend 50% less time finding specific transactions (sorting/filtering)
- **Increased data volume:** Users import more data because tables handle large datasets smoothly
- **Reduced support tickets:** "Table is slow" or "Can't find transaction" complaints drop by 70%
- **Higher mobile engagement:** Mobile users spend 30% more time in data-heavy sections

---

### 6. DEPENDENCIES & CONSTRAINTS

#### Technical Dependencies

**Required Libraries:**
- **TanStack Table v8:** Headless table core (@tanstack/react-table) - ~13 KB gzipped
- **TanStack Virtual (optional):** Virtualization for 10k+ rows (@tanstack/react-virtual) - ~5 KB gzipped
- **Ark UI (existing):** Already installed, can be used for Pagination, Select components
- **Tailwind CSS (existing):** For styling

**Installation:**
```bash
npm install @tanstack/react-table @tanstack/react-virtual
```

#### Feature Dependencies

- **Existing:** `@my-billings/ui` package (Card, Button, Input for table UI elements)
- **Existing:** React Query hooks (useTransactions, useImportHistory) for data fetching
- **Existing:** Tailwind CSS design tokens (colors, spacing)
- **New:** Table component in `@my-billings/ui/components/Table/`

#### Known Constraints

- **Client-side processing limit:** 10k rows max for client-side sort/filter (beyond that, use server-side)
- **Virtualization requirement:** Must use TanStack Virtual for datasets >1k rows
- **Mobile strategy:** Choose horizontal scroll OR stacked cards (not both)
- **Pagination:** Must support both controlled (URL state) and uncontrolled (internal state) modes

#### Security Requirements

- **No XSS:** All cell content must be sanitized (React handles this automatically via JSX)
- **No SQL injection:** Backend APIs must use parameterized queries (not table component responsibility)
- **User isolation:** Table data must be filtered by userId on backend (not table component responsibility)

---

### 7. TECHNICAL CONSIDERATIONS

#### Affected Packages/Modules

**Packages:**
- `packages/ui/` - New Table component
- `packages/web/src/modules/transactions/` - Migrate TransactionList to use Table
- `packages/web/src/modules/import/` - Migrate ImportHistory to use Table
- `packages/web/src/modules/planning/` - Use Table for Budget/Goal lists (future)

#### Database Schema Changes

- **None required** - Table component is UI-only

#### API Contracts Required

- **Existing APIs work as-is** (GET /transacoes, GET /importacoes)
- **Future enhancement:** Add query params for server-side pagination (?page=1&limit=25&sort=data&order=desc)

#### Third-Party Integrations

- **TanStack Table v8:** MIT licensed, 200k+ downloads/week, actively maintained
- **TanStack Virtual:** MIT licensed, 50k+ downloads/week, same team as React Query
- **No external APIs required**

---

### 8. UI/UX REQUIREMENTS

#### Key User Flows

**Flow 1: Sort Transactions by Amount**
1. User navigates to Transactions page
2. User clicks "Amount" column header
3. Table sorts by amount ascending (lowest first)
4. User clicks "Amount" again → sorts descending (highest first)
5. Sort indicator (↑ ↓) shows current state

**Flow 2: Filter Transactions by Date Range**
1. User opens filter panel (above table)
2. User selects date range (start: 2025-01-01, end: 2025-01-31)
3. User clicks "Apply Filters"
4. Table re-renders with only matching transactions
5. Applied filters show as badges (removable)

**Flow 3: Bulk Delete Transactions**
1. User selects 5 transactions via checkboxes
2. "Delete Selected (5)" button appears
3. User clicks button → confirmation modal opens
4. User confirms → transactions deleted
5. Table re-fetches data, selection cleared

**Flow 4: Navigate Large Import History (10k rows)**
1. User navigates to Import History page
2. Table renders first 30 visible rows (virtualized)
3. User scrolls down smoothly (60 FPS)
4. Rows render/unrender dynamically as user scrolls
5. User can jump to specific page via pagination controls

#### Mobile vs Desktop Considerations

**Desktop (≥768px):**
- Full table layout with all columns visible
- Horizontal scroll if needed (sticky first column)
- Hover states on rows (background color change)
- Click column headers to sort

**Mobile (<768px):**
- **Option A (Horizontal Scroll):** Table scrolls horizontally, first column sticky
- **Option B (Stacked Cards):** Each row renders as a Card with key-value pairs
- Touch-friendly tap targets (min 44x44px)
- Sort/filter controls in collapsible panel

#### Accessibility Requirements

- **Keyboard Navigation:** Tab, Shift+Tab, Enter, Space, Arrow keys
- **Screen Reader:** ARIA table roles, column headers announced, sort state announced
- **Focus Management:** Visible focus indicators (outline), focus returns after modal close
- **Color Contrast:** 4.5:1 minimum ratio for all text (WCAG AA)
- **Motion:** Respect `prefers-reduced-motion` (disable animations)

---

## 🧪 QA TEST SCENARIOS (QUX)

### P0: CRITICAL PATH - MUST PASS

**CP-1: Render Table with Transaction Data**
- **Given:** 50 transactions fetched from API
- **When:** Table component renders
- **Then:** 50 rows displayed, columns (date, description, amount, category, status) render correctly, no console errors

**CP-2: Sort Transactions by Date (Ascending)**
- **Given:** Table with unsorted transactions
- **When:** User clicks "Date" column header
- **Then:** Transactions sort by date ascending (oldest first), sort indicator (↑) shows

**CP-3: Sort Transactions by Date (Descending)**
- **Given:** Table sorted ascending
- **When:** User clicks "Date" column header again
- **Then:** Transactions sort descending (newest first), sort indicator (↓) shows

**CP-4: Paginate to Next Page**
- **Given:** Table with 100 transactions, page size 25
- **When:** User clicks "Next" button
- **Then:** Rows 26-50 display, "Page 2 of 4" indicator updates, "Previous" button enabled

**CP-5: Select All Rows via Header Checkbox**
- **Given:** Table with 25 visible rows
- **When:** User clicks header checkbox
- **Then:** All 25 rows selected, checkboxes checked, "25 of 25 selected" message shows

**CP-6: Filter Transactions by Status (Pendente)**
- **Given:** Table with mixed status transactions
- **When:** User selects "Pendente" filter
- **Then:** Only pendente transactions display, other rows hidden, filter badge shows "Status: Pendente"

**CP-7: Virtualization Performance (10k Rows)**
- **Given:** Table with 10,000 import records
- **When:** User scrolls through list
- **Then:** Scrolling is smooth (60 FPS), only ~30 rows rendered in DOM, memory usage <50 MB

### P1: HIGH PRIORITY - EDGE CASES

**ED-1: Empty State (No Transactions)**
- **Given:** User has 0 transactions
- **When:** Table renders
- **Then:** Empty state component shows (icon + "No transactions found" + "Add Transaction" CTA), no broken table UI

**ED-2: Loading State (Data Fetching)**
- **Given:** API request in flight (loading: true)
- **When:** Table renders
- **Then:** Skeleton rows show (pulsing animation), column headers visible, no interaction allowed

**ED-3: Error State (API Failure)**
- **Given:** API request fails (500 error)
- **When:** Table renders
- **Then:** Error state shows ("Failed to load data" + "Retry" button), user can retry

**ED-4: Single Row Selection**
- **Given:** Table with 25 rows
- **When:** User clicks row 5 checkbox
- **Then:** Only row 5 selected, header checkbox in indeterminate state, "1 of 25 selected" shows

**ED-5: Multi-Column Sort (Shift+Click)**
- **Given:** Table sorted by "Date" ascending
- **When:** User Shift+Clicks "Amount" column
- **Then:** Table sorts by date THEN amount (tie-breaker), both columns show sort indicators

**ED-6: Filter + Sort Combined**
- **Given:** Table filtered by "Alimentação" category
- **When:** User sorts by amount descending
- **Then:** Only "Alimentação" transactions show, sorted by amount high-to-low

**ED-7: Pagination Reset on Filter Change**
- **Given:** User on page 3 of 10
- **When:** User applies new filter (status: "Efetivado")
- **Then:** Table resets to page 1, shows filtered results

**ED-8: Resize Column (Optional Feature)**
- **Given:** Table with default column widths
- **When:** User drags "Description" column border to resize
- **Then:** Column width increases/decreases, other columns adjust accordingly

**ED-9: Mobile Horizontal Scroll**
- **Given:** Table on mobile (400px width), 6 columns
- **When:** User swipes left
- **Then:** Table scrolls horizontally, first column (Description) remains sticky

**ED-10: Mobile Stacked Cards**
- **Given:** Table on mobile (<768px), responsive mode = "cards"
- **When:** Table renders
- **Then:** Each row renders as Card with key-value pairs (Date: 2025-01-15, Amount: R$ 100,00, etc.)

### P2: VALIDATION & ERROR HANDLING

**VE-1: Invalid Column Definition (Missing Accessor)**
- **Given:** Column defined without accessor or accessorKey
- **When:** Table renders
- **Then:** TypeScript error at compile time, runtime error with clear message

**VE-2: Invalid Sort Direction**
- **Given:** Column with sortDescFirst={true}
- **When:** User clicks header
- **Then:** First click sorts descending (not ascending), sort indicator correct

**VE-3: Pagination Out of Bounds**
- **Given:** User manually types ?page=999 in URL (only 10 pages exist)
- **When:** Table renders
- **Then:** Table defaults to page 1 (or last valid page), shows validation message

**VE-4: Empty Filtered Results**
- **Given:** User applies filter "Category: Investimentos"
- **When:** No transactions match
- **Then:** Empty state shows "No results for 'Investimentos'" + "Clear Filters" button

### P2: ACCESSIBILITY & KEYBOARD NAVIGATION

**A11Y-1: Tab Navigation**
- **Given:** Table rendered
- **When:** User presses Tab key
- **Then:** Focus moves: first sortable header → first checkbox → first action button → next row

**A11Y-2: Enter Key Activates Sort**
- **Given:** Focus on "Amount" column header
- **When:** User presses Enter
- **Then:** Table sorts by amount (same as click)

**A11Y-3: Space Key Toggles Checkbox**
- **Given:** Focus on row checkbox
- **When:** User presses Space
- **Then:** Checkbox toggles (same as click)

**A11Y-4: Screen Reader Announces Table**
- **Given:** Screen reader enabled (NVDA/JAWS)
- **When:** User navigates to table
- **Then:** Announces "table with 50 rows and 6 columns"

**A11Y-5: Screen Reader Announces Sort State**
- **Given:** Table sorted by date descending
- **When:** Screen reader focuses on "Date" header
- **Then:** Announces "Date, column header, sorted descending, button"

**A11Y-6: Focus Visible Indicators**
- **Given:** User navigates via keyboard
- **When:** Any element receives focus
- **Then:** 2px solid outline shows (Tailwind ring-2 ring-blue-500)

### P2: PERFORMANCE SCENARIOS

**PF-1: Render Time (1k Rows, No Virtualization)**
- **Given:** 1,000 transactions
- **When:** Table first renders
- **Then:** Completes in <300ms, 60 FPS maintained

**PF-2: Render Time (10k Rows, With Virtualization)**
- **Given:** 10,000 import records
- **When:** Table first renders
- **Then:** Completes in <100ms (only 30 rows in DOM), 60 FPS maintained

**PF-3: Sort Performance (10k Rows)**
- **Given:** 10,000 rows, virtualization enabled
- **When:** User sorts by amount
- **Then:** Sort completes in <200ms, table updates smoothly

**PF-4: Filter Performance (10k Rows)**
- **Given:** 10,000 rows
- **When:** User applies category filter
- **Then:** Filter completes in <150ms, table updates smoothly

**PF-5: Memory Usage (10k Rows)**
- **Given:** Table with 10,000 rows (virtualized)
- **When:** User scrolls entire list
- **Then:** Memory usage stays <50 MB (no memory leaks)

**Total Test Scenarios:** 37 scenarios (7 P0, 20 P1, 10 P2)

---

## 📐 TECHNICAL IMPLEMENTATION PLAN (QPLAN)

### Architecture Decision: TanStack Table vs Alternatives

#### Why TanStack Table?

| Feature | TanStack Table v8 | AG Grid Community | react-table v7 | Custom Implementation |
|---------|-------------------|-------------------|-----------------|----------------------|
| **Headless (no UI)** | ✅ | ❌ (opinionated UI) | ✅ | ✅ |
| **TypeScript** | ✅ Full types | ⚠️ Partial | ⚠️ Weak types | ⚠️ Manual |
| **Bundle size** | 13 KB | 150 KB+ | 15 KB | 0 KB (but high dev cost) |
| **Virtualization** | ✅ (via @tanstack/react-virtual) | ✅ Built-in | ❌ | ❌ (need to build) |
| **Accessibility** | ⚠️ (DIY with guidance) | ✅ Built-in | ⚠️ (DIY) | ❌ (need to build) |
| **Sorting** | ✅ Multi-column | ✅ | ✅ | ❌ (need to build) |
| **Filtering** | ✅ | ✅ | ✅ | ❌ (need to build) |
| **Row Selection** | ✅ | ✅ | ✅ | ❌ (need to build) |
| **Pagination** | ✅ | ✅ | ✅ | ❌ (need to build) |
| **Server-side support** | ✅ | ✅ | ✅ | ❌ |
| **Documentation** | ✅ Excellent | ✅ | ⚠️ Outdated | N/A |
| **Maintenance** | ✅ Active (Tanner Linsley) | ✅ Commercial | ❌ Deprecated | Time-consuming |
| **License** | MIT | MIT (Community) | MIT | N/A |
| **Compound Components** | ✅ (via custom wrapper) | ❌ | ❌ | ✅ (DIY) |
| **Ark UI Integration** | ✅ Easy | ❌ Conflict | ⚠️ Possible | ✅ Easy |

**Decision:** Use **TanStack Table v8** because:
1. ✅ Headless (full control over UI, integrates with our Compound Component pattern)
2. ✅ TypeScript-first (excellent IntelliSense, type safety)
3. ✅ Small bundle (~13 KB), tree-shakeable
4. ✅ Actively maintained by Tanner Linsley (creator of React Query, React Virtual)
5. ✅ Virtualization support via @tanstack/react-virtual
6. ✅ Server-side pagination/sorting ready for future scaling
7. ✅ Works seamlessly with Ark UI components (Pagination, Select)

---

### Component Architecture

#### Compound Component Pattern (Consistent with Existing UI)

Following the pattern from Issue #015 (Card, Sheet, Input), we'll create:

```tsx
<Table.Root data={transactions} columns={columnDefs}>
  <Table.Header />
  <Table.Body />
  <Table.Footer>
    <Table.Pagination />
  </Table.Footer>
</Table.Root>

// Advanced example with all features
<Table.Root
  data={transactions}
  columns={columnDefs}
  enableSorting
  enableFiltering
  enableRowSelection
  enableVirtualization={rowCount > 1000}
>
  <Table.Toolbar>
    <Table.Search placeholder="Search transactions..." />
    <Table.Filters />
    <Table.BulkActions />
  </Table.Toolbar>

  <Table.Header />

  <Table.Body
    emptyState={<EmptyTransactions />}
    loadingState={<TableSkeleton />}
  />

  <Table.Footer>
    <Table.SelectedCount />
    <Table.Pagination
      pageSizeOptions={[10, 25, 50, 100]}
      defaultPageSize={25}
    />
  </Table.Footer>
</Table.Root>
```

#### File Structure

```
packages/ui/src/components/Table/
├── Table.tsx                        # Namespace export
├── Table.types.ts                   # TypeScript types
├── Table.context.ts                 # TanStack Table instance + context
├── Table.stories.tsx                # Storybook stories
├── TableRoot.tsx                    # useReactTable hook wrapper
├── TableHeader.tsx                  # <thead> with sortable headers
├── TableBody.tsx                    # <tbody> with rows (or virtualized)
├── TableFooter.tsx                  # <tfoot> wrapper
├── TableRow.tsx                     # <tr> wrapper
├── TableCell.tsx                    # <td> wrapper
├── TableHeaderCell.tsx              # <th> with sort indicator
├── TablePagination.tsx              # Pagination controls (Ark UI)
├── TableToolbar.tsx                 # Filters, search, bulk actions
├── TableSearch.tsx                  # Global search input
├── TableFilters.tsx                 # Filter dropdowns/inputs
├── TableBulkActions.tsx             # Actions for selected rows
├── TableSelectedCount.tsx           # "X of Y selected" text
├── TableEmpty.tsx                   # Empty state component
├── TableLoading.tsx                 # Loading skeleton
├── utils/
│   ├── columnHelpers.ts             # Column definition helpers
│   ├── filterFns.ts                 # Custom filter functions
│   └── sortingFns.ts                # Custom sorting functions
└── index.ts                         # Re-exports
```

---

### Phase 1: Setup & Core Table (2 days)

#### Day 1: TanStack Table Integration

**1.1 Install Dependencies**
```bash
cd packages/ui
npm install @tanstack/react-table @tanstack/react-virtual
npm install -D @types/node  # For TypeScript helpers
```

**1.2 Create Types & Context**
```typescript
// Table.types.ts
import type {
  Table as TanStackTable,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  RowSelectionState,
  PaginationState,
} from '@tanstack/react-table';

export type TableContextValue<TData> = {
  table: TanStackTable<TData>;
  loading?: boolean;
  error?: Error | null;
};

export type TableRootProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData>[];
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enableRowSelection?: boolean;
  enableVirtualization?: boolean;
  enablePagination?: boolean;
  loading?: boolean;
  error?: Error | null;
  emptyState?: React.ReactNode;
  pageSize?: number;
  children: React.ReactNode;
};

// ... other types
```

```typescript
// Table.context.ts
import { createContext, useContext } from 'react';
import type { TableContextValue } from './Table.types';

const TableContext = createContext<TableContextValue<any> | null>(null);

export function useTableContext<TData = unknown>() {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('Table.* components must be used within Table.Root');
  }
  return context as TableContextValue<TData>;
}

export { TableContext };
```

**1.3 Implement TableRoot (TanStack Table Wrapper)**
```typescript
// TableRoot.tsx
import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import { TableContext } from './Table.context';
import type { TableRootProps } from './Table.types';

export function TableRoot<TData>({
  data,
  columns,
  enableSorting = false,
  enableFiltering = false,
  enableRowSelection = false,
  enablePagination = true,
  loading = false,
  error = null,
  pageSize = 25,
  children,
}: TableRootProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: enableFiltering ? getFilteredRowModel() : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    enableRowSelection,
  });

  const contextValue = useMemo(
    () => ({ table, loading, error }),
    [table, loading, error]
  );

  return (
    <TableContext.Provider value={contextValue}>
      <div className="w-full overflow-auto">
        {children}
      </div>
    </TableContext.Provider>
  );
}
```

**1.4 Implement TableHeader**
```typescript
// TableHeader.tsx
import { flexRender } from '@tanstack/react-table';
import { useTableContext } from './Table.context';
import { cn } from '../../utils/cn';

export function TableHeader({ className }: { className?: string }) {
  const { table } = useTableContext();

  return (
    <thead className={cn('bg-gray-50 border-b border-gray-200', className)}>
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <th
              key={header.id}
              className={cn(
                'px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider',
                header.column.getCanSort() && 'cursor-pointer select-none hover:bg-gray-100'
              )}
              onClick={header.column.getToggleSortingHandler()}
            >
              <div className="flex items-center gap-2">
                {flexRender(header.column.columnDef.header, header.getContext())}
                {header.column.getIsSorted() && (
                  <span className="text-gray-400">
                    {header.column.getIsSorted() === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </div>
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
}
```

**1.5 Implement TableBody**
```typescript
// TableBody.tsx
import { flexRender } from '@tanstack/react-table';
import { useTableContext } from './Table.context';
import { cn } from '../../utils/cn';

export function TableBody({
  emptyState,
  loadingState,
  className
}: {
  emptyState?: React.ReactNode;
  loadingState?: React.ReactNode;
  className?: string;
}) {
  const { table, loading } = useTableContext();

  if (loading) {
    return <tbody className={className}>{loadingState}</tbody>;
  }

  const rows = table.getRowModel().rows;

  if (rows.length === 0) {
    return (
      <tbody className={className}>
        <tr>
          <td colSpan={table.getAllColumns().length} className="text-center py-12">
            {emptyState || <p className="text-gray-500">No data found</p>}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className={cn('bg-white divide-y divide-gray-200', className)}>
      {rows.map((row) => (
        <tr
          key={row.id}
          className={cn(
            'hover:bg-gray-50 transition-colors',
            row.getIsSelected() && 'bg-blue-50'
          )}
        >
          {row.getVisibleCells().map((cell) => (
            <td key={cell.id} className="px-4 py-3 text-sm text-gray-900">
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
```

**1.6 Create Namespace Export**
```typescript
// Table.tsx
import { TableRoot } from './TableRoot';
import { TableHeader } from './TableHeader';
import { TableBody } from './TableBody';
// ... import other components

export const Table = {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  // ... other components
};
```

#### Day 2: Pagination, Loading, Empty States

**2.1 Implement TablePagination (with Ark UI)**
```typescript
// TablePagination.tsx
import { useTableContext } from './Table.context';
import { Button } from '../Button/Button';

export function TablePagination({
  pageSizeOptions = [10, 25, 50, 100]
}: {
  pageSizeOptions?: number[]
}) {
  const { table } = useTableContext();

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-700">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </span>

        <select
          value={table.getState().pagination.pageSize}
          onChange={(e) => table.setPageSize(Number(e.target.value))}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              Show {size}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
```

**2.2 Implement TableLoading (Skeleton)**
```typescript
// TableLoading.tsx
export function TableLoading({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="animate-pulse">
          {Array.from({ length: columns }).map((_, j) => (
            <td key={j} className="px-4 py-3">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
```

**2.3 Implement TableEmpty**
```typescript
// TableEmpty.tsx
export function TableEmpty({
  icon,
  title,
  description,
  action
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      {icon && <div className="mb-4 text-gray-400">{icon}</div>}
      <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
```

**2.4 Create Storybook Stories**
```typescript
// Table.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Table } from './Table';
import { createColumnHelper } from '@tanstack/react-table';

type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  status: 'pending' | 'completed';
};

const mockData: Transaction[] = [
  // ... 50 mock transactions
];

const columnHelper = createColumnHelper<Transaction>();

const columns = [
  columnHelper.accessor('date', {
    header: 'Date',
    cell: (info) => new Date(info.getValue()).toLocaleDateString(),
  }),
  columnHelper.accessor('description', {
    header: 'Description',
  }),
  columnHelper.accessor('amount', {
    header: 'Amount',
    cell: (info) => `R$ ${info.getValue().toFixed(2)}`,
  }),
  columnHelper.accessor('category', {
    header: 'Category',
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (info) => (
      <span className={cn(
        'px-2 py-1 rounded text-xs',
        info.getValue() === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
      )}>
        {info.getValue()}
      </span>
    ),
  }),
];

const meta: Meta<typeof Table.Root> = {
  title: 'Components/Table',
  component: Table.Root,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Table.Root>;

export const Default: Story = {
  render: () => (
    <Table.Root data={mockData} columns={columns} enableSorting enablePagination>
      <Table.Header />
      <Table.Body />
      <Table.Pagination />
    </Table.Root>
  ),
};

export const WithRowSelection: Story = {
  render: () => (
    <Table.Root data={mockData} columns={columns} enableRowSelection>
      <Table.Header />
      <Table.Body />
    </Table.Root>
  ),
};

export const Loading: Story = {
  render: () => (
    <Table.Root data={[]} columns={columns} loading>
      <Table.Header />
      <Table.Body loadingState={<Table.Loading />} />
    </Table.Root>
  ),
};

export const Empty: Story = {
  render: () => (
    <Table.Root data={[]} columns={columns}>
      <Table.Header />
      <Table.Body
        emptyState={
          <Table.Empty
            title="No transactions found"
            description="Start by adding your first transaction"
          />
        }
      />
    </Table.Root>
  ),
};
```

---

### Phase 2: Advanced Features (2 days)

#### Day 3: Row Selection & Bulk Actions

**3.1 Add Selection Column Helper**
```typescript
// utils/columnHelpers.ts
import { createColumnHelper } from '@tanstack/react-table';

export function createSelectionColumn<TData>() {
  const columnHelper = createColumnHelper<TData>();

  return columnHelper.display({
    id: 'select',
    header: ({ table }) => (
      <input
        type="checkbox"
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
        className="rounded border-gray-300"
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
        className="rounded border-gray-300"
      />
    ),
  });
}
```

**3.2 Implement TableSelectedCount**
```typescript
// TableSelectedCount.tsx
import { useTableContext } from './Table.context';

export function TableSelectedCount() {
  const { table } = useTableContext();
  const selectedCount = table.getSelectedRowModel().rows.length;
  const totalCount = table.getRowModel().rows.length;

  if (selectedCount === 0) return null;

  return (
    <div className="text-sm text-gray-700">
      {selectedCount} of {totalCount} selected
    </div>
  );
}
```

**3.3 Implement TableBulkActions**
```typescript
// TableBulkActions.tsx
import { useTableContext } from './Table.context';
import { Button } from '../Button/Button';

export type BulkAction<TData> = {
  label: string;
  icon?: React.ReactNode;
  variant?: 'primary' | 'danger' | 'secondary';
  onClick: (selectedRows: TData[]) => void;
};

export function TableBulkActions<TData>({
  actions
}: {
  actions: BulkAction<TData>[]
}) {
  const { table } = useTableContext<TData>();
  const selectedRows = table.getSelectedRowModel().rows.map(row => row.original);

  if (selectedRows.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      {actions.map((action, i) => (
        <Button
          key={i}
          variant={action.variant || 'secondary'}
          size="sm"
          onClick={() => action.onClick(selectedRows)}
        >
          {action.icon}
          {action.label}
        </Button>
      ))}
    </div>
  );
}
```

#### Day 4: Filtering & Search

**4.1 Implement TableSearch (Global Filter)**
```typescript
// TableSearch.tsx
import { useTableContext } from './Table.context';
import { Input } from '../Input/Input';

export function TableSearch({ placeholder = 'Search...' }: { placeholder?: string }) {
  const { table } = useTableContext();
  const [value, setValue] = useState(table.getState().globalFilter ?? '');

  useEffect(() => {
    const timeout = setTimeout(() => {
      table.setGlobalFilter(value);
    }, 300); // Debounce 300ms

    return () => clearTimeout(timeout);
  }, [value, table]);

  return (
    <Input.Root>
      <Input.Field
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
      />
    </Input.Root>
  );
}
```

**4.2 Implement TableFilters**
```typescript
// TableFilters.tsx (example for dropdown filters)
import { useTableContext } from './Table.context';
import { Select } from '../Select/Select';

export type FilterOption = {
  columnId: string;
  label: string;
  options: { label: string; value: string }[];
};

export function TableFilters({ filters }: { filters: FilterOption[] }) {
  const { table } = useTableContext();

  return (
    <div className="flex items-center gap-4">
      {filters.map((filter) => (
        <Select.Root
          key={filter.columnId}
          value={table.getColumn(filter.columnId)?.getFilterValue() as string}
          onValueChange={(value) => table.getColumn(filter.columnId)?.setFilterValue(value)}
        >
          <Select.Label>{filter.label}</Select.Label>
          <Select.Trigger />
          <Select.Content>
            <Select.Item value="">All</Select.Item>
            {filter.options.map((option) => (
              <Select.Item key={option.value} value={option.value}>
                {option.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      ))}
    </div>
  );
}
```

**4.3 Custom Filter Functions**
```typescript
// utils/filterFns.ts
import { FilterFn } from '@tanstack/react-table';

export const dateRangeFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  const { start, end } = filterValue as { start: Date; end: Date };
  const cellValue = new Date(row.getValue(columnId));
  return cellValue >= start && cellValue <= end;
};

export const numberRangeFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  const { min, max } = filterValue as { min: number; max: number };
  const cellValue = row.getValue(columnId) as number;
  return cellValue >= min && cellValue <= max;
};
```

---

### Phase 3: Virtualization & Performance (1 day)

#### Day 5: TanStack Virtual Integration

**5.1 Implement VirtualizedTableBody**
```typescript
// TableBodyVirtual.tsx
import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { flexRender } from '@tanstack/react-table';
import { useTableContext } from './Table.context';

export function TableBodyVirtual() {
  const { table } = useTableContext();
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const rows = table.getRowModel().rows;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 48, // Estimated row height in px
    overscan: 10, // Render 10 extra rows above/below viewport
  });

  const virtualRows = rowVirtualizer.getVirtualItems();

  return (
    <div
      ref={tableContainerRef}
      className="h-[600px] overflow-auto"
    >
      <table className="w-full">
        <thead className="sticky top-0 bg-white z-10">
          {/* Render header */}
        </thead>
        <tbody style={{ height: `${rowVirtualizer.getTotalSize()}px` }}>
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index];
            return (
              <tr
                key={row.id}
                style={{
                  position: 'absolute',
                  transform: `translateY(${virtualRow.start}px)`,
                  width: '100%',
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

**5.2 Conditional Virtualization in TableRoot**
```typescript
// Update TableRoot.tsx
export function TableRoot<TData>({
  enableVirtualization = false,
  // ... other props
}: TableRootProps<TData>) {
  // ... existing code

  return (
    <TableContext.Provider value={contextValue}>
      <div className="w-full">
        {children}
      </div>
    </TableContext.Provider>
  );
}
```

---

### Phase 4: Migration & Documentation (1 day)

#### Day 6: Migrate Existing Components

**6.1 Migrate TransactionList**
```typescript
// packages/web/src/modules/transactions/components/TransactionList.tsx

import { Table } from '@my-billings/ui';
import { createColumnHelper } from '@tanstack/react-table';
import type { Transacao } from '@my-billings/shared/types';

const columnHelper = createColumnHelper<Transacao>();

const columns = [
  columnHelper.accessor('data', {
    header: 'Date',
    cell: (info) => new Date(info.getValue()).toLocaleDateString('pt-BR'),
  }),
  columnHelper.accessor('descricao', {
    header: 'Description',
  }),
  columnHelper.accessor('valor', {
    header: 'Amount',
    cell: (info) => formatCurrency(info.getValue()),
  }),
  columnHelper.accessor('categoria.nome', {
    header: 'Category',
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
];

export function TransactionList() {
  const { data: transactions, isLoading } = useTransactions();

  return (
    <Table.Root
      data={transactions ?? []}
      columns={columns}
      enableSorting
      enableFiltering
      enablePagination
      loading={isLoading}
    >
      <Table.Header />
      <Table.Body
        loadingState={<Table.Loading />}
        emptyState={<EmptyTransactions />}
      />
      <Table.Pagination />
    </Table.Root>
  );
}
```

**6.2 Migrate ImportHistory**
```typescript
// packages/web/src/modules/import/components/ImportHistory.tsx

import { Table } from '@my-billings/ui';
import { createColumnHelper } from '@tanstack/react-table';
import type { ImportacaoResponse } from '@my-billings/shared/types';

const columnHelper = createColumnHelper<ImportacaoResponse>();

const columns = [
  columnHelper.accessor('createdAt', {
    header: 'Date',
    cell: (info) => new Date(info.getValue()).toLocaleString('pt-BR'),
  }),
  columnHelper.accessor('tipo', {
    header: 'Type',
    cell: (info) => <ImportTypeBadge type={info.getValue()} />,
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  columnHelper.accessor('totalRegistros', {
    header: 'Total',
  }),
  columnHelper.accessor('registrosImportados', {
    header: 'Imported',
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <ImportActions importId={row.original._id} />,
  }),
];

export function ImportHistory() {
  const { data: imports, isLoading } = useImportHistory();

  return (
    <Table.Root
      data={imports ?? []}
      columns={columns}
      enableSorting
      enablePagination
      enableVirtualization={imports && imports.length > 1000}
      loading={isLoading}
    >
      <Table.Header />
      <Table.Body
        loadingState={<Table.Loading rows={10} columns={6} />}
        emptyState={
          <Table.Empty
            title="No imports yet"
            description="Upload your first file to get started"
          />
        }
      />
      <Table.Pagination pageSizeOptions={[25, 50, 100]} />
    </Table.Root>
  );
}
```

**6.3 Create Comprehensive README**
```markdown
# Table Component

A powerful, accessible, and performant table component built on TanStack Table v8.

## Features

- ✅ Sorting (single & multi-column)
- ✅ Filtering (column & global search)
- ✅ Pagination
- ✅ Row selection (single & multi)
- ✅ Virtualization (10k+ rows)
- ✅ Loading & empty states
- ✅ Fully accessible (WAI-ARIA)
- ✅ TypeScript first
- ✅ Compound component pattern

## Basic Usage

\`\`\`tsx
import { Table } from '@my-billings/ui';
import { createColumnHelper } from '@tanstack/react-table';

type Person = { name: string; age: number };
const columnHelper = createColumnHelper<Person>();

const columns = [
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('age', { header: 'Age' }),
];

const data = [
  { name: 'Alice', age: 30 },
  { name: 'Bob', age: 25 },
];

<Table.Root data={data} columns={columns} enableSorting>
  <Table.Header />
  <Table.Body />
  <Table.Pagination />
</Table.Root>
\`\`\`

## API Reference

[... detailed API docs ...]

## Examples

[... code examples for common use cases ...]
```

**6.4 Update Storybook with Real-World Examples**
- Add story for Transaction table
- Add story for Import history
- Add story with 10k rows (virtualization)
- Add story with filters and search

---

### TESTING STRATEGY

#### Unit Tests (Vitest + React Testing Library)

```typescript
// Table.spec.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table } from './Table';
import { createColumnHelper } from '@tanstack/react-table';

describe('Table Component', () => {
  const columnHelper = createColumnHelper<{ name: string; age: number }>();
  const columns = [
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('age', { header: 'Age' }),
  ];
  const data = [
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 25 },
  ];

  describe('Rendering', () => {
    it('should render table with data', () => {
      render(
        <Table.Root data={data} columns={columns}>
          <Table.Header />
          <Table.Body />
        </Table.Root>
      );

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('30')).toBeInTheDocument();
    });
  });

  describe('Sorting', () => {
    it('should sort by column when header is clicked', async () => {
      const user = userEvent.setup();
      render(
        <Table.Root data={data} columns={columns} enableSorting>
          <Table.Header />
          <Table.Body />
        </Table.Root>
      );

      const nameHeader = screen.getByText('Name');
      await user.click(nameHeader);

      // Verify sorted ascending (Alice before Bob)
      const rows = screen.getAllByRole('row');
      expect(rows[1]).toHaveTextContent('Alice');
      expect(rows[2]).toHaveTextContent('Bob');
    });
  });

  describe('Pagination', () => {
    it('should paginate data correctly', async () => {
      const largeData = Array.from({ length: 50 }, (_, i) => ({
        name: `Person ${i}`,
        age: 20 + i,
      }));

      const user = userEvent.setup();
      render(
        <Table.Root data={largeData} columns={columns} enablePagination pageSize={10}>
          <Table.Header />
          <Table.Body />
          <Table.Pagination />
        </Table.Root>
      );

      // First page shows first 10
      expect(screen.getByText('Person 0')).toBeInTheDocument();
      expect(screen.queryByText('Person 10')).not.toBeInTheDocument();

      // Click next
      const nextButton = screen.getByText('Next');
      await user.click(nextButton);

      // Second page shows next 10
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
      expect(screen.getByText('Person 10')).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no data', () => {
      render(
        <Table.Root data={[]} columns={columns}>
          <Table.Header />
          <Table.Body emptyState={<div>No data found</div>} />
        </Table.Root>
      );

      expect(screen.getByText('No data found')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading skeleton when loading=true', () => {
      render(
        <Table.Root data={[]} columns={columns} loading>
          <Table.Header />
          <Table.Body loadingState={<Table.Loading />} />
        </Table.Root>
      );

      expect(screen.getByRole('table')).toBeInTheDocument();
      // Skeleton rows have animate-pulse class
      expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
    });
  });
});
```

#### Integration Tests (E2E with Playwright)

```typescript
// packages/web/e2e/transaction-table.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Transaction Table', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/transactions');
    await page.waitForSelector('table');
  });

  test('should sort transactions by amount', async ({ page }) => {
    // Click amount column header
    await page.click('th:has-text("Amount")');

    // Verify first row has lowest amount
    const firstAmount = await page.locator('tbody tr:first-child td:nth-child(3)').textContent();
    expect(firstAmount).toContain('R$ 10.00'); // Assuming lowest is 10.00
  });

  test('should filter transactions by category', async ({ page }) => {
    // Open category filter
    await page.selectOption('select[name="category"]', 'Alimentação');

    // Verify only Alimentação transactions show
    const rows = await page.locator('tbody tr').count();
    expect(rows).toBeGreaterThan(0);

    // All visible rows should be Alimentação
    const categories = await page.locator('tbody tr td:nth-child(4)').allTextContents();
    expect(categories.every(cat => cat === 'Alimentação')).toBe(true);
  });

  test('should select multiple rows and delete', async ({ page }) => {
    // Select first 3 rows
    await page.click('tbody tr:nth-child(1) input[type="checkbox"]');
    await page.click('tbody tr:nth-child(2) input[type="checkbox"]');
    await page.click('tbody tr:nth-child(3) input[type="checkbox"]');

    // Click bulk delete
    await page.click('button:has-text("Delete Selected")');

    // Confirm modal
    await page.click('button:has-text("Confirm")');

    // Verify success toast
    await expect(page.locator('text=3 transactions deleted')).toBeVisible();
  });
});
```

---

## COMPLIANCE WITH CLAUDE.md STANDARDS

### TDD Approach (C-1)
- ✅ Write tests for each component **before** implementation
- ✅ Unit tests: Table rendering, sorting, filtering, pagination
- ✅ Integration tests: Full user flows (sort → filter → paginate)
- ✅ E2E tests: Real browser interactions with Playwright

### TypeScript Type Safety (C-5, C-7)
- ✅ Branded types for IDs (TransacaoId, ImportacaoId)
- ✅ Generic types for Table component: `Table.Root<TData>`
- ✅ Strict types for column definitions: `ColumnDef<TData>`
- ✅ Use `type` over `interface` (except for extending Ark UI types)

### Pure Functions & Composability (C-3, C-4)
- ✅ Filter functions are pure (no side effects)
- ✅ Sort functions are pure
- ✅ Column accessors are pure functions
- ✅ Components are composable (Table.Root + Table.Header + Table.Body)

### Early Returns (C-9)
- ✅ `useTableContext()` throws early if context is null
- ✅ Empty state returns early in `TableBody`
- ✅ Loading state returns early in `TableBody`

### Feature-Based Organization (O-2)
- ✅ Table component in `packages/ui/components/Table/`
- ✅ All related files (types, context, utils) in same folder
- ✅ Stories colocated with component

### No Unnecessary Comments (C-8)
- ✅ Code is self-documenting via descriptive names
- ✅ Comments only for non-obvious performance optimizations (virtualization)
- ✅ TSDoc comments for public API only

---

## RISKS & MITIGATIONS

### Risk 1: Learning Curve for TanStack Table
**Probability:** 🟡 Medium
**Impact:** 🟡 Medium
**Mitigation:**
- Comprehensive Storybook examples with code snippets
- Detailed README with common patterns
- Office hours for team to ask questions
- Start with simple use case (TransactionList) before complex ones

### Risk 2: Performance Regression on Large Datasets
**Probability:** 🟢 Low
**Impact:** 🔴 High
**Mitigation:**
- Mandatory virtualization for datasets >1k rows
- Performance tests in CI (render 10k rows, measure time)
- Lighthouse CI integration (performance score)
- Profiling with React DevTools before merge

### Risk 3: Accessibility Gaps
**Probability:** 🟡 Medium
**Impact:** 🟡 Medium
**Mitigation:**
- Axe DevTools automated tests in Storybook
- Manual keyboard navigation testing
- Screen reader testing (NVDA/JAWS)
- ARIA attributes enforced via TypeScript types

### Risk 4: Bundle Size Increase
**Probability:** 🟢 Low
**Impact:** 🟡 Medium
**Mitigation:**
- TanStack Table is only 13 KB (gzipped)
- Tree-shaking configured in Vite
- Bundle analysis in CI (Vite Visualizer)
- Only import needed features (e.g., skip virtualization if not used)

---

## ESTIMATED EFFORT

| Phase | Tasks | Estimated Time |
|-------|-------|----------------|
| **Phase 1: Core Table** | Setup, TanStack integration, basic rendering, pagination | 2 days |
| **Phase 2: Advanced Features** | Row selection, filters, search, bulk actions | 2 days |
| **Phase 3: Virtualization** | TanStack Virtual integration, performance optimization | 1 day |
| **Phase 4: Migration & Docs** | Migrate TransactionList, ImportHistory, README, Storybook | 1 day |
| **Phase 5: Testing & Polish** | Unit tests, E2E tests, accessibility audit, bug fixes | 1 day |
| **TOTAL** | | **7 days** |

---

## SUCCESS CRITERIA

### Functional
1. ✅ Table component renders transaction data correctly
2. ✅ Sorting works (ascending, descending, multi-column)
3. ✅ Pagination works (page size options, navigation)
4. ✅ Row selection works (single, multi, bulk actions)
5. ✅ Filtering works (column filters, global search)
6. ✅ Virtualization works for 10k+ rows (60 FPS scrolling)
7. ✅ Loading and empty states render correctly

### Non-Functional
8. ✅ TypeScript: 0 errors, full type inference
9. ✅ Accessibility: 95%+ Lighthouse score, keyboard navigation, screen reader support
10. ✅ Performance: 10k rows render <100ms with virtualization
11. ✅ Bundle size: <30 KB (gzipped) for TanStack Table
12. ✅ Tests: ≥90% coverage (unit + integration)
13. ✅ Documentation: Comprehensive README + 10+ Storybook stories

### Adoption
14. ✅ TransactionList migrated to Table component
15. ✅ ImportHistory migrated to Table component
16. ✅ 2+ developers trained on Table API (pair programming)
17. ✅ 0 regressions in existing functionality

---

## ROLLOUT PLAN

### Week 1: Development & Testing
- **Day 1-2:** Phase 1 (Core table)
- **Day 3-4:** Phase 2 (Advanced features)
- **Day 5:** Phase 3 (Virtualization)
- **Day 6:** Phase 4 (Migration)
- **Day 7:** Phase 5 (Testing & polish)

### Week 2: Internal Review & Refinement
- Code review with team
- Accessibility audit (Axe DevTools, manual testing)
- Performance profiling (React DevTools, Lighthouse)
- Bug fixes and refinements
- Documentation review

### Week 3: Deployment & Monitoring
- Deploy to staging
- QA testing (manual + automated)
- Deploy to production
- Monitor performance metrics (bundle size, render time)
- Monitor user feedback (support tickets)

### Success Metrics After 30 Days
- **Development time for new tables:** <2 hours (vs 8 hours before)
- **Performance (10k rows):** <100ms render time
- **Accessibility score:** 95%+
- **Support tickets:** 0 "table is slow" complaints
- **Adoption:** 80%+ of data-heavy features use Table component

---

## REFERENCES

### External Documentation
- [TanStack Table v8 Docs](https://tanstack.com/table/latest)
- [TanStack Virtual Docs](https://tanstack.com/virtual/latest)
- [Ark UI Components](https://ark-ui.com/)
- [WAI-ARIA Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/)

### Internal References
- [Issue #015: Compound Component Pattern](./015-compound-components-pattern.md)
- [Issue #024: JSON Upload & Import](./feat-024-json-upload-import.md)
- [CLAUDE.md](../../CLAUDE.md) - Implementation standards
- [PRD.md](../../PRD.md) - Product requirements

---

**Created:** 2025-10-16
**Status:** 📋 Planning
**Assigned:** TBD
**Priority:** P1 (High Value for Data-Heavy Features)
