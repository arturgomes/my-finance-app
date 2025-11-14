import { PageHeader } from '@my-billings/ui';
import { Link } from 'react-router-dom';
import { useCurrentNavigation } from '../../core/navigation';

export function Breadcrumbs() {
  const currentNav = useCurrentNavigation();

  if (!currentNav || !currentNav.breadcrumbs || currentNav.breadcrumbs.length === 0) {
    return null;
  }

  return (
    <PageHeader.Breadcrumbs>
      {currentNav.breadcrumbs.map((breadcrumb, index) => {
        const isLast = index === currentNav.breadcrumbs.length - 1;
        return (
          <PageHeader.BreadcrumbItem key={breadcrumb.path} isLast={isLast}>
            {isLast ? (
              <PageHeader.BreadcrumbCurrent>{breadcrumb.label}</PageHeader.BreadcrumbCurrent>
            ) : (
              <Link to={breadcrumb.path}>
                <PageHeader.BreadcrumbLink>{breadcrumb.label}</PageHeader.BreadcrumbLink>
              </Link>
            )}
          </PageHeader.BreadcrumbItem>
        );
      })}
    </PageHeader.Breadcrumbs>
  );
}
