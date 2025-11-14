import { render, screen } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LandingLayout } from './LandingLayout';

describe('LandingLayout', () => {
  it('should render public header', () => {
    render(
      <BrowserRouter>
        <Routes>
          <Route element={<LandingLayout />}>
            <Route path="/" element={<div>Test</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    );
    expect(screen.getByText('My Billings')).toBeInTheDocument();
  });

  it('should render outlet content', () => {
    render(
      <BrowserRouter>
        <Routes>
          <Route element={<LandingLayout />}>
            <Route path="/" element={<div>Test Content</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    );
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should have main content area with proper styling', () => {
    render(
      <BrowserRouter>
        <Routes>
          <Route element={<LandingLayout />}>
            <Route path="/" element={<div data-testid="content">Content</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    );
    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
    expect(main).toHaveClass('min-h-screen');
  });
});
