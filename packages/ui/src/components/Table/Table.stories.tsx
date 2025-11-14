import type { Meta, StoryObj } from '@storybook/react';
import { createColumnHelper } from '@tanstack/react-table';
import * as React from 'react';
import { Table } from './Table';
import { createSelectionColumn } from './utils/columnHelpers.tsx';

type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  status: 'pending' | 'completed';
};

const mockData: Transaction[] = Array.from({ length: 50 }, (_, i) => ({
  id: `txn-${i + 1}`,
  date: new Date(2025, 0, (i % 28) + 1).toISOString().split('T')[0],
  description: `Transaction ${i + 1}`,
  amount: Math.round((Math.random() * 1000 + 10) * 100) / 100,
  category: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping'][i % 5],
  status: i % 3 === 0 ? 'pending' : 'completed',
}));

const columnHelper = createColumnHelper<Transaction>();

const columns = [
  columnHelper.accessor('date', {
    header: 'Date',
    cell: (info) => new Date(info.getValue()).toLocaleDateString('en-US'),
  }),
  columnHelper.accessor('description', {
    header: 'Description',
  }),
  columnHelper.accessor('amount', {
    header: 'Amount',
    cell: (info) => `$${info.getValue().toFixed(2)}`,
  }),
  columnHelper.accessor('category', {
    header: 'Category',
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (info) => (
      <span
        className={`px-2 py-1 rounded text-xs ${
          info.getValue() === 'completed'
            ? 'bg-green-100 text-green-800'
            : 'bg-yellow-100 text-yellow-800'
        }`}
      >
        {info.getValue()}
      </span>
    ),
  }),
];

const columnsWithSelection = [createSelectionColumn<Transaction>(), ...columns];

const meta: Meta<typeof Table.Root> = {
  title: 'Components/Table',
  component: Table.Root,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof Table.Root>;

export const Default: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-blue-50 rounded border border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>Basic Pagination Demo:</strong> This table has 50 items with default page size of
          25. Try changing the page size and navigating between pages.
        </p>
      </div>
      <Table.Root data={mockData} columns={columns} enableSorting enablePagination>
        <Table.Header />
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    </>
  ),
};

export const WithRowSelection: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-emerald-50 rounded border border-emerald-200">
        <p className="text-sm text-emerald-900">
          <strong>Pagination + Selection Demo:</strong> Select rows across multiple pages. Notice
          that selections persist when you navigate between pages.
        </p>
      </div>
      <Table.Root
        data={mockData}
        columns={columnsWithSelection}
        enableRowSelection
        enableSorting
        enablePagination
      >
        <Table.Toolbar>
          <Table.SelectedCount />
          <Table.BulkActions
            actions={[
              {
                label: 'Delete',
                variant: 'danger',
                onClick: (_rows) => {},
              },
              {
                label: 'Export',
                variant: 'secondary',
                onClick: (_rows) => {},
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
    </>
  ),
};

export const Loading: Story = {
  render: () => (
    <Table.Root data={[]} columns={columns} loading>
      <Table.Header />
      <Table.Body loadingState={<Table.Loading rows={8} columns={5} />} />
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
            action={
              <button
                type="button"
                className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
              >
                Add Transaction
              </button>
            }
          />
        }
      />
    </Table.Root>
  ),
};

export const WithSearch: Story = {
  render: () => (
    <Table.Root data={mockData} columns={columns} enableSorting enableFiltering enablePagination>
      <Table.Toolbar>
        <Table.Search placeholder="Search transactions..." />
      </Table.Toolbar>
      <Table.Header />
      <Table.Body />
      <Table.Footer>
        <Table.Pagination />
      </Table.Footer>
    </Table.Root>
  ),
};

