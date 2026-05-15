export function moneyToCents(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  const raw = String(input).trim().replace("R$", "").replace(/\s/g, "");
  if (!raw || raw === "-" || raw.toLowerCase() === "nan") return null;

  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw.replace(/,/g, "");

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const sign = normalized.startsWith("-") ? -1 : 1;
  const positive = normalized.replace("-", "");
  const [whole, decimal = ""] = positive.split(".");
  const centsText = `${decimal}00`.slice(0, 2);
  const third = decimal[2] ? Number(decimal[2]) : 0;
  const base = Number.parseInt(whole || "0", 10) * 100 + Number.parseInt(centsText || "0", 10);
  return sign * (third >= 5 ? base + 1 : base);
}

export function centsToMoneyBR(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const whole = Math.floor(abs / 100);
  const cents = String(abs % 100).padStart(2, "0");
  return `${sign}R$ ${whole.toLocaleString("pt-BR")},${cents}`;
}
