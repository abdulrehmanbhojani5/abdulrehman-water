import { Types } from "mongoose";

export type MoneyInput = string | number | Types.Decimal128 | null | undefined;

/**
 * Decimal-safe money helpers. All arithmetic uses integer cents
 * (or paisa) to avoid JavaScript floating-point errors.
 * Storage uses MongoDB Decimal128 via mongoose.
 */

function toCents(value: MoneyInput): number {
  if (value === null || value === undefined || value === "") return 0;

  let str: string;
  if (typeof value === "object" && value !== null && "toString" in value) {
    str = value.toString();
  } else {
    str = String(value);
  }

  const normalized = str.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    throw new Error(`Invalid money value: ${str}`);
  }

  const negative = normalized.startsWith("-");
  const abs = negative ? normalized.slice(1) : normalized;
  const [whole, frac = ""] = abs.split(".");
  const fracPadded = (frac + "00").slice(0, 2);
  const cents = parseInt(whole, 10) * 100 + parseInt(fracPadded, 10);
  return negative ? -cents : cents;
}

function fromCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${negative ? "-" : ""}${whole}.${frac}`;
}

export function toDecimal128(value: MoneyInput): Types.Decimal128 {
  const cents = toCents(value);
  return Types.Decimal128.fromString(fromCents(cents));
}

export function decimalToString(value: MoneyInput): string {
  return fromCents(toCents(value));
}

export function decimalToNumber(value: MoneyInput): number {
  return toCents(value) / 100;
}

export function addMoney(...values: MoneyInput[]): Types.Decimal128 {
  const total = values.reduce<number>((sum, v) => sum + toCents(v), 0);
  return Types.Decimal128.fromString(fromCents(total));
}

export function subtractMoney(a: MoneyInput, b: MoneyInput): Types.Decimal128 {
  return Types.Decimal128.fromString(fromCents(toCents(a) - toCents(b)));
}

export function multiplyMoney(value: MoneyInput, qty: number): Types.Decimal128 {
  if (!Number.isInteger(qty)) {
    throw new Error("Quantity must be an integer for money multiplication");
  }
  return Types.Decimal128.fromString(fromCents(toCents(value) * qty));
}

export function compareMoney(a: MoneyInput, b: MoneyInput): number {
  return toCents(a) - toCents(b);
}

export function isZeroMoney(value: MoneyInput): boolean {
  return toCents(value) === 0;
}

export function isPositiveMoney(value: MoneyInput): boolean {
  return toCents(value) > 0;
}

export function formatMoney(
  value: MoneyInput,
  currency = "PKR",
  locale = "en-PK"
): string {
  const amount = decimalToNumber(value);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function paymentStatusFromAmounts(
  total: MoneyInput,
  paid: MoneyInput
): "paid" | "partial" | "unpaid" | "overpaid" {
  const remaining = toCents(total) - toCents(paid);
  if (remaining === 0) return "paid";
  if (remaining < 0) return "overpaid";
  if (toCents(paid) === 0) return "unpaid";
  return "partial";
}
