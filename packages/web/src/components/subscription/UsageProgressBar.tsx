import type { ProgressBarColor } from '@my-billings/ui';
import { ProgressBar } from '@my-billings/ui';

type UsageProgressBarProps = {
  label: string;
  current: number;
  limit: number;
};

const calculatePercentage = (current: number, limit: number | undefined): number => {
  if (limit === undefined || limit === null || limit === -1 || limit === 0) {
    return 0;
  }

  const percentage = Math.round((current / limit) * 100);
  return Math.min(percentage, 100);
};

const getColor = (percentage: number): ProgressBarColor => {
  if (percentage >= 100) {
    return 'vermelho';
  }

  if (percentage >= 80) {
    return 'amarelo';
  }

  return 'verde';
};

const getWarningMessage = (percentage: number, limit: number | undefined): string | null => {
  if (limit === undefined || limit === null || limit === -1) {
    return null;
  }

  if (percentage >= 100) {
    return '⚠️ Limite atingido. Faça upgrade para continuar.';
  }

  if (percentage >= 80) {
    return '⚡ Próximo do limite. Considere fazer upgrade.';
  }

  return null;
};

const formatLimit = (limit: number | undefined): string => {
  if (limit === undefined || limit === null) {
    return '0';
  }

  if (limit === -1) {
    return 'Ilimitado';
  }

  return limit.toString();
};

export function UsageProgressBar({ label, current, limit }: UsageProgressBarProps) {
  const percentage = calculatePercentage(current, limit);
  const cor = getColor(percentage);
  const warningMessage = getWarningMessage(percentage, limit);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm text-gray-500">
          {current} / {formatLimit(limit)}
        </span>
      </div>

      {limit !== -1 && (
        <>
          <div role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
            <ProgressBar.Root percentual={percentage} cor={cor}>
              <ProgressBar.Bar />
            </ProgressBar.Root>
          </div>

          {warningMessage && (
            <p className={`text-xs ${cor === 'vermelho' ? 'text-red-600' : 'text-amber-600'}`}>
              {warningMessage}
            </p>
          )}
        </>
      )}

      {limit === -1 && <div className="text-xs text-gray-500">Uso ilimitado disponível</div>}
    </div>
  );
}