export const PaginationTest: Story = {
  render: () => {
    const testData = Array.from({ length: 100 }, (_, i) => ({
      id: `item-${i + 1}`,
      date: new Date(2025, 0, (i % 28) + 1).toISOString().split('T')[0],
      description: `Item ${i + 1}`,
      amount: (i + 1) * 10,
      category: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping'][i % 5],
      status: (i % 3 === 0 ? 'pending' : 'completed') as const,
    }));

    return (
      <>
        <div className="p-4 mb-4 bg-amber-50 rounded border border-amber-200">
          <p className="text-sm text-amber-900">
            <strong>Pagination Verification:</strong> This table has 100 items total. Page size is
            set to 10. You should see exactly 10 rows (Item 1 - Item 10) initially. Click "Next" to
            see Item 11-20, etc. Use the dropdown to change page size and verify the row count
            updates correctly.
          </p>
          <p className="mt-2 text-xs text-amber-700">
            ✅ Expected behavior: Only 10 rows visible at a time
            <br />❌ Bug (if present): All 100 rows displayed at once
          </p>
        </div>
        <Table.Root data={testData} columns={columns} enableSorting enablePagination pageSize={10}>
          <Table.Header />
          <Table.Body />
          <Table.Footer>
            <Table.Pagination pageSizeOptions={[10, 25, 50, 100]} />
          </Table.Footer>
        </Table.Root>
      </>
    );
  },
};

export const SmallPageSize: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-indigo-50 rounded border border-indigo-200">
        <p className="text-sm text-indigo-900">
          <strong>Small Page Size Demo:</strong> This table starts with only 5 items per page (out
          of 50 total). Use the dropdown to switch between 5, 10, or 20 items per page. Watch how
          the table updates immediately!
        </p>
      </div>
      <Table.Root data={mockData} columns={columns} enableSorting enablePagination pageSize={5}>
        <Table.Header />
        <Table.Body />
        <Table.Footer>
          <Table.Pagination pageSizeOptions={[5, 10, 20]} />
        </Table.Footer>
      </Table.Root>
    </>
  ),
};

// Generate a large dataset for virtualization testing
const largeDataset: Transaction[] = Array.from({ length: 10000 }, (_, i) => ({
  id: `txn-${i + 1}`,
  date: new Date(2025, 0, (i % 28) + 1).toISOString().split('T')[0],
  description: `Transaction ${i + 1} - ${['Grocery', 'Restaurant', 'Gas', 'Shopping', 'Bills'][i % 5]}`,
  amount: Math.round((Math.random() * 1000 + 10) * 100) / 100,
  category: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping'][i % 5],
  status: i % 3 === 0 ? 'pending' : 'completed',
}));

export const VirtualizedLargeDataset: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-blue-50 rounded border border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>Virtualization Demo:</strong> This table renders 10,000 rows efficiently using
          virtualization. Only visible rows are rendered in the DOM. Try scrolling!
        </p>
      </div>
      <Table.Root data={largeDataset} columns={columns} enableSorting enablePagination={false}>
        <Table.Header />
        <Table.Body virtualized maxHeight="500px" estimatedRowHeight={53} overscan={5} />
      </Table.Root>
    </>
  ),
};

export const VirtualizedWithSelection: Story = {
  render: () => (
    <>
      <div className="flex justify-between items-center w-full">
        <Table.SelectedCount />
        <span className="text-sm text-gray-600">10,000 rows • Virtualized</span>
      </div>
      <Table.Root
        data={largeDataset}
        columns={columnsWithSelection}
        enableRowSelection
        enableSorting
        enablePagination={false}
      >
        <Table.Toolbar></Table.Toolbar>
        <Table.Header />
        <Table.Body virtualized maxHeight="500px" />
      </Table.Root>
    </>
  ),
};

