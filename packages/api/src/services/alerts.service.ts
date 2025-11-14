export type SeveridadeAlerta = 'baixa' | 'media' | 'alta' | 'critica';
export type TipoAlerta = 'limite_cartao' | 'parcela_atrasada';

export type Alerta = {
  tipo: TipoAlerta;
  severidade: SeveridadeAlerta;
  mensagem: string;
  cartaoId?: string;
  emprestimoId?: string;
  parcelaId?: string;
};

export type CartaoAlerta = {
  id: string;
  nome: string;
  faturaAtual: number;
  limite: number;
};

export type ParcelaAlerta = {
  id: string;
  numero: number;
  valor: number;
  dataVencimento: Date;
  emprestimoId: string;
  emprestimoDescricao: string;
};

export const calcularSeveridade = (percentual: number): SeveridadeAlerta => {
  if (percentual >= 95) {
    return 'critica';
  }

  if (percentual >= 80) {
    return 'alta';
  }

  if (percentual >= 60) {
    return 'media';
  }

  return 'baixa';
};

export const verificarLimiteCartao = (cartao: CartaoAlerta): Alerta | null => {
  if (cartao.limite === 0) {
    return null;
  }

  const percentual = (cartao.faturaAtual / cartao.limite) * 100;

  if (percentual < 80) {
    return null;
  }

  const percentualArredondado = Math.round(percentual);
  const severidade = calcularSeveridade(percentual);

  return {
    tipo: 'limite_cartao',
    severidade,
    mensagem: `Cartão ${cartao.nome} atingiu ${percentualArredondado}% do limite`,
    cartaoId: cartao.id,
  };
};

export const verificarParcelaAtrasada = (
  parcela: ParcelaAlerta,
  dataReferencia: Date = new Date()
): Alerta | null => {
  const vencimento = new Date(parcela.dataVencimento);
  vencimento.setHours(0, 0, 0, 0);

  const referencia = new Date(dataReferencia);
  referencia.setHours(0, 0, 0, 0);

  if (vencimento >= referencia) {
    return null;
  }

  const diferencaMilissegundos = referencia.getTime() - vencimento.getTime();
  const diasAtraso = Math.floor(diferencaMilissegundos / (1000 * 60 * 60 * 24));

  if (diasAtraso === 0) {
    return null;
  }

  const severidade = diasAtraso > 7 ? 'critica' : 'alta';

  return {
    tipo: 'parcela_atrasada',
    severidade,
    mensagem: `Parcela ${parcela.numero} de "${parcela.emprestimoDescricao}" atrasada há ${diasAtraso} ${diasAtraso === 1 ? 'dia' : 'dias'}`,
    emprestimoId: parcela.emprestimoId,
    parcelaId: parcela.id,
  };
};
