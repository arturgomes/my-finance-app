# Table Component

A powerful, accessible, and performant table component built on TanStack Table v8.

## Features

- ✅ **Sorting** - Single & multi-column sorting with visual indicators
- ✅ **Pagination** - Configurable page sizes with navigation controls
- ✅ **Row Selection** - Single and multi-row selection with checkboxes
- ✅ **Filtering** - Column and global search capabilities
- ✅ **Virtualization** - Efficiently render 10,000+ rows with virtual scrolling
- ✅ **Server-Side Operations** - Full support for backend pagination, sorting, and filtering
- ✅ **Column Resizing** - Drag-to-resize columns with visual feedback
- ✅ **Mobile Responsive** - Automatic card-based layout for mobile devices
- ✅ **Loading & Empty States** - Built-in skeleton loaders and empty states
- ✅ **Bulk Actions** - Perform actions on selected rows
- ✅ **Fully Accessible** - Keyboard navigation, ARIA attributes, screen reader support
- ✅ **TypeScript First** - Full type safety and IntelliSense support
- ✅ **Compound Component Pattern** - Flexible, composable API

## Basic Usage

```tsx
import { Table, createColumnHelper } from '@my-billings/ui';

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

function MyTable() {
  return (
    <Table.Root data={data} columns={columns} enableSorting enablePagination>
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  );
}
```

## With Row Selection & Bulk Actions

```tsx
import { Table, createColumnHelper, createSelectionColumn } from '@my-billings/ui';

const columns = [
  createSelectionColumn<Person>(),
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('age', { header: 'Age' }),
];

function MyTable() {
  return (
    <Table.Root data={data} columns={columns} enableRowSelection enableSorting>
      <Table.Toolbar>
        <Table.SelectedCount />
        <Table.BulkActions
          actions={[
            {
              label: 'Delete',
              variant: 'danger',
              onClick: (selectedRows) => console.log('Delete', selectedRows),
            },
          ]}
        />
      </Table.Toolbar>
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  );
}
```

## With Search

```tsx
function MyTable() {
  return (
    <Table.Root data={data} columns={columns} enableFiltering enableSorting>
      <Table.Toolbar>
        <Table.Search placeholder="Search..." />
      </Table.Toolbar>
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  );
}
```

## Loading & Empty States

```tsx
function MyTable() {
  const { data, isLoading } = useQuery();

  return (
    <Table.Root data={data ?? []} columns={columns} loading={isLoading}>
      <Table.Header />
      <Table.Body
        loadingState={<Table.Loading rows={8} columns={5} />}
        emptyState={
          <Table.Empty
            title="No data found"
            description="Try adding some items"
            action={<button>Add Item</button>}
          />
        }
      />
    </Table.Root>
  );
}
```

## Virtualization for Large Datasets

For tables with 1000+ rows, use virtualization to render only visible rows:

```tsx
function LargeDataTable() {
  const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    value: Math.random() * 100,
  }));

  return (
    <Table.Root
      data={largeDataset}
      columns={columns}
      enableSorting
      enablePagination={false} // Pagination not needed with virtualization
    >
      <Table.Header />
      <Table.Body
        virtualized
        maxHeight="600px"
        estimatedRowHeight={53}
        overscan={10}
      />
    </Table.Root>
  );
}
```

**Performance Notes:**
- Virtualization renders only visible rows (~10-20) instead of all rows
- Works smoothly with 10,000+ rows
- Reduce `overscan` for better performance, increase for smoother scrolling
- Use `estimatedRowHeight` to match your actual row height for best results

## Server-Side Operations

For tables with backend APIs handling pagination, sorting, and filtering:

```tsx
function ServerSideTable() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState('');

  // Fetch data from your API
  const { data, totalCount, isLoading } = useQuery({
    queryKey: ['transactions', page, pageSize, sorting, search],
    queryFn: () => fetchTransactions({ page, pageSize, sorting, search }),
  });

  return (
    <Table.Root
      data={data ?? []}
      columns={columns}
      loading={isLoading}
      enableSorting
      enablePagination
      enableFiltering
      pageSize={pageSize}
      serverSide={{
        rowCount: totalCount,
        onPaginationChange: (state) => {
          setPage(state.pageIndex);
          setPageSize(state.pageSize);
        },
        onSortingChange: (state) => {
          setSorting(state);
        },
        onGlobalFilterChange: (filter) => {
          setSearch(filter);
          setPage(0); // Reset to first page
        },
      }}
    >
      <Table.Toolbar>
        <Table.Search />
      </Table.Toolbar>
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  );
}
```

**Key Points:**
- Set `serverSide.rowCount` to the total number of rows from your API
- Handle state changes in callbacks to trigger API requests
- The table won't perform client-side sorting/filtering/pagination
- Combine with `loading` prop for smooth UX during data fetches

## Column Resizing

Allow users to drag column borders to adjust widths:

```tsx
function ResizableTable() {
  return (
    <Table.Root
      data={data}
      columns={columns}
      enableSorting
      enableColumnResizing
    >
      <Table.Header />
      <Table.Body />
    </Table.Root>
  );
}
```

**Features:**
- Drag column borders to resize
- Columns remember their widths during the session
- Touch-friendly on mobile devices
- Visual feedback while resizing (blue indicator)
- Hover effect on resize handles

## Mobile Responsive Layout

The table automatically switches to a card-based layout on mobile devices for better UX:

```tsx
function MobileResponsiveTable() {
  return (
    <Table.Root
      data={data}
      columns={columns}
      enableSorting
      enableMobileCards
      mobileBreakpoint="(max-width: 768px)"
      onRowClick={(row) => console.log('Row clicked:', row)}
    >
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  );
}
```

