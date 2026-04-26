// RTE: Provides shared job display formatters used by server and client-safe UI modules.
// Boundary: pure formatting only; must not fetch, mutate state, or render JSX.
export type AirconUnitSummary = {
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  btu: number | null;
} | null;

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Bangkok',
  }).format(new Date(value));
}

export function formatAirconUnit(unit: AirconUnitSummary) {
  if (!unit) {
    return 'ยังไม่ระบุเครื่องแอร์';
  }

  const name = [unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || 'ไม่ระบุรุ่น';
  return unit.btu ? `${name} (${unit.btu} BTU)` : name;
}
