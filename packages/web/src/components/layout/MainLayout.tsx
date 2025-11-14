import { createToaster, Toaster } from '@my-billings/ui';
import { Outlet } from 'react-router-dom';

const toaster = createToaster({
  placement: 'top-end',
  duration: 5000,
});

export function MainLayout() {
  return (
    <>
      <Outlet />
      <Toaster toaster={toaster} />
    </>
  );
}
