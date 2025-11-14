import { Accordion as ArkAccordion } from '@ark-ui/react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

type AccordionRootProps = {
  children: ReactNode;
  collapsible?: boolean;
  className?: string;
  defaultValue?: string[];
  multiple?: boolean;
};

function AccordionRoot({
  children,
  collapsible = false,
  className,
  defaultValue,
  multiple = false,
}: AccordionRootProps) {
  return (
    <ArkAccordion.Root
      collapsible={collapsible}
      multiple={multiple}
      defaultValue={defaultValue}
      className={cn('space-y-2', className)}
    >
      {children}
    </ArkAccordion.Root>
  );
}

type AccordionItemProps = {
  value: string;
  children: ReactNode;
  className?: string;
};

function AccordionItem({ value, children, className }: AccordionItemProps) {
  return (
    <ArkAccordion.Item
      value={value}
      className={cn(
        'bg-white rounded-lg border border-gray-200 overflow-hidden transition-all',
        'hover:border-gray-300 hover:shadow-sm',
        className
      )}
    >
      {children}
    </ArkAccordion.Item>
  );
}

type AccordionTriggerProps = {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
};

function AccordionTrigger({ children, className, icon }: AccordionTriggerProps) {
  return (
    <ArkAccordion.ItemTrigger
      className={cn(
        'w-full px-4 py-3 text-left flex items-center justify-between',
        'hover:bg-gray-50 transition-colors cursor-pointer group',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset',
        className
      )}
    >
      <span className="font-medium text-gray-900 flex-1">{children}</span>
      {icon && <ArkAccordion.ItemIndicator>{icon}</ArkAccordion.ItemIndicator>}
    </ArkAccordion.ItemTrigger>
  );
}

type AccordionContentProps = {
  children: ReactNode;
  className?: string;
};

function AccordionContent({ children, className }: AccordionContentProps) {
  return (
    <ArkAccordion.ItemContent
      className={cn(
        'px-4 pb-4 pt-0 text-gray-700',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        className
      )}
    >
      {children}
    </ArkAccordion.ItemContent>
  );
}

export const Accordion = Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
});
