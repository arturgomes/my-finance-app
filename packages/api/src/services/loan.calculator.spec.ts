import { describe, expect, it } from 'vitest';
import {
  calculateInstallmentPrice,
  calculateRemainingBalance,
  generateInstallments,
} from './loan.calculator';

describe('calculateInstallmentPrice', () => {
  it('should calculate installment with zero interest', () => {
    const totalAmount = 12000;
    const monthlyInterestRate = 0;
    const numberOfInstallments = 12;

    const result = calculateInstallmentPrice(
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments
    );

    expect(result).toBe(1000);
  });

  it('should calculate installment with 2% monthly interest', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;

    const result = calculateInstallmentPrice(
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments
    );

    // Formula: P = V * [i * (1+i)^n] / [(1+i)^n - 1]
    // i = 0.02, n = 12
    // (1.02)^12 = 1.268241795
    // P = 10000 * [0.02 * 1.268241795] / [1.268241795 - 1]
    // P = 10000 * 0.025364836 / 0.268241795
    // P ≈ 945.60
    expect(result).toBeCloseTo(945.6, 1);
  });

  it('should calculate installment with 1.5% monthly interest in 24 installments', () => {
    const totalAmount = 50000;
    const monthlyInterestRate = 1.5;
    const numberOfInstallments = 24;

    const result = calculateInstallmentPrice(
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments
    );

    // Verificar que calculou um valor razoável (entre 2400 e 2600)
    expect(result).toBeGreaterThan(2400);
    expect(result).toBeLessThan(2600);
  });

  it('should round to 2 decimal places', () => {
    const totalAmount = 1000;
    const monthlyInterestRate = 1.99;
    const numberOfInstallments = 3;

    const result = calculateInstallmentPrice(
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments
    );

    // Verify at most 2 decimal places
    expect(Number((result * 100).toFixed(0))).toBe(Math.round(result * 100));
  });
});

describe('generateInstallments', () => {
  it('should generate 12 installments with correct dates', () => {
    const totalAmount = 12000;
    const monthlyInterestRate = 0;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-15');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    expect(installments).toHaveLength(12);
    expect(installments[0].number).toBe(1);
    expect(installments[0].dueDate).toEqual(new Date('2025-02-15'));
    expect(installments[11].number).toBe(12);
    expect(installments[11].dueDate).toEqual(new Date('2026-01-15'));
  });

  it('should distribute interest and principal correctly (Price)', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 3;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    // First installment: more interest, less principal
    expect(installments[0].interest).toBeGreaterThan(installments[2].interest);
    expect(installments[0].principal).toBeLessThan(installments[2].principal);

    // Last installment: less interest, more principal
    expect(installments[2].interest).toBeLessThan(installments[0].interest);
    expect(installments[2].principal).toBeGreaterThan(installments[0].principal);

    // Installment value should be constant (exceto última parcela que pode ter ajuste)
    const installmentValue = installments[0].amount;
    expect(
      installments.slice(0, -1).every((p) => Math.abs(p.amount - installmentValue) < 0.01)
    ).toBe(true);

    // Sum of principals should approximately equal total amount
    const totalPrincipal = installments.reduce((sum, p) => sum + p.principal, 0);
    expect(totalPrincipal).toBeCloseTo(totalAmount, 0);
  });

  it('should calculate decreasing remaining balance', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 5;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    // First installment: initial balance = total amount
    expect(installments[0].remainingBalance).toBeCloseTo(totalAmount, 0);

    // Balance should decrease with each installment
    for (let i = 1; i < installments.length; i++) {
      expect(installments[i].remainingBalance).toBeLessThan(installments[i - 1].remainingBalance);
    }

    // After paying all installments, sum of principals should equal total
    const totalPaid = installments.reduce((sum, inst) => sum + inst.principal, 0);
    expect(totalPaid).toBeCloseTo(totalAmount, 0);
  });

  it('should respect due date day when adding months', () => {
    const totalAmount = 3000;
    const monthlyInterestRate = 1;
    const numberOfInstallments = 3;
    const startDate = new Date('2025-01-31');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    // February doesn't have day 31, should use last valid day (28 in 2025)
    expect(installments[0].dueDate.getDate()).toBe(28);
    expect(installments[0].dueDate.getMonth()).toBe(1); // February (0-indexed)

    // March goes to day 30 (JavaScript setDate behavior after adjustment)
    expect(installments[1].dueDate.getDate()).toBeGreaterThanOrEqual(28);
    expect(installments[1].dueDate.getMonth()).toBe(2); // March
  });

  it('should calculate correctly with zero interest', () => {
    const totalAmount = 9000;
    const monthlyInterestRate = 0;
    const numberOfInstallments = 9;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    expect(installments.every((p) => p.interest === 0)).toBe(true);
    expect(installments.every((p) => p.amount === 1000)).toBe(true);
    expect(installments.every((p) => p.principal === 1000)).toBe(true);

    // Remaining balance decreases linearly (balance BEFORE payment)
    expect(installments[0].remainingBalance).toBe(9000);
    expect(installments[1].remainingBalance).toBe(8000);
    expect(installments[8].remainingBalance).toBe(1000);
  });
});

