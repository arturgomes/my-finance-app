export type InstallmentDetails = {
  number: number;
  amount: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  dueDate: Date;
};

export type GenerateInstallmentsParams = {
  totalAmount: number;
  monthlyInterestRate: number;
  numberOfInstallments: number;
  startDate: Date;
};

export const calculateInstallmentPrice = (
  totalAmount: number,
  monthlyInterestRate: number,
  numberOfInstallments: number
): number => {
  if (monthlyInterestRate === 0) {
    return Math.round((totalAmount / numberOfInstallments) * 100) / 100;
  }

  const rate = monthlyInterestRate / 100;
  const factor = (1 + rate) ** numberOfInstallments;
  const installment = totalAmount * ((rate * factor) / (factor - 1));

  return Math.round(installment * 100) / 100;
};

const addMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  const targetDay = result.getDate();
  result.setMonth(result.getMonth() + months);

  // Se o dia mudou (ex: 31 Jan + 1 mês = 3 Mar), ajustar para último dia do mês
  if (result.getDate() !== targetDay) {
    result.setDate(0); // Vai para último dia do mês anterior
  }

  return result;
};

export const generateInstallments = (params: GenerateInstallmentsParams): InstallmentDetails[] => {
  const { totalAmount, monthlyInterestRate, numberOfInstallments, startDate } = params;

  const installmentAmount = calculateInstallmentPrice(
    totalAmount,
    monthlyInterestRate,
    numberOfInstallments
  );

  const rate = monthlyInterestRate / 100;
  let remainingBalance = totalAmount;
  const installments: InstallmentDetails[] = [];

  for (let i = 1; i <= numberOfInstallments; i++) {
    const interest = Math.round(remainingBalance * rate * 100) / 100;
    const dueDate = addMonths(startDate, i);
    const currentBalance = remainingBalance;

    // Ajuste na última parcela para compensar arredondamentos
    if (i === numberOfInstallments) {
      const adjustedPrincipal = remainingBalance;
      const adjustedAmount = Math.round((adjustedPrincipal + interest) * 100) / 100;

      installments.push({
        number: i,
        amount: adjustedAmount,
        principal: adjustedPrincipal,
        interest,
        remainingBalance: currentBalance,
        dueDate,
      });

      break;
    }

    const principal = Math.round((installmentAmount - interest) * 100) / 100;

    installments.push({
      number: i,
      amount: installmentAmount,
      principal,
      interest,
      remainingBalance: currentBalance,
      dueDate,
    });

    remainingBalance = Math.round((remainingBalance - principal) * 100) / 100;
  }

  return installments;
};

export const calculateRemainingBalance = (
  installments: InstallmentDetails[],
  paidInstallmentNumbers: number[]
): number => {
  if (paidInstallmentNumbers.length === 0) {
    return installments[0]?.remainingBalance ?? 0;
  }

  const validPaidNumbers = paidInstallmentNumbers.filter(
    (num) => num >= 1 && num <= installments.length
  );

  if (validPaidNumbers.length === 0) {
    return installments[0]?.remainingBalance ?? 0;
  }

  const maxPaid = Math.max(...validPaidNumbers);

  if (maxPaid >= installments.length) {
    return 0;
  }

  const lastPaidInstallment = installments[maxPaid - 1];
  return (
    Math.round((lastPaidInstallment.remainingBalance - lastPaidInstallment.principal) * 100) / 100
  );
};
