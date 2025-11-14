// ProgressBar Types

export type ProgressBarColor = 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro';

export type ProgressBarRootProps = {
  percentual: number;
  cor: ProgressBarColor;
  children?: React.ReactNode;
  className?: string;
};

export type ProgressBarContextValue = {
  percentual: number;
  cor: ProgressBarColor;
};

export type ProgressBarBarProps = {
  className?: string;
};

export type ProgressBarLabelProps = {
  className?: string;
  showPercentage?: boolean;
  label?: string;
};
