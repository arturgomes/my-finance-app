import { Button, Card, ProgressBar } from '@my-billings/ui';
import { Calendar, CheckCircle2, Clock, Edit2, Trash2, TrendingUp } from 'lucide-react';

type MetaStatus = 'em_andamento' | 'concluida' | 'cancelada';

type Meta = {
  _id: string;
  descricao: string;
  valorAlvo: number;
  valorAtual: number;
  dataInicio: string;
  dataAlvo: string;
  dataConclusao?: string;
  status: MetaStatus;
  categoriaId?: string;
};

type ProgressoMeta = {
  percentual: number;
  valorAtual: number;
  valorAlvo: number;
  valorRestante: number;
  projecaoConclusao?: string;
};

type GoalCardProps = {
  meta: Meta;
  progresso: ProgressoMeta;
  onEdit: (meta: Meta) => void;
  onDelete: (id: string) => void;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR');
};

const calculateDaysRemaining = (dataAlvo: string): number => {
  const today = new Date();
  const target = new Date(dataAlvo);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const getStatusBadge = (status: MetaStatus) => {
  const statusMap = {
    em_andamento: { text: 'Em andamento', color: 'bg-blue-100 text-blue-800' },
    concluida: { text: 'Concluída', color: 'bg-green-100 text-green-800' },
    cancelada: { text: 'Cancelada', color: 'bg-gray-100 text-gray-800' },
  };
  return statusMap[status];
};

const getProgressColor = (
  percentual: number
): 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro' => {
  if (percentual >= 100) {
    return 'verde';
  }
  if (percentual >= 67) {
    return 'amarelo';
  }
  if (percentual >= 34) {
    return 'amarelo';
  }
  return 'vermelho';
};

const isOnTrack = (
  projecaoConclusao: string | undefined,
  dataAlvo: string,
  percentual: number
): boolean => {
  if (!projecaoConclusao) {
    return percentual >= 100;
  }
  return new Date(projecaoConclusao) <= new Date(dataAlvo);
};

export const GoalCard = ({ meta, progresso, onEdit, onDelete }: GoalCardProps) => {
  const daysRemaining = calculateDaysRemaining(meta.dataAlvo);
  const statusBadge = getStatusBadge(meta.status);
  const progressColor = getProgressColor(progresso.percentual);
  const onTrack = isOnTrack(progresso.projecaoConclusao, meta.dataAlvo, progresso.percentual);

  return (
    <Card.Root className="p-4">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{meta.descricao}</h3>
          <div
            className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${statusBadge.color}`}
          >
            {statusBadge.text}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(meta)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(meta._id)}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <ProgressBar.Root percentual={progresso.percentual} cor={progressColor}>
          <ProgressBar.Label />
          <ProgressBar.Bar />
        </ProgressBar.Root>

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Valor</span>
          <span className="font-semibold">
            {formatCurrency(progresso.valorAtual)} de {formatCurrency(progresso.valorAlvo)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-gray-600">Data alvo</p>
              <p className="font-medium">{formatDate(meta.dataAlvo)}</p>
            </div>
          </div>

          {meta.status === 'em_andamento' && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-gray-600">Restantes</p>
                <p className="font-medium">
                  {daysRemaining > 0 ? `${daysRemaining} dias` : 'Vencido'}
                </p>
              </div>
            </div>
          )}

          {meta.status === 'concluida' && meta.dataConclusao && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-gray-600">Concluída em</p>
                <p className="font-medium">{formatDate(meta.dataConclusao)}</p>
              </div>
            </div>
          )}
        </div>

        {progresso.projecaoConclusao && meta.status === 'em_andamento' && (
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-gray-500" />
            <div className="flex-1">
              <p className="text-gray-600">Projeção</p>
              <p className="font-medium">{formatDate(progresso.projecaoConclusao)}</p>
            </div>
            {onTrack ? (
              <span className="text-green-600 text-xs font-semibold">No prazo</span>
            ) : (
              <span className="text-red-600 text-xs font-semibold">Atrasado</span>
            )}
          </div>
        )}
      </div>
    </Card.Root>
  );
};
