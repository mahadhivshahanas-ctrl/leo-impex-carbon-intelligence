
import { useEffect, useMemo, useState } from "react";
import {
  MATERIALS,
  getUniquePolymers,
  getMaterialsByPolymer,
  calculate,
  calculateBlended,
  getFactorStatusLabel,
  type FactorStatus,
} from "../data/materials";
import type { CalcRecord } from "../data/records";
import {
  appendCalculatedRecords,
  getInputBatches,
  type InputBatch,
} from "../data/storage";

const C = {
  bg: "#24272C",
  card: "#191B20",
  card2: "#202329",
  border: "#3A3D42",
  orange: "#F58216",
  orangeDark: "#D96B10",
  orangeMuted: "#30271F",
  white: "#FFFFFF",
  grey: "#D8D8D8",
  red: "#ef4444",
  redBg: "#2d1010",
};

function fmt(n: number, dec = 3) {
  return Number.isFinite(n)
    ? n.toLocaleString("en-GB", {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      })
    : "—";
}

type Result = ReturnType<typeof calculate>;

function statusColor(status?: FactorStatus) {
  if (status === "source-based") return C.orange;
  if (status === "derived") return C.grey;
  if (status === "screening") return C.orange;
  if (status === "missing") return C.red;
  return C.grey;
}

