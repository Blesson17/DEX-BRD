import { QuoteRecord } from '../types/crm';

export function formatCurrency(amount: number, includeCents = true): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: includeCents ? 2 : 0,
    maximumFractionDigits: includeCents ? 2 : 0,
  }).format(amount);
}

export function formatCompactCurrency(amount: number): string {
  if (amount >= 1000) {
    const k = amount / 1000;
    return `$${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return formatCurrency(amount, false);
}

export function calculateQuoteTotals(quote: QuoteRecord) {
  const grossSubtotal = quote.lineItems.reduce((sum, item) => {
    const unitAfterDiscount = item.unitPrice * (1 - item.discountPercent / 100);
    return sum + unitAfterDiscount * item.qty;
  }, 0);
  const taxAmount = grossSubtotal * (quote.taxRatePercent / 100);
  const grandTotal = grossSubtotal + taxAmount;
  return {
    grossSubtotal,
    taxAmount,
    grandTotal,
  };
}

export function getNowFormatted(): string {
  const now = new Date();
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const day = String(now.getDate()).padStart(2, '0');
  const mon = months[now.getMonth()];
  const yr = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${day} ${mon} ${yr} • ${hh}:${mm}:${ss}`;
}

export function getShortTimestamp(): string {
  const now = new Date();
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const day = String(now.getDate()).padStart(2, '0');
  const mon = months[now.getMonth()];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${mon} ${day}, ${hh}:${mm}`;
}

export function generateAuditHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (
    part(h1) +
    part(h2) +
    part(h1 ^ 0x9e3779b9) +
    part(h2 ^ 0x85ebca6b) +
    part(h1 + h2) +
    part(h1 ^ h2) +
    part(h2 + 0x1234567) +
    part(h1 + 0x7654321)
  );
}
