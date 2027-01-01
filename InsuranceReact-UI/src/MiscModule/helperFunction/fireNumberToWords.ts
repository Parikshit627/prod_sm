const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function convert(number: number): string {
  if (number < 20) return ONES[number];
  if (number < 100) {
    return TENS[Math.floor(number / 10)] + (number % 10 ? ` ${ONES[number % 10]}` : '');
  }
  if (number < 1000) {
    return `${ONES[Math.floor(number / 100)]} Hundred${number % 100 ? ` ${convert(number % 100)}` : ''}`;
  }
  if (number < 100000) {
    return `${convert(Math.floor(number / 1000))} Thousand${number % 1000 ? ` ${convert(number % 1000)}` : ''}`;
  }
  if (number < 10000000) {
    return `${convert(Math.floor(number / 100000))} Lakh${number % 100000 ? ` ${convert(number % 100000)}` : ''}`;
  }
  return `${convert(Math.floor(number / 10000000))} Crore${number % 10000000 ? ` ${convert(number % 10000000)}` : ''}`;
}

export function amountInIndianWords(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const negative = value < 0;
  const rounded = Math.round(Math.abs(value) * 100) / 100;
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);
  const parts: string[] = [];
  parts.push(rupees === 0 ? 'Zero' : convert(rupees));
  parts.push('Rupees');
  if (paise > 0) {
    parts.push('and', convert(paise), 'Paise');
  }
  parts.push('Only');
  return (negative ? 'Minus ' : '') + parts.join(' ');
}

export function formatIndianCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  return `₹ ${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
