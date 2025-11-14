import { Outlet } from 'react-router-dom';
import { PublicHeader } from './PublicHeader';

export function LandingLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
