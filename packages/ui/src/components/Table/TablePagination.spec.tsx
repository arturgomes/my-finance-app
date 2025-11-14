import { createColumnHelper } from '@tanstack/react-table';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { Table } from './Table';

// Mock matchMedia for useMediaQuery hook
beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    }),
  });
});

type TestData = {
  id: number;
  name: string;
};

const MOCK_DATA: TestData[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
}));

const columnHelper = createColumnHelper<TestData>();
const columns = [
  columnHelper.accessor('id', { header: 'ID' }),
  columnHelper.accessor('name', { header: 'Name' }),
];

describe('TablePagination', () => {
  it('should display only pageSize rows initially', () => {
    const PAGE_SIZE = 10;
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={PAGE_SIZE}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    // Count visible data rows in tbody (excludes footer row)
    const rows = screen.getAllByRole('row');
    // 10 data rows + 1 footer row = 11 total
    expect(rows).toHaveLength(PAGE_SIZE + 1);

    // Verify we only see first page items
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 10')).toBeInTheDocument();
    expect(screen.queryByText('Item 11')).not.toBeInTheDocument();
  });

  it('should change page size when selecting different option', async () => {
    const user = userEvent.setup();
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination pageSizeOptions={[10, 25, 50]} />
        </Table.Footer>
      </Table.Root>
    );

    const pageSizeSelect = screen.getByLabelText('Rows per page');
    await user.selectOptions(pageSizeSelect, '25');

    // Wait for page size change to reflect in UI
    await waitFor(() => {
      expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();
    });

    // Verify we can see item 25 but not item 26
    expect(screen.getByText('Item 25')).toBeInTheDocument();
    expect(screen.queryByText('Item 26')).not.toBeInTheDocument();
  });

  it('should navigate to next page when clicking next button', async () => {
    const user = userEvent.setup();
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    // Verify first page shows "Item 1"
    expect(screen.getByText('Item 1')).toBeInTheDocument();

    const nextButton = screen.getByLabelText('Go to next page');
    await user.click(nextButton);

    // After clicking next, page 2 should show "Item 11" - wait for it
    await waitFor(() => {
      expect(screen.getByText('Item 11')).toBeInTheDocument();
      expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
    });
  });

  it('should navigate to previous page when clicking previous button', async () => {
    const user = userEvent.setup();
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    // Go to page 2
    const nextButton = screen.getByLabelText('Go to next page');
    await user.click(nextButton);

    // Verify we're on page 2 - wait for content
    await screen.findByText('Item 11');

    // Go back to page 1
    const previousButton = screen.getByLabelText('Go to previous page');
    await user.click(previousButton);

    // Wait for page 1 content
    await screen.findByText('Item 1');
    expect(screen.queryByText('Item 11')).not.toBeInTheDocument();
  });

  it('should disable previous button on first page', () => {
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    const previousButton = screen.getByLabelText('Go to previous page');
    expect(previousButton).toBeDisabled();
  });

  it('should disable next button on last page', async () => {
    const user = userEvent.setup();
    // Use 45 items with pageSize 10 = 5 pages
    const data = MOCK_DATA.slice(0, 45);
    render(
      <Table.Root data={data} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    const nextButton = screen.getByLabelText('Go to next page');

    // Navigate to last page (page 5)
    await user.click(nextButton); // page 2
    await screen.findByText('Item 11');
    await user.click(nextButton); // page 3
    await screen.findByText('Item 21');
    await user.click(nextButton); // page 4
    await screen.findByText('Item 31');
    await user.click(nextButton); // page 5
    await screen.findByText('Item 41');

    expect(nextButton).toBeDisabled();
  });

  it('should display correct page number and total pages', () => {
    render(
      <Table.Root data={MOCK_DATA} columns={columns} enablePagination pageSize={10}>
        <Table.Body />
        <Table.Footer>
          <Table.Pagination />
        </Table.Footer>
      </Table.Root>
    );

    // 50 items / 10 per page = 5 pages
    expect(screen.getByText(/Page 1 of 5/)).toBeInTheDocument();
  });
});
