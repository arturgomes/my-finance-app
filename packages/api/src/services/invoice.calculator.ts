export type PeriodoFatura = {
  inicio: Date;
  fim: Date;
};

export const getPeriodoFatura = (diaFechamento: number, referencia: Date): PeriodoFatura => {
  const dataRef = new Date(referencia);
  const diaAtual = dataRef.getUTCDate();

  let mesInicio = dataRef.getUTCMonth();
  let anoInicio = dataRef.getUTCFullYear();

  if (diaAtual < diaFechamento) {
    mesInicio -= 1;
    if (mesInicio < 0) {
      mesInicio = 11;
      anoInicio -= 1;
    }
  }

  const inicio = new Date(Date.UTC(anoInicio, mesInicio, 1));
  const ultimoDiaDoMes = new Date(Date.UTC(anoInicio, mesInicio + 1, 0)).getUTCDate();
  const diaInicioReal = Math.min(diaFechamento, ultimoDiaDoMes);
  inicio.setUTCDate(diaInicioReal);

  let mesFim = mesInicio + 1;
  let anoFim = anoInicio;
  if (mesFim > 11) {
    mesFim = 0;
    anoFim += 1;
  }

  const fim = new Date(Date.UTC(anoFim, mesFim, 1));
  const ultimoDiaDoMesFim = new Date(Date.UTC(anoFim, mesFim + 1, 0)).getUTCDate();
  const diaFimReal = Math.min(diaFechamento, ultimoDiaDoMesFim) - 1;
  fim.setUTCDate(diaFimReal === 0 ? ultimoDiaDoMesFim : diaFimReal);
  fim.setUTCHours(23, 59, 59, 999);

  return { inicio, fim };
};

export const calcularPercentualLimite = (faturaAtual: number, limite: number): number => {
  if (limite === 0) {
    return 0;
  }

  return (faturaAtual / limite) * 100;
};

export const calcularLimiteDisponivel = (faturaAtual: number, limite: number): number => {
  if (limite === 0) {
    return 0;
  }

  return limite - faturaAtual;
};

export const verificarAlertaLimite = (faturaAtual: number, limite: number): boolean => {
  if (limite === 0) {
    return false;
  }

  const percentual = calcularPercentualLimite(faturaAtual, limite);
  return percentual >= 80;
};