**Features:**
- Automatically detects mobile viewport using media query
- Each row becomes a card with label-value pairs
- Supports row selection with visual feedback (blue ring)
- Click/tap handlers work on cards
- Keyboard accessible (Enter/Space to activate)
- Customizable breakpoint (default: 768px)
- Can be disabled with `enableMobileCards={false}`

**Mobile Layout Behavior:**
- Desktop: Traditional table with columns and rows
- Mobile: Stack of cards with field labels and values
- Selection state: Cards show blue ring when selected
- Interactive: Cards are tappable when `onRowClick` is provided

## API Reference

### Table.Root

Main container that provides table context.

**Props:**
- `data: TData[]` - Array of data to display
- `columns: ColumnDef<TData>[]` - Column definitions
- `enableSorting?: boolean` - Enable sorting (default: false)
- `enableFiltering?: boolean` - Enable filtering (default: false)
- `enableRowSelection?: boolean` - Enable row selection (default: false)
- `enableVirtualization?: boolean` - Enable row virtualization (default: false)
- `enablePagination?: boolean` - Enable pagination (default: true)
- `enableColumnResizing?: boolean` - Enable column resizing (default: false)
- `enableMobileCards?: boolean` - Enable mobile card layout (default: true)
- `mobileBreakpoint?: string` - Media query for mobile detection (default: '(max-width: 768px)')
- `loading?: boolean` - Show loading state (default: false)
- `pageSize?: number` - Initial page size (default: 25)
- `onRowClick?: (row: TData) => void` - Row click handler (works for both table rows and mobile cards)
- `serverSide?: ServerSideConfig` - Server-side operation configuration (optional)
  - `rowCount: number` - Total number of rows on server
  - `onPaginationChange?: (state: PaginationState) => void` - Pagination change callback
  - `onSortingChange?: (state: SortingState) => void` - Sorting change callback
  - `onGlobalFilterChange?: (filter: string) => void` - Search/filter change callback
  - `onColumnFiltersChange?: (filters: ColumnFiltersState) => void` - Column filter callback

### Table.Header

Renders table headers with optional sorting.

**Props:**
- `className?: string` - Additional CSS classes

### Table.Body

Renders table body with rows. Supports virtualization for large datasets.

**Props:**
- `emptyState?: ReactNode` - Component to show when no data
- `loadingState?: ReactNode` - Component to show when loading
- `className?: string` - Additional CSS classes
- `virtualized?: boolean` - Enable virtualization (default: false)
- `estimatedRowHeight?: number` - Estimated row height in pixels (default: 53)
- `maxHeight?: string` - Maximum height for scrollable area (default: "600px")
- `overscan?: number` - Number of items to render outside visible area (default: 10)

### Table.Footer

Container for footer content (e.g., pagination).

**Props:**
- `children: ReactNode`
- `className?: string`

### Table.Pagination

Pagination controls with page size selector.

**Props:**
- `pageSizeOptions?: number[]` - Available page sizes (default: [10, 25, 50, 100])

### Table.Toolbar

Container for toolbar items (search, filters, bulk actions).

**Props:**
- `children: ReactNode`
- `className?: string`

### Table.Search

Global search input with debouncing.

**Props:**
- `placeholder?: string` - Input placeholder (default: "Search...")

### Table.BulkActions

Action buttons for selected rows.

**Props:**
- `actions: BulkAction<TData>[]` - Array of action definitions
  - `label: string` - Button label
  - `icon?: ReactNode` - Optional icon
  - `variant?: 'primary' | 'danger' | 'secondary'` - Button style
  - `onClick: (selectedRows: TData[]) => void` - Action handler

### Table.SelectedCount

Shows count of selected rows.

**Props:** None

### Table.Loading

Skeleton loader for loading states.

**Props:**
- `rows?: number` - Number of skeleton rows (default: 5)
- `columns?: number` - Number of skeleton columns (default: 5)

### Table.Empty

Empty state component.

**Props:**
- `icon?: ReactNode` - Optional icon
- `title: string` - Main title
- `description?: string` - Optional description
- `action?: ReactNode` - Optional CTA button

## Utilities

### createColumnHelper

Type-safe column definition helper from TanStack Table.

```tsx
const columnHelper = createColumnHelper<MyDataType>();
const column = columnHelper.accessor('fieldName', { header: 'Header' });
```

### createSelectionColumn

Creates a checkbox column for row selection.

```tsx
const columns = [
  createSelectionColumn<MyDataType>(),
  // ... other columns
];
```

## Accessibility

The Table component follows WAI-ARIA best practices:

- ✅ Semantic HTML (`<table>`, `<thead>`, `<tbody>`)
- ✅ ARIA attributes for sortable headers (`aria-sort`)
- ✅ Keyboard navigation (Tab, Enter, Space)
- ✅ Screen reader support
- ✅ Focus indicators
- ✅ Descriptive labels

## Next Steps

- [x] ~~Add virtualization support for 10k+ rows with `@tanstack/react-virtual`~~ ✅
- [x] ~~Add server-side pagination/sorting/filtering support~~ ✅
- [x] ~~Add column resizing~~ ✅
- [x] ~~Add mobile-responsive stacked card layout~~ ✅
- [ ] Add column visibility toggle
- [ ] Add export functionality (CSV, Excel)

## Related Components

- [Button](../Button/README.md)
- [Input](../Input/README.md)
- [Card](../Card/README.md)

## References

- [TanStack Table Documentation](https://tanstack.com/table/latest)
- [TanStack Virtual Documentation](https://tanstack.com/virtual/latest)
- [Issue #025](../../../../../../documents/issues/feat-025-table-component-framework.md)