function FactorRow({
  label,
  factor,
  meta,
  source,
}: {
  label: string;
  factor: number;
  meta?: NonNullable<Result>["virginFactorMeta"];
  source?: NonNullable<Result>["virginSource"];
}) {
  const status = meta?.status;

  return (
    <div
      className="rounded-xl px-4 py-3.5 space-y-2 text-xs"
      style={{
        background: C.card2,
        border: `1px solid ${C.border}`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <span style={{ color: C.grey }}>{label}</span>

        <span className="mono font-semibold" style={{ color: C.white }}>
          {fmt(factor, 2)} kgCO₂e/kg
        </span>
      </div>

      {source && (
        <p style={{ color: C.grey }}>
          {source.shortName} · {source.geography} ·{" "}
          {meta?.year ?? "year n/a"}
        </p>
      )}

      {status && (
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-1 rounded-md mono text-[10px]"
            style={{
              background: `${statusColor(status)}18`,
              color: statusColor(status),
            }}
          >
            {getFactorStatusLabel(status)}
          </span>

          {meta?.confidence && (
            <span style={{ color: C.grey }}>
              Confidence: {meta.confidence}
            </span>
          )}
        </div>
      )}

      {meta?.notes && (
        <p className="italic" style={{ color: C.grey }}>
          {meta.notes}
        </p>
      )}
    </div>
  );
}

function ReviewBanner({ result }: { result: NonNullable<Result> }) {
  if (!result.requiresReview) return null;

  return (
    <div
      className="rounded-xl border p-4"
      style={{
        background: C.orangeMuted,
        borderColor: `${C.orange}66`,
      }}
    >
      <p
        className="mono text-xs tracking-widest font-bold"
        style={{ color: C.orange }}
      >
        DATA REVIEW REQUIRED
      </p>

      <div className="mt-2 space-y-1">
        {result.reviewFlags.map((flag, index) => (
          <p key={index} className="text-xs" style={{ color: C.grey }}>
            • {flag}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function Calculator() {
  const polymers = useMemo(() => getUniquePolymers(), []);

  const [polymer, setPolymer] = useState(polymers[0] ?? "");
  const [materialId, setMaterialId] = useState("");
  const [quantity, setQuantity] = useState("10");

  const [result, setResult] = useState<Result>(null);
  const [error, setError] = useState("");

  const [sessionRecords, setSessionRecords] = useState<CalcRecord[]>([]);

  const [inputBatches, setInputBatches] = useState<InputBatch[]>(
    getInputBatches()
  );

  const [importMessage, setImportMessage] = useState("");
  const [calculatingImported, setCalculatingImported] = useState(false);

  const grades = useMemo(
    () => getMaterialsByPolymer(polymer),
    [polymer]
  );

  useEffect(() => {
    if (!grades.some((g) => g.id === materialId)) {
      setMaterialId(grades[0]?.id ?? "");
      setResult(null);
    }
  }, [grades, materialId]);

  useEffect(() => {
    const sync = () => {
      setInputBatches(getInputBatches());
    };

    window.addEventListener("carbon-data-updated", sync);

    return () => {
      window.removeEventListener("carbon-data-updated", sync);
    };
  }, []);

  const selectedMat = MATERIALS.find((m) => m.id === materialId);

  function handlePolymerChange(p: string) {
    setError("");
    setResult(null);
    setPolymer(p);
  }

  function createRecord(
    r: NonNullable<Result>,
    qty: number,
    reference: string,
    operator = "You"
  ): CalcRecord {
    return {
      id: `REC-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString().slice(0, 10),
      materialId: r.material.id,
      polymer: r.material.polymer,
      grade: r.material.grade,
      quantityTonnes: qty,
      co2eAvoidedTonnes: Number(r.co2eAvoidedTonnes.toFixed(3)),
      operator,
      ref: reference,
    };
  }

  function handleCalculate() {
    setError("");
    setResult(null);

    const qty = Number(quantity);

    if (!materialId) {
      setError(
        "No material is selected. Please choose a polymer and grade."
      );
      return;
    }

    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Enter a quantity greater than 0 tonnes.");
      return;
    }

    try {
      const r = calculate(materialId, qty);

      if (!r) {
        setError(
          `The calculation engine could not find emission factors for ${materialId}. Check the Material Database.`
        );
        return;
      }

      if (!Number.isFinite(r.co2eAvoidedTonnes)) {
        setError(
          "The calculation returned an invalid CO₂e value. Check the emission factors."
        );
        return;
      }

      setResult(r);

      const newRecord = createRecord(r, qty, `CALC-${Date.now()}`);

      setSessionRecords((prev) => [newRecord, ...prev]);

      appendCalculatedRecords([newRecord]);
    } catch (err) {
      console.error("Carbon calculator error:", err);

      setError(
        `Calculator error: ${
          err instanceof Error ? err.message : "Unexpected calculation error"
        }`
      );
    }
  }

  function calculateImportedData() {
    setImportMessage("");
    setError("");

    if (inputBatches.length === 0) {
      setImportMessage(
        "No imported batches are available. Go to Data Input first."
      );
      return;
    }

    setCalculatingImported(true);

    try {
      const newRecords: CalcRecord[] = [];

      for (const batch of inputBatches) {
        if (!batch.material) continue;

        if (!Number.isFinite(batch.quantityKg) || batch.quantityKg <= 0) {
          continue;
        }

        const quantityTonnes = batch.quantityKg / 1000;

        let calculation: ReturnType<typeof calculate> = null;

        const hasBlendData =
          batch.recycledKg >= 0 &&
          batch.virginKg >= 0 &&
          Math.abs(
            batch.recycledKg + batch.virginKg - batch.quantityKg
          ) <= 0.001;

        if (hasBlendData) {
          const blended = calculateBlended({
            materialId: batch.material,
            totalQuantityKg: batch.quantityKg,
            recycledKg: batch.recycledKg,
            virginKg: batch.virginKg,
          });

          if (blended) {
            calculation = {
              ...blended,
              quantityTonnes: blended.totalQuantityTonnes,
              quantityKg: blended.totalQuantityKg,
              recyclingKgCO2e: blended.actualPathwayKgCO2e,
            };
          }
        } else {
          calculation = calculate(batch.material, quantityTonnes);
        }

        if (!calculation) continue;

        const record = createRecord(
          calculation,
          quantityTonnes,
          batch.batchId,
          batch.supplier || "Imported batch"
        );

        newRecords.push(record);
      }

      if (newRecords.length === 0) {
        setImportMessage(
          "No valid batches could be calculated. Check Material ID, Quantity, Recycled kg and Virgin kg."
        );
        return;
      }

      appendCalculatedRecords(newRecords);

      setImportMessage(
        `${newRecords.length} batch calculation${
          newRecords.length === 1 ? "" : "s"
        } completed and saved.`
      );
    } catch (err) {
      console.error("Imported calculation error:", err);

      setImportMessage(
        "Some imported rows could not be calculated. Check the material IDs and quantities."
      );
    } finally {
      setCalculatingImported(false);
    }
  }

  const totalImportedKg = inputBatches.reduce(
    (sum, row) => sum + row.quantityKg,
    0
  );

  return (
    <div
      className="fade-in max-w-6xl space-y-7"
      style={{ color: C.white }}
    >
      {/* HEADER */}
      <div>
        <p
          className="mono text-xs tracking-widest mb-1.5 font-bold"
          style={{ color: C.orange }}
        >
          CALCULATOR
        </p>

        <h1
          className="text-4xl font-bold tracking-tight"
          style={{ color: C.white }}
        >
          Carbon Savings Calculator
        </h1>

        <p className="mt-1.5 text-sm" style={{ color: C.grey }}>
          Material CO₂e avoided = virgin baseline − reprocessed pathway.
        </p>
      </div>

      {/* IMPORTED DATA */}
      {inputBatches.length > 0 && (
        <div
          className="rounded-2xl border p-6"
          style={{ background: C.card, borderColor: C.border }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p
                className="mono text-xs tracking-widest font-bold"
                style={{ color: C.orange }}
              >
                STORED INPUT DATA
              </p>

              <p className="text-sm mt-1" style={{ color: C.white }}>
                {inputBatches.length} batch
                {inputBatches.length !== 1 ? "es" : ""} ·{" "}
                {fmt(totalImportedKg / 1000, 3)} t available from Data Input.
              </p>

              <p className="text-xs mt-1" style={{ color: C.grey }}>
                Input data is not calculated until you press the button.
              </p>
            </div>

            <button
              type="button"
              onClick={calculateImportedData}
              disabled={calculatingImported}
              className="px-5 py-3 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                background: C.orange,
                color: C.white,
              }}
            >
              {calculatingImported
                ? "CALCULATING..."
                : "CALCULATE IMPORTED DATA"}
            </button>
          </div>

          {importMessage && (
            <div
              className="mt-4 rounded-lg px-4 py-3 text-xs"
              style={{
                background: C.orangeMuted,
                color: C.white,
              }}
            >
              {importMessage}
            </div>
          )}
        </div>
      )}

      {/* CALCULATOR GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT PANEL */}
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{ background: C.card, borderColor: C.border }}
        >
          <p
            className="mono text-xs tracking-widest font-bold"
            style={{ color: C.orange }}
          >
            MATERIAL SELECTION
          </p>

          {/* POLYMER */}
          <div>
            <label
              className="block text-xs font-semibold mb-2.5"
              style={{ color: C.white }}
            >
              Polymer Family
            </label>

            <div className="flex flex-wrap gap-2">
              {polymers.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => handlePolymerChange(p)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                  style={{
                    background: polymer === p ? C.orange : C.card2,
                    color: C.white,
                    border: `1px solid ${
                      polymer === p ? C.orange : C.border
                    }`,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* GRADE */}
          <div>
            <label
              className="block text-xs font-semibold mb-2"
              style={{ color: C.white }}
            >
              Grade / Blend
            </label>

            <select
              value={materialId}
              onChange={(e) => {
                setError("");
                setResult(null);
                setMaterialId(e.target.value);
              }}
              className="w-full rounded-xl px-4 py-3 text-sm font-medium border appearance-none"
              style={{
                background: C.card2,
                borderColor: C.border,
                color: C.white,
                colorScheme: "dark",
              }}
            >
              {grades.length === 0 ? (
                <option value="">No grades available</option>
              ) : (
                grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.description}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* MATERIAL INFO */}
          {selectedMat && (
            <div
              className="rounded-xl px-4 py-3 text-xs space-y-2 border"
              style={{ background: C.card2, borderColor: C.border }}
            >
              {selectedMat.filler && (
                <div className="flex justify-between">
                  <span style={{ color: C.grey }}>Filler</span>
                  <span className="mono" style={{ color: C.white }}>
                    {selectedMat.filler} {selectedMat.fillerPercentage}%
                  </span>
                </div>
              )}

              <div className="flex justify-between gap-4">
                <span style={{ color: C.grey }}>Applications</span>
                <span className="text-right" style={{ color: C.white }}>
                  {selectedMat.applications.slice(0, 2).join(", ")}
                </span>
              </div>

              <div className="flex justify-between">
                <span style={{ color: C.grey }}>Material ID</span>
                <span className="mono" style={{ color: C.orange }}>
                  {selectedMat.id}
                </span>
              </div>
            </div>
          )}

          {/* QUANTITY */}
          <div>
            <label
              className="block text-xs font-semibold mb-2"
              style={{ color: C.white }}
            >
              Quantity (tonnes)
            </label>

            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0.001"
                step="0.5"
                value={quantity}
                onChange={(e) => {
                  setError("");
                  setResult(null);
                  setQuantity(e.target.value);
                }}
                className="flex-1 rounded-xl px-4 py-3 text-sm font-medium border"
                style={{
                  background: C.card2,
                  borderColor: C.border,
                  color: C.white,
                  colorScheme: "dark",
                }}
              />

              <span
                className="mono text-sm px-4 py-3 rounded-xl border"
                style={{
                  background: C.bg,
                  borderColor: C.border,
                  color: C.white,
                }}
              >
                t
              </span>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div
              className="text-xs px-3 py-3 rounded-lg border"
              style={{
                background: C.redBg,
                borderColor: C.red,
                color: "#ff6b6b",
              }}
            >
              {error}
            </div>
          )}

          {/* CALCULATE BUTTON */}
          <button
            type="button"
            onClick={handleCalculate}
            className="w-full py-3.5 rounded-xl font-bold text-sm tracking-widest hover:opacity-90 transition-opacity"
            style={{
              background: C.orange,
              color: C.white,
            }}
          >
            CALCULATE CO₂e AVOIDED
          </button>
        </div>

        {/* RIGHT PANEL */}
        {result ? (
          <div
            className="rounded-2xl border p-6 space-y-5 fade-in"
            style={{ background: C.card, borderColor: C.border }}
          >
            <div>
              <p
                className="mono text-xs tracking-widest mb-1 font-bold"
                style={{ color: C.orange }}
              >
                RESULT
              </p>

              <p className="text-sm font-medium" style={{ color: C.white }}>
                {result.quantityTonnes} t · {result.material.description}
              </p>
            </div>

            <ReviewBanner result={result} />

            {/* MAIN RESULT */}
            <div
              className="rounded-2xl p-6 border"
              style={{
                background:
                  result.co2eAvoidedKg >= 0 ? C.orangeMuted : C.redBg,
                borderColor:
                  result.co2eAvoidedKg >= 0 ? C.orange : C.red,
              }}
            >
              <p
                className="mono text-xs tracking-widest mb-2 font-bold"
                style={{
                  color:
                    result.co2eAvoidedKg >= 0 ? C.orange : "#ff6b6b",
                }}
              >
                {result.co2eAvoidedKg >= 0
                  ? "CO₂e AVOIDED"
                  : "REVIEW REQUIRED"}
              </p>

              <p
                className="text-6xl font-bold tracking-tight leading-none"
                style={{
                  color:
                    result.co2eAvoidedKg >= 0 ? C.white : "#ff6b6b",
                }}
              >
                {fmt(result.co2eAvoidedTonnes)}
              </p>

              <p className="mono text-sm mt-1.5" style={{ color: C.orange }}>
                tonnes CO₂e
              </p>

              <p className="text-xs mt-3" style={{ color: C.grey }}>
                {fmt(result.savingsPct, 2)}% material emissions difference
              </p>
            </div>

            {/* BREAKDOWN */}
            <div className="space-y-2">
              <p
                className="mono text-xs tracking-widest font-bold"
                style={{ color: C.orange }}
              >
                CALCULATION BREAKDOWN
              </p>

              {[
                [
                  "Baseline (virgin production)",
                  result.baselineKgCO2e / 1000,
                  C.white,
                ],
                [
                  "Recycled / reprocessed pathway",
                  result.recyclingKgCO2e / 1000,
                  C.grey,
                ],
                [
                  "CO₂e avoided",
                  result.co2eAvoidedTonnes,
                  result.co2eAvoidedKg >= 0 ? C.orange : "#ff6b6b",
                ],
              ].map(([label, value, color]) => (
                <div
                  key={String(label)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl border"
                  style={{
                    background: C.card2,
                    borderColor: C.border,
                  }}
                >
                  <span className="text-xs" style={{ color: C.grey }}>
                    {label}
                  </span>

                  <span
                    className="mono text-xs font-semibold"
                    style={{ color: String(color) }}
                  >
                    {fmt(Number(value), 3)} tCO₂e
                  </span>
                </div>
              ))}
            </div>

            {/* FORMULA */}
            <div
              className="rounded-xl p-4 border"
              style={{
                background: C.bg,
                borderColor: C.border,
              }}
            >
              <p
                className="mono text-xs tracking-widest mb-2.5 font-bold"
                style={{ color: C.orange }}
              >
                FORMULA
              </p>

              <div
                className="mono text-xs space-y-2 leading-relaxed"
                style={{ color: C.grey }}
              >
                <p>
                  {result.quantityTonnes} t × 1,000 × {result.virginFactor} =
                  {" "}
                  {fmt(result.baselineKgCO2e, 0)} kgCO₂e baseline
                </p>

                <p>
                  {result.quantityTonnes} t × 1,000 × {result.recycledFactor} =
                  {" "}
                  {fmt(result.recyclingKgCO2e, 0)} kgCO₂e reprocessed pathway
                </p>

                <p
                  className="pt-2 border-t"
                  style={{ borderColor: C.border }}
                >
                  {fmt(result.baselineKgCO2e, 0)} −{" "}
                  {fmt(result.recyclingKgCO2e, 0)} ={" "}
                  <strong style={{ color: C.orange }}>
                    {fmt(result.co2eAvoidedKg, 0)} kgCO₂e
                  </strong>
                </p>
              </div>
            </div>

            {/* SOURCES */}
            <div className="space-y-2">
              <p
                className="mono text-xs tracking-widest font-bold"
                style={{ color: C.orange }}
              >
                FACTOR PROVENANCE
              </p>

              <FactorRow
                label="Virgin emission factor"
                factor={result.virginFactor}
                meta={result.virginFactorMeta}
                source={result.virginSource}
              />

              <FactorRow
                label="Reprocessed emission factor"
                factor={result.recycledFactor}
                meta={result.recycledFactorMeta}
                source={result.recycledSource}
              />
            </div>

            {/* METHOD NOTE */}
            <div
              className="rounded-xl px-4 py-3 text-xs border"
              style={{
                background: C.card2,
                borderColor: C.border,
                color: C.grey,
              }}
            >
              <strong style={{ color: C.orange }}>Method:</strong>{" "}
              this calculation compares the all-virgin material baseline with
              the reprocessed material pathway. Electricity and transport are
              not silently deducted from this primary material CO₂e avoided
              result.
            </div>
          </div>
        ) : (
          <div
            className="rounded-2xl border p-10 flex flex-col items-center justify-center gap-4 min-h-72"
            style={{
              background: C.card,
              borderColor: C.border,
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{
                background: C.orangeMuted,
                border: `1px solid ${C.orange}`,
              }}
            >
              <span className="text-3xl" style={{ color: C.orange }}>
                ⚖
              </span>
            </div>

            <div className="text-center">
              <p className="text-sm font-bold" style={{ color: C.white }}>
                Ready to calculate
              </p>

              <p className="text-xs mt-1" style={{ color: C.grey }}>
                Choose a grade, enter tonnes, then press Calculate.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SESSION HISTORY */}
      {sessionRecords.length > 0 && (
        <div
          className="rounded-2xl border p-6 fade-in"
          style={{ background: C.card, borderColor: C.border }}
        >
          <div className="flex items-center justify-between mb-4">
            <p
              className="mono text-xs tracking-widest font-bold"
              style={{ color: C.orange }}
            >
              THIS SESSION
            </p>

            <span
              className="mono text-xs px-2 py-1 rounded"
              style={{
                background: C.orangeMuted,
                color: C.orange,
              }}
            >
              {sessionRecords.length} calculation
              {sessionRecords.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {[
                    "Polymer",
                    "Grade",
                    "Quantity",
                    "CO₂e Avoided",
                    "Ref",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left pb-2 pr-6 mono tracking-wider font-bold"
                      style={{ color: C.grey }}
                    >
                      {h.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {sessionRecords.map((r) => (
                  <tr
                    key={r.id}
                    style={{ borderBottom: `1px solid ${C.border}` }}
                  >
                    <td className="py-2.5 pr-6" style={{ color: C.white }}>
                      {r.polymer}
                    </td>

                    <td
                      className="py-2.5 pr-6 font-medium"
                      style={{ color: C.white }}
                    >
                      {r.grade}
                    </td>

                    <td className="py-2.5 pr-6 mono" style={{ color: C.grey }}>
                      {r.quantityTonnes} t
                    </td>

                    <td
                      className="py-2.5 pr-6 mono font-semibold"
                      style={{
                        color:
                          r.co2eAvoidedTonnes >= 0
                            ? C.orange
                            : "#ff6b6b",
                      }}
                    >
                      {r.co2eAvoidedTonnes.toFixed(3)} tCO₂e
                    </td>

                    <td className="py-2.5 mono" style={{ color: C.grey }}>
                      {r.ref}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRACEABILITY NOTE */}
      <div
        className="rounded-xl border px-4 py-3 text-xs"
        style={{
          background: C.card,
          borderColor: C.border,
          color: C.grey,
        }}
      >
        <strong style={{ color: C.orange }}>Traceability:</strong>{" "}
        calculations are generated by the deterministic carbon calculation
        engine. Results are stored as calculation records. Factor provenance
        and review status are maintained separately in the material database.
      </div>
    </div>
  );
}
