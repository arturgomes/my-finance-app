import { Tabs as ArkTabs } from '@ark-ui/react/tabs';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../utils/cn';

export type TabsRootProps = ComponentPropsWithoutRef<typeof ArkTabs.Root>;

function TabsRoot({ className, ...props }: TabsRootProps) {
  return <ArkTabs.Root className={cn('w-full', className)} {...props} />;
}

TabsRoot.displayName = 'Tabs';

export type TabsListProps = ComponentPropsWithoutRef<typeof ArkTabs.List>;

function TabsList({ className, ...props }: TabsListProps) {
  return (
    <ArkTabs.List
      className={cn(
        'inline-flex items-center gap-1 border-b border-gray-200',
        'overflow-x-auto scrollbar-hide',
        className
      )}
      {...props}
    />
  );
}

TabsList.displayName = 'Tabs.List';

export type TabsTriggerProps = ComponentPropsWithoutRef<typeof ArkTabs.Trigger>;

function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <ArkTabs.Trigger
      className={cn(
        'relative inline-flex items-center justify-center whitespace-nowrap',
        'px-4 py-2 text-sm font-medium',
        'text-gray-600 hover:text-gray-900',
        'transition-colors duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        'data-[selected]:text-blue-600',
        'data-[selected]:border-b-2 data-[selected]:border-blue-600',
        'min-w-[80px]',
        className
      )}
      {...props}
    />
  );
}

TabsTrigger.displayName = 'Tabs.Trigger';

export type TabsContentProps = ComponentPropsWithoutRef<typeof ArkTabs.Content>;

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <ArkTabs.Content
      className={cn(
        'mt-4 focus:outline-none',
        'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        className
      )}
      {...props}
    />
  );
}

TabsContent.displayName = 'Tabs.Content';

export type TabsIndicatorProps = ComponentPropsWithoutRef<typeof ArkTabs.Indicator>;

function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  return (
    <ArkTabs.Indicator
      className={cn(
        'absolute bottom-0 left-0 h-0.5 bg-blue-600',
        'transition-all duration-200',
        className
      )}
      {...props}
    />
  );
}

TabsIndicator.displayName = 'Tabs.Indicator';

export const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
  Indicator: TabsIndicator,
});
