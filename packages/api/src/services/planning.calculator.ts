export type CorAlerta = 'verde' | 'amarelo' | 'vermelho' | 'vermelho_escuro';

export const calcularPercentualConsumo = (consumo: number, limite: number): number => {
  if (limite === 0) {
    return consumo > 0 ? 100 : 0;
  }

  return (consumo / limite) * 100;
};

export const determinarCorAlerta = (percentual: number): CorAlerta => {
  if (percentual > 100) {
    return 'vermelho_escuro';
  }

  if (percentual >= 80) {
    return 'vermelho';
  }

  if (percentual >= 60) {
    return 'amarelo';
  }

  return 'verde';
};

export const calcularProgressoMeta = (valorAtual: number, valorAlvo: number): number => {
  if (valorAlvo === 0) {
    return 100;
  }

  const progresso = (valorAtual / valorAlvo) * 100;
  return Math.min(progresso, 100);
};

export const projetarDataConclusaoMeta = (
  valorAtual: number,
  valorAlvo: number,
  mediaDepositos: number,
  dataReferencia: Date = new Date()
): Date | null => {
  if (mediaDepositos <= 0) {
    return null;
  }

  if (valorAtual >= valorAlvo) {
    return dataReferencia;
  }

  const valorRestante = valorAlvo - valorAtual;
  const mesesNecessarios = Math.ceil(valorRestante / mediaDepositos);

  const dataConclusao = new Date(dataReferencia);
  dataConclusao.setMonth(dataConclusao.getMonth() + mesesNecessarios);

  return dataConclusao;
};