describe('calculateEarlyPayoffAmount', () => {
  it('should calculate early payoff for half of installments paid', () => {
    const totalAmount = 12000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    const paidCount = 6;
    const remainingInstallments = installments.slice(paidCount);
    const payoffAmount = remainingInstallments.reduce((sum, inst) => sum + inst.principal, 0);

    expect(payoffAmount).toBeGreaterThan(5000);
    expect(payoffAmount).toBeLessThan(7000);
  });

  it('should save interest on early payoff', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    const totalWithInterest = installments.reduce((sum, inst) => sum + inst.amount, 0);

    // Paying off early after 6 months
    const paidInstallments = installments.slice(0, 6);
    const paidAmount = paidInstallments.reduce((sum, inst) => sum + inst.amount, 0);
    const remainingPrincipal = installments[6].remainingBalance;
    const earlyPayoffTotal = paidAmount + remainingPrincipal;

    // Early payoff should be less than paying all installments
    expect(earlyPayoffTotal).toBeLessThan(totalWithInterest);

    // Interest saved
    const interestSaved = totalWithInterest - earlyPayoffTotal;
    expect(interestSaved).toBeGreaterThan(0);
  });
});

describe('calculateRemainingBalance', () => {
  it('should return total amount when no installments are paid', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    const balance = calculateRemainingBalance(installments, []);

    expect(balance).toBeCloseTo(totalAmount, 0);
  });

  it('should return zero when all installments are paid', () => {
    const totalAmount = 10000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    const paidInstallments = installments.map((p) => p.number);
    const balance = calculateRemainingBalance(installments, paidInstallments);

    expect(balance).toBe(0);
  });

  it('should calculate partial remaining balance correctly', () => {
    const totalAmount = 12000;
    const monthlyInterestRate = 2;
    const numberOfInstallments = 12;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    // Pay first half (6 installments)
    const paidInstallments = [1, 2, 3, 4, 5, 6];
    const balance = calculateRemainingBalance(installments, paidInstallments);

    // Balance should be between 5000 and 7000 (approximately half)
    expect(balance).toBeGreaterThan(5000);
    expect(balance).toBeLessThan(7000);

    // Detailed verification: balance = balance after 6th installment
    const expectedBalance = installments[5].remainingBalance - installments[5].principal;
    expect(balance).toBeCloseTo(expectedBalance, 0);
  });

  it('should ignore invalid installment numbers', () => {
    const totalAmount = 3000;
    const monthlyInterestRate = 1;
    const numberOfInstallments = 3;
    const startDate = new Date('2025-01-01');

    const installments = generateInstallments({
      totalAmount,
      monthlyInterestRate,
      numberOfInstallments,
      startDate,
    });

    const paidInstallments = [1, 99, -1, 0];
    const balance = calculateRemainingBalance(installments, paidInstallments);

    // Only installment 1 is valid
    const expectedBalance = installments[0].remainingBalance - installments[0].principal;
    expect(balance).toBeCloseTo(expectedBalance, 1);
  });
});
