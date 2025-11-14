import { ChevronRight } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

type PageHeaderRootProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

function PageHeaderRoot({ children, className, ...props }: PageHeaderRootProps) {
  return (
    <div className={cn('space-y-4', className)} {...props}>
      {children}
    </div>
  );
}

PageHeaderRoot.displayName = 'PageHeader.Root';

type PageHeaderBreadcrumbsProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
};

function PageHeaderBreadcrumbs({ children, className, ...props }: PageHeaderBreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center space-x-2 text-sm', className)}
      {...props}
    >
      {children}
    </nav>
  );
}

PageHeaderBreadcrumbs.displayName = 'PageHeader.Breadcrumbs';

type PageHeaderBreadcrumbItemProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  isLast?: boolean;
};

function PageHeaderBreadcrumbItem({
  children,
  isLast = false,
  className,
  ...props
}: PageHeaderBreadcrumbItemProps) {
  return (
    <div className={cn('flex items-center', className)} {...props}>
      {children}
      {!isLast && <ChevronRight className="w-4 h-4 text-gray-400 mx-2" aria-hidden="true" />}
    </div>
  );
}

PageHeaderBreadcrumbItem.displayName = 'PageHeader.BreadcrumbItem';

type PageHeaderBreadcrumbLinkProps = HTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  href?: string;
};

function PageHeaderBreadcrumbLink({
  children,
  href,
  className,
  ...props
}: PageHeaderBreadcrumbLinkProps) {
  if (!href) {
    return (
      <span className={cn('text-gray-600', className)} {...props}>
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      className={cn('text-gray-600 hover:text-gray-900 transition-colors', className)}
      {...props}
    >
      {children}
    </a>
  );
}

PageHeaderBreadcrumbLink.displayName = 'PageHeader.BreadcrumbLink';

type PageHeaderBreadcrumbCurrentProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
};

function PageHeaderBreadcrumbCurrent({
  children,
  className,
  ...props
}: PageHeaderBreadcrumbCurrentProps) {
  return (
    <span className={cn('text-gray-900 font-medium', className)} aria-current="page" {...props}>
      {children}
    </span>
  );
}

PageHeaderBreadcrumbCurrent.displayName = 'PageHeader.BreadcrumbCurrent';

type PageHeaderContentProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

function PageHeaderContent({ children, className, ...props }: PageHeaderContentProps) {
  return (
    <div className={cn('flex items-center justify-between', className)} {...props}>
      {children}
    </div>
  );
}

PageHeaderContent.displayName = 'PageHeader.Content';

type PageHeaderTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  children: ReactNode;
};

function PageHeaderTitle({ children, className, ...props }: PageHeaderTitleProps) {
  return (
    <h1 className={cn('text-3xl font-bold text-gray-900', className)} {...props}>
      {children}
    </h1>
  );
}

PageHeaderTitle.displayName = 'PageHeader.Title';

type PageHeaderActionProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

function PageHeaderAction({ children, className, ...props }: PageHeaderActionProps) {
  return (
    <div className={cn('flex-shrink-0', className)} {...props}>
      {children}
    </div>
  );
}

PageHeaderAction.displayName = 'PageHeader.Action';

export const PageHeader = Object.assign(PageHeaderRoot, {
  Breadcrumbs: PageHeaderBreadcrumbs,
  BreadcrumbItem: PageHeaderBreadcrumbItem,
  BreadcrumbLink: PageHeaderBreadcrumbLink,
  BreadcrumbCurrent: PageHeaderBreadcrumbCurrent,
  Content: PageHeaderContent,
  Title: PageHeaderTitle,
  Action: PageHeaderAction,
});
