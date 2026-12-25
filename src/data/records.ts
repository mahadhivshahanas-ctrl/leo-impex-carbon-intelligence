import { calculate } from "./materials";
import { getStoredRecords, getDemoMode } from "./storage";

export interface CalcRecord {
  id: string;
  date: string;
  materialId: string;
  polymer: string;
  grade: string;
  quantityTonnes: number;
  co2eAvoidedTonnes: number;
  operator: string;
  ref: string;
}

// Seed records to populate dashboard and history
const seed: Array<{ date: string; materialId: string; qty: number; operator: string; ref: string }> = [
  { date: "2026-09-11", materialId: "PP-GF20",   qty: 10,   operator: "Priya S.",  ref: "LI-2026-0089" },
  { date: "2026-09-10", materialId: "PA6-PURE",  qty: 5,    operator: "Marco V.",  ref: "LI-2026-0088" },
  { date: "2026-09-09", materialId: "ABS-PURE",  qty: 8,    operator: "Priya S.",  ref: "LI-2026-0087" },
  { date: "2026-09-08", materialId: "PA66-GF30", qty: 12,   operator: "Tariq H.",  ref: "LI-2026-0086" },
  { date: "2026-09-07", materialId: "HDPE-PURE", qty: 20,   operator: "Marco V.",  ref: "LI-2026-0085" },
  { date: "2026-09-05", materialId: "PP-GF30",   qty: 7.5,  operator: "Priya S.",  ref: "LI-2026-0084" },
  { date: "2026-09-04", materialId: "PET-PURE",  qty: 15,   operator: "Tariq H.",  ref: "LI-2026-0083" },
  { date: "2026-09-03", materialId: "ABS-PC50",  qty: 4,    operator: "Marco V.",  ref: "LI-2026-0082" },
  { date: "2026-09-02", materialId: "PA6-GF30",  qty: 9,    operator: "Priya S.",  ref: "LI-2026-0081" },
  { date: "2026-09-01", materialId: "PP-PURE",   qty: 18,   operator: "Tariq H.",  ref: "LI-2026-0080" },
  { date: "2026-08-30", materialId: "PC-PURE",   qty: 3,    operator: "Marco V.",  ref: "LI-2026-0079" },
  { date: "2026-08-28", materialId: "PP-GF40",   qty: 6,    operator: "Priya S.",  ref: "LI-2026-0078" },
  { date: "2026-08-27", materialId: "LDPE-PURE", qty: 11,   operator: "Tariq H.",  ref: "LI-2026-0077" },
  { date: "2026-08-25", materialId: "PA66-PURE", qty: 8,    operator: "Marco V.",  ref: "LI-2026-0076" },
  { date: "2026-08-22", materialId: "PP-TD20",   qty: 14,   operator: "Priya S.",  ref: "LI-2026-0075" },
];

export const RECORDS: CalcRecord[] = seed.map((s, i) => {
  const result = calculate(s.materialId, s.qty);
  const mat = result?.material;
  return {
    id: `REC-${String(i + 1).padStart(4, "0")}`,
    date: s.date,
    materialId: s.materialId,
    polymer: mat?.polymer ?? "",
    grade: mat?.grade ?? "",
    quantityTonnes: s.qty,
    co2eAvoidedTonnes: result ? parseFloat(result.co2eAvoidedTonnes.toFixed(3)) : 0,
    operator: s.operator,
    ref: s.ref,
  };
});

export function getAllRecords(): CalcRecord[] {
  const stored = getStoredRecords();
  return getDemoMode() ? [...stored, ...RECORDS] : stored;
}

export function getTotalStats() {
  const records = getAllRecords();
  const totalMaterial = records.reduce((sum, r) => sum + r.quantityTonnes, 0);
  const totalCO2e = records.reduce((sum, r) => sum + r.co2eAvoidedTonnes, 0);

  const byPolymer: Record<string, { qty: number; co2e: number }> = {};
  for (const r of records) {
    if (!byPolymer[r.polymer]) byPolymer[r.polymer] = { qty: 0, co2e: 0 };
    byPolymer[r.polymer].qty += r.quantityTonnes;
    byPolymer[r.polymer].co2e += r.co2eAvoidedTonnes;
  }

  return { totalMaterial, totalCO2e, byPolymer };
}
