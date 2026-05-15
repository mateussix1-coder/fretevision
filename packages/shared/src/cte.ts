export function normalizeCte(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!/^\d{1,6}$/.test(text)) return null;
  const numberValue = Number.parseInt(text, 10);
  if (numberValue < 1 || numberValue > 999999) return null;
  return String(numberValue);
}
