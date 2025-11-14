import { Button } from '@my-billings/ui';

type RuleListEmptyProps = {
  onCreateClick: () => void;
};

export const RuleListEmpty = ({ onCreateClick }: RuleListEmptyProps) => {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-lg">
      <svg
        className="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <title>Ícone de documento vazio</title>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
      <p className="text-gray-600 mt-3">Nenhuma regra de categorização encontrada</p>
      <p className="text-sm text-gray-500 mt-1">
        Crie sua primeira regra para começar a categorizar automaticamente
      </p>
      <Button className="mt-4" onClick={onCreateClick}>
        Criar Primeira Regra
      </Button>
    </div>
  );
};
