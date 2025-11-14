import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'bordered' | 'elevated';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export type CardContextValue = {
  variant: CardVariant;
  padding: CardPadding;
};

export type CardRootProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  padding?: CardPadding;
  children: ReactNode;
};

export type CardHeaderProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  children: ReactNode;
};

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement> & {
  children: ReactNode;
};

export type CardContentProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export type CardFooterProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};
