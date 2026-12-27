/** MySQL отдаёт `decimal` строкой, чтобы не терять точность; модели нужны числа. */
const decimalTransformer = {
  from: (value: string | null): number | undefined => (value === null ? undefined : Number(value)),
  to: (value: number | undefined): number | null => value ?? null,
};

/** Общие настройки колонок с дробными количествами, весом и габаритами. */
export const DECIMAL_COLUMN = {
  precision: 12,
  scale: 3,
  transformer: decimalTransformer,
  type: "decimal",
} as const;
