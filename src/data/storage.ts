import type { CalcRecord } from './records';

export interface InputBatch {
  batchId: string;
  date: string;
  material: string;
  grade: string;
  quantityKg: number;
  recycledKg: number;
  virginKg: number;
  electricityKwh: number;
  supplier: string;
  origin: string;
  destination: string;
  transportDistanceKm: number;
  transportMode: string;
}

const INPUT_KEY = 'carbon-intelligence-input-batches-v1';
const RECORD_KEY = 'carbon-intelligence-calculation-records-v1';
const DEMO_MODE_KEY = 'carbon-intelligence-demo-mode-v1';

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}
function write<T>(key: string, value: T) {
  if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
}

export function getInputBatches(): InputBatch[] { return read<InputBatch[]>(INPUT_KEY, []); }

export function getDemoMode(): boolean { return read<boolean>(DEMO_MODE_KEY, false); }
export function setDemoMode(enabled: boolean) {
  write(DEMO_MODE_KEY, enabled);
  window.dispatchEvent(new Event('carbon-mode-updated'));
}
export function saveInputBatches(rows: InputBatch[]) { write(INPUT_KEY, rows); window.dispatchEvent(new Event('carbon-data-updated')); }
export function clearInputBatches() { saveInputBatches([]); }

export function getStoredRecords(): CalcRecord[] { return read<CalcRecord[]>(RECORD_KEY, []); }
export function saveCalculatedRecords(rows: CalcRecord[]) {
  write(RECORD_KEY, rows);
  window.dispatchEvent(new Event('carbon-records-updated'));
}
export function appendCalculatedRecords(rows: CalcRecord[]) {
  // Keep the existing browser storage behavior
  saveCalculatedRecords([...rows, ...getStoredRecords()]);

  // Also send the new records to the Netlify function
  fetch("/api/carbon-save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ records: rows }),
  })
    .then(async (response) => {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Database save failed");
      }

      console.log("Carbon records saved to database:", data.savedCount);
    })
    .catch((error) => {
      console.error("Carbon database save failed:", error);
    });
}
export function clearCalculatedRecords() { saveCalculatedRecords([]); }
