// Simulação de financiamento. Não inclui seguros (MIP/DFI), tarifa nem TR.
export const monthlyRate = (annualPercent) => (1 + annualPercent / 100) ** (1 / 12) - 1;

export function simulate({ price, down, years, annualRate, system = 'SAC' }) {
  const loan = Math.max(0, price - down);
  const n = Math.max(1, Math.round(years * 12));
  const i = monthlyRate(annualRate);
  let first; let last; let total = 0;
  if (system === 'SAC') {
    const amort = loan / n;
    first = amort + loan * i;
    last = amort + amort * i;
    total = ((first + last) / 2) * n;
  } else {
    first = i === 0 ? loan / n : (loan * i) / (1 - (1 + i) ** -n);
    last = first;
    total = first * n;
  }
  return {
    loan, first, last, total, interest: total - loan,
    // Bancos costumam limitar a parcela a 30% da renda bruta.
    income: first / 0.3,
  };
}

// Quanto uma renda comporta: parcela inicial (SAC) de até 30% da renda bruta.
export function affordable({ income, down, years, annualRate }) {
  const n = years * 12;
  const loan = (income * 0.3) / (1 / n + monthlyRate(annualRate));
  return { loan, price: loan + down };
}