export const ServerSidePagination: Story = {
  render: () => {
    const [page, setPage] = React.useState(0);
    const [pageSize, setPageSize] = React.useState(25);
    const [sortBy, setSortBy] = React.useState<string>('');
    const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');
    const [search, setSearch] = React.useState('');

    // Simulate server-side data fetching
    const totalRows = 1000;
    const serverData = React.useMemo(() => {
      let filtered = largeDataset;

      // Filter by search
      if (search) {
        filtered = filtered.filter((row) =>
          row.description.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Sort
      if (sortBy) {
        filtered = [...filtered].sort((a, b) => {
          const aVal = a[sortBy as keyof Transaction];
          const bVal = b[sortBy as keyof Transaction];
          if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
          if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      // Paginate
      const start = page * pageSize;
      return filtered.slice(start, start + pageSize);
    }, [page, pageSize, sortBy, sortOrder, search]);

    return (
      <>
        <div className="p-4 mb-4 bg-green-50 rounded border border-green-200">
          <p className="text-sm text-green-900">
            <strong>Server-Side Demo:</strong> This table simulates server-side pagination, sorting,
            and filtering. Total: {totalRows} rows • Page: {page + 1} • Showing: {serverData.length}{' '}
            rows
          </p>
        </div>
        <Table.Root
          data={serverData}
          columns={columns}
          enableSorting
          enablePagination
          enableFiltering
          pageSize={pageSize}
          serverSide={{
            rowCount: totalRows,
            onPaginationChange: (state) => {
              setPage(state.pageIndex);
              setPageSize(state.pageSize);
            },
            onSortingChange: (state) => {
              if (state.length > 0) {
                setSortBy(state[0].id);
                setSortOrder(state[0].desc ? 'desc' : 'asc');
              }
            },
            onGlobalFilterChange: (filter) => {
              setSearch(filter);
              setPage(0); // Reset to first page on search
            },
          }}
        >
          <Table.Toolbar>
            <Table.Search placeholder="Search transactions..." />
          </Table.Toolbar>
          <Table.Header />
          <Table.Body />
          <Table.Footer>
            <Table.Pagination pageSizeOptions={[10, 25, 50, 100]} />
          </Table.Footer>
        </Table.Root>
      </>
    );
  },
};

export const WithColumnResizing: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-purple-50 rounded border border-purple-200">
        <p className="text-sm text-purple-900">
          <strong>Column Resizing Demo:</strong> Drag the column borders to resize. Columns remember
          their widths.
        </p>
      </div>
      <Table.Root
        data={mockData}
        columns={columns}
        enableSorting
        enableColumnResizing
        enablePagination
      >
        <Table.Header />
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    </>
  ),
};

export const MobileResponsive: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-orange-50 rounded border border-orange-200">
        <p className="text-sm text-orange-900">
          <strong>Mobile Responsive Demo:</strong> Resize your browser window below 768px width to
          see the card layout. Each row becomes a card with label-value pairs for better mobile UX.
        </p>
      </div>
      <Table.Root
        data={mockData.slice(0, 10)}
        columns={columns}
        enableSorting
        enablePagination
        enableMobileCards
        mobileBreakpoint="(max-width: 768px)"
        onRowClick={(row) => alert(`Clicked: ${row.description}`)}
      >
        <Table.Toolbar>
          <Table.Search placeholder="Search transactions..." />
        </Table.Toolbar>
        <Table.Header />
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    </>
  ),
};

export const MobileWithSelection: Story = {
  render: () => (
    <>
      <div className="p-4 mb-4 bg-orange-50 rounded border border-orange-200">
        <p className="text-sm text-orange-900">
          <strong>Mobile + Selection Demo:</strong> Cards show selection state with a blue ring. Tap
          cards to select them.
        </p>
      </div>
      <Table.Root
        data={mockData.slice(0, 10)}
        columns={columnsWithSelection}
        enableRowSelection
        enableSorting
        enablePagination
        enableMobileCards
        mobileBreakpoint="(max-width: 768px)"
        onRowClick={(row) => console.log('Row clicked:', row)}
      >
        <Table.Toolbar>
          <Table.SelectedCount />
          <Table.BulkActions
            actions={[
              {
                label: 'Delete',
                variant: 'danger',
                onClick: (rows) => alert(`Delete ${rows.length} items`),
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
    </>
  ),
};
