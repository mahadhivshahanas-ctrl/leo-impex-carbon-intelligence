
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  getInputBatches,
  saveInputBatches,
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

const headers = [
  "Batch ID",
  "Material",
  "Grade",
  "Quantity kg",
  "Recycled kg",
  "Virgin kg",
  "Electricity kWh",
  "Supplier",
  "Origin",
  "Destination",
  "Transport distance km",
  "Transport mode",
];

function num(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function mapRow(
  row: Record<string, unknown>,
  index: number
): InputBatch {
  const get = (...keys: string[]) => {
    const key = Object.keys(row).find((k) =>
      keys.includes(k.trim().toLowerCase())
    );

    return key ? row[key] : "";
  };

  return {
    batchId: String(
      get("batch id", "batchid", "batch") ||
        `BATCH-${index + 1}`
    ),

    date: String(
      get("date") ||
        new Date().toISOString().slice(0, 10)
    ),

    material: String(
      get("material", "material id", "materialid") || ""
    ),

    grade: String(get("grade", "blend") || ""),

    quantityKg: num(
      get("quantity kg", "quantity", "quantity_kg")
    ),

    recycledKg: num(
      get("recycled kg", "recycled", "recycled_kg")
    ),

    virginKg: num(
      get("virgin kg", "virgin", "virgin_kg")
    ),

    electricityKwh: num(
      get("electricity kwh", "electricity", "electricity_kwh")
    ),

    supplier: String(get("supplier") || ""),
    origin: String(get("origin") || ""),
    destination: String(get("destination") || ""),

    transportDistanceKm: num(
      get(
        "transport distance km",
        "distance km",
        "transport_distance_km"
      )
    ),

    transportMode: String(
      get("transport mode", "mode") || "Road"
    ),
  };
}

export default function DataInput() {
  const [rows, setRows] = useState<InputBatch[]>(getInputBatches());
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"manual" | "excel">("manual");

  const emptyForm: InputBatch = {
    batchId: "",
    date: new Date().toISOString().slice(0, 10),
    material: "",
    grade: "",
    quantityKg: 0,
    recycledKg: 0,
    virginKg: 0,
    electricityKwh: 0,
    supplier: "",
    origin: "",
    destination: "",
    transportDistanceKm: 0,
    transportMode: "Road",
  };

  const [form, setForm] = useState<InputBatch>(emptyForm);

  const updateForm = (
    key: keyof InputBatch,
    value: string | number
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // MANUAL ENTRY
  function addManual() {
    setMessage("");

    if (
      !form.material.trim() ||
      !form.quantityKg ||
      form.quantityKg <= 0
    ) {
      setMessage(
        "Enter a material and a quantity greater than 0."
      );
      return;
    }

    if (form.recycledKg < 0 || form.virginKg < 0) {
      setMessage(
        "Recycled and Virgin quantities cannot be negative."
      );
      return;
    }

    if (
      Math.abs(
        form.recycledKg + form.virginKg - form.quantityKg
      ) > 0.001
    ) {
      setMessage(
        "Recycled kg + Virgin kg must equal Quantity kg."
      );
      return;
    }

    const batch: InputBatch = {
      ...form,
      material: form.material.trim(),
      grade: form.grade.trim(),
      batchId:
        form.batchId.trim() || `BATCH-${Date.now()}`,
      date:
        form.date || new Date().toISOString().slice(0, 10),
    };

    const next = [batch, ...rows];

    saveInputBatches(next);
    setRows(next);

    setForm({
      ...emptyForm,
      batchId: "",
    });

    setMessage(
      "Batch saved. Go to Calculator to calculate it."
    );
  }

  // SYNC STORED DATA
  useEffect(() => {
    const sync = () => {
      setRows(getInputBatches());
    };

    window.addEventListener("carbon-data-updated", sync);

    return () => {
      window.removeEventListener("carbon-data-updated", sync);
    };
  }, []);

  // EXCEL IMPORT
  function handleExcel(file?: File) {
    if (!file) return;

    setMessage("");

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result, {
          type: "array",
        });

        if (!wb.SheetNames.length) {
          setMessage(
            "The Excel file does not contain a worksheet."
          );
          return;
        }

        const sheet = wb.Sheets[wb.SheetNames[0]];

        const imported = XLSX.utils
          .sheet_to_json<Record<string, unknown>>(sheet, {
            defval: "",
          })
          .map(mapRow)
          .filter(
            (r) =>
              r.quantityKg > 0 &&
              r.material.trim() !== ""
          );

        if (imported.length === 0) {
          setMessage(
            "No valid rows were found. Check that Material and Quantity kg are filled."
          );
          return;
        }

        // Append imported rows without deleting existing rows.
        const existing = getInputBatches();
        const combined = [...imported, ...existing];

        saveInputBatches(combined);
        setRows(combined);

        setMessage(
          `${imported.length} row(s) imported successfully. Go to Calculator to calculate them.`
        );
      } catch (error) {
        console.error("Excel import error:", error);

        setMessage(
          "Could not read this Excel file. Please check the column names and file format."
        );
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // REMOVE ONE ROW
  function remove(id: string) {
    const next = rows.filter((r) => r.batchId !== id);

    saveInputBatches(next);
    setRows(next);

    setMessage("Batch removed.");
  }

  // CLEAR ALL
  function clear() {
    if (!window.confirm("Are you sure you want to clear all stored input batches?")) {
      return;
    }

    saveInputBatches([]);
    setRows([]);

    setMessage("Uploaded data cleared.");
  }

  const totalKg = rows.reduce(
    (sum, r) => sum + r.quantityKg,
    0
  );

  const inputStyle: React.CSSProperties = {
    background: C.card2,
    borderColor: C.border,
    color: C.white,
  };

  const labelStyle: React.CSSProperties = {
    color: C.grey,
  };

  const fieldClass =
    "w-full rounded-xl px-3 py-2.5 text-sm border focus:outline-none focus:ring-1";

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
          DATA INPUT
        </p>

        <h1
          className="text-4xl font-bold tracking-tight"
          style={{ color: C.white }}
        >
          Upload Operational Data
        </h1>

        <p
          className="mt-1.5 text-sm"
          style={{ color: C.grey }}
        >
          Enter or upload material data. Carbon calculations
          are performed separately in the Calculator.
        </p>
      </div>

      {/* INPUT CARD */}
      <div
        className="rounded-2xl border p-6"
        style={{
          background: C.card,
          borderColor: C.border,
        }}
      >
        {/* TABS */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("manual");
              setMessage("");
            }}
            className="px-4 py-2 rounded-xl text-sm font-bold transition-colors"
            style={{
              background:
                mode === "manual" ? C.orange : C.card2,
              color: C.white,
              border: `1px solid ${
                mode === "manual" ? C.orange : C.border
              }`,
            }}
          >
            Manual Entry
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("excel");
              setMessage("");
            }}
            className="px-4 py-2 rounded-xl text-sm font-bold transition-colors"
            style={{
              background:
                mode === "excel" ? C.orange : C.card2,
              color: C.white,
              border: `1px solid ${
                mode === "excel" ? C.orange : C.border
              }`,
            }}
          >
            Excel Upload
          </button>
        </div>

        {/* MANUAL ENTRY */}
        {mode === "manual" ? (
          <>
            <p
              className="mono text-xs tracking-widest font-bold"
              style={{ color: C.orange }}
            >
              MANUAL BATCH ENTRY
            </p>

            <p
              className="text-sm mt-2 mb-5"
              style={{ color: C.grey }}
            >
              Enter one material batch at a time. Date is not
              required for this prototype.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* BATCH ID */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Batch ID
                </label>

                <input
                  type="text"
                  value={form.batchId}
                  onChange={(e) =>
                    updateForm("batchId", e.target.value)
                  }
                  placeholder="e.g. BATCH-001"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* MATERIAL */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Material ID
                </label>

                <input
                  type="text"
                  value={form.material}
                  onChange={(e) =>
                    updateForm("material", e.target.value)
                  }
                  placeholder="e.g. PP-GF20"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* GRADE */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Grade / Blend
                </label>

                <input
                  type="text"
                  value={form.grade}
                  onChange={(e) =>
                    updateForm("grade", e.target.value)
                  }
                  placeholder="e.g. GF20"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* QUANTITY */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Quantity (kg)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.quantityKg}
                  onChange={(e) =>
                    updateForm(
                      "quantityKg",
                      Number(e.target.value)
                    )
                  }
                  placeholder="e.g. 1000"
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                />
              </div>

              {/* RECYCLED */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Recycled (kg)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.recycledKg}
                  onChange={(e) =>
                    updateForm(
                      "recycledKg",
                      Number(e.target.value)
                    )
                  }
                  placeholder="e.g. 800"
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                />
              </div>

              {/* VIRGIN */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Virgin (kg)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.virginKg}
                  onChange={(e) =>
                    updateForm(
                      "virginKg",
                      Number(e.target.value)
                    )
                  }
                  placeholder="e.g. 200"
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                />
              </div>

              {/* ELECTRICITY */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Electricity (kWh) — Optional
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.electricityKwh}
                  onChange={(e) =>
                    updateForm(
                      "electricityKwh",
                      Number(e.target.value)
                    )
                  }
                  placeholder="Optional"
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                />
              </div>

              {/* SUPPLIER */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Supplier — Optional
                </label>

                <input
                  type="text"
                  value={form.supplier}
                  onChange={(e) =>
                    updateForm("supplier", e.target.value)
                  }
                  placeholder="Optional"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* ORIGIN */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Origin — Optional
                </label>

                <input
                  type="text"
                  value={form.origin}
                  onChange={(e) =>
                    updateForm("origin", e.target.value)
                  }
                  placeholder="Optional"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* DESTINATION */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Destination — Optional
                </label>

                <input
                  type="text"
                  value={form.destination}
                  onChange={(e) =>
                    updateForm("destination", e.target.value)
                  }
                  placeholder="Optional"
                  className={fieldClass}
                  style={inputStyle}
                />
              </div>

              {/* TRANSPORT DISTANCE */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Transport Distance (km) — Optional
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.transportDistanceKm}
                  onChange={(e) =>
                    updateForm(
                      "transportDistanceKm",
                      Number(e.target.value)
                    )
                  }
                  placeholder="Optional"
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                />
              </div>

              {/* TRANSPORT MODE */}
              <div>
                <label
                  className="block text-xs font-medium mb-2"
                  style={labelStyle}
                >
                  Transport Mode
                </label>

                <select
                  value={form.transportMode}
                  onChange={(e) =>
                    updateForm("transportMode", e.target.value)
                  }
                  className={fieldClass}
                  style={{
                    ...inputStyle,
                    colorScheme: "dark",
                  }}
                >
                  <option>Road</option>
                  <option>Rail</option>
                  <option>Sea</option>
                  <option>Air</option>
                </select>
              </div>
            </div>

            {/* VALIDATION NOTE */}
            <div
              className="mt-5 rounded-xl border px-4 py-3"
              style={{
                background: C.card2,
                borderColor: C.border,
              }}
            >
              <p
                className="text-xs"
                style={{ color: C.grey }}
              >
                <strong style={{ color: C.orange }}>
                  Required:
                </strong>{" "}
                Material and Quantity.
              </p>

              <p
                className="text-xs mt-1"
                style={{ color: C.grey }}
              >
                Recycled + Virgin must equal Total Quantity.
                Electricity and transport are optional
                operational inputs.
              </p>
            </div>

            {/* SAVE */}
            <div className="mt-5 flex items-center justify-end">
              <button
                type="button"
                onClick={addManual}
                className="px-5 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
                style={{
                  background: C.orange,
                  color: C.white,
                }}
              >
                Save Batch
              </button>
            </div>
          </>
        ) : (
          /* EXCEL UPLOAD */
          <>
            <p
              className="mono text-xs tracking-widest font-bold"
              style={{ color: C.orange }}
            >
              EXCEL IMPORT
            </p>

            <p
              className="text-sm mt-2"
              style={{ color: C.grey }}
            >
              Upload one or many batch rows. Existing stored
              rows will be preserved.
            </p>

            <label
              className="inline-block cursor-pointer px-5 py-2.5 rounded-xl text-sm font-bold mt-5 hover:opacity-90 transition-opacity"
              style={{
                background: C.orange,
                color: C.white,
              }}
            >
              Choose Excel

              <input
                hidden
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => {
                  handleExcel(e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
              />
            </label>

            {/* EXCEL COLUMNS */}
            <div
              className="mt-5 rounded-xl border p-4"
              style={{
                background: C.card2,
                borderColor: C.border,
              }}
            >
              <p
                className="mono text-xs font-bold"
                style={{ color: C.orange }}
              >
                SUPPORTED COLUMNS
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {headers.map((h) => (
                  <span
                    key={h}
                    className="mono text-[11px] px-2 py-1 rounded-lg border"
                    style={{
                      background: C.bg,
                      borderColor: C.border,
                      color: C.grey,
                    }}
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="mt-4 rounded-xl border px-4 py-3"
              style={{
                background: C.card2,
                borderColor: C.border,
              }}
            >
              <p
                className="text-xs"
                style={{ color: C.grey }}
              >
                <strong style={{ color: C.orange }}>
                  Required:
                </strong>{" "}
                Material and Quantity kg.
              </p>

              <p
                className="text-xs mt-1"
                style={{ color: C.grey }}
              >
                Other columns are optional. If recycled and
                virgin quantities are provided, they must add
                up to the total quantity before the batch can
                be used for blended calculation.
              </p>
            </div>
          </>
        )}

        {/* MESSAGE */}
        {message && (
          <div
            className="mt-4 text-xs px-4 py-3 rounded-lg border"
            style={{
              background: C.orangeMuted,
              borderColor: `${C.orange}66`,
              color: C.white,
            }}
          >
            {message}
          </div>
        )}
      </div>

      {/* STORED DATA */}
      {rows.length > 0 && (
        <div className="space-y-4">
          {/* SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className="rounded-2xl border p-5"
              style={{
                background: C.card,
                borderColor: C.border,
              }}
            >
              <p
                className="mono text-xs font-bold"
                style={{ color: C.grey }}
              >
                STORED BATCHES
              </p>

              <p
                className="text-3xl font-bold mt-2"
                style={{ color: C.orange }}
              >
                {rows.length}
              </p>
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                background: C.card,
                borderColor: C.border,
              }}
            >
              <p
                className="mono text-xs font-bold"
                style={{ color: C.grey }}
              >
                MATERIAL QUANTITY
              </p>

              <p
                className="text-3xl font-bold mt-2"
                style={{ color: C.white }}
              >
                {(totalKg / 1000).toFixed(3)} t
              </p>
            </div>
          </div>

          {/* TABLE */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ borderColor: C.border }}
          >
            <div
              className="px-5 py-4 flex justify-between items-center"
              style={{ background: C.card }}
            >
              <p
                className="mono text-xs tracking-widest font-bold"
                style={{ color: C.orange }}
              >
                STORED INPUT DATA
              </p>

              <button
                type="button"
                onClick={clear}
                className="text-xs font-semibold hover:opacity-80"
                style={{ color: C.red }}
              >
                Clear all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr
                    style={{
                      background: C.card2,
                      color: C.grey,
                    }}
                  >
                    {[
                      "Batch",
                      "Material",
                      "Quantity",
                      "Recycled",
                      "Virgin",
                      "Electricity",
                      "Transport",
                      "",
                    ].map((h, i) => (
                      <th
                        key={`${h}-${i}`}
                        className="px-4 py-3 text-left mono font-bold whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((r, i) => (
                    <tr
                      key={`${r.batchId}-${i}`}
                      style={{
                        background:
                          i % 2 === 0 ? C.card : C.card2,
                        borderTop: `1px solid ${C.border}`,
                      }}
                    >
                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.grey }}
                      >
                        {r.batchId}
                      </td>

                      <td
                        className="px-4 py-3 font-semibold whitespace-nowrap"
                        style={{ color: C.white }}
                      >
                        {r.material}
                      </td>

                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.white }}
                      >
                        {r.quantityKg.toLocaleString()} kg
                      </td>

                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.grey }}
                      >
                        {r.recycledKg.toLocaleString()} kg
                      </td>

                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.grey }}
                      >
                        {r.virginKg.toLocaleString()} kg
                      </td>

                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.grey }}
                      >
                        {r.electricityKwh.toLocaleString()} kWh
                      </td>

                      <td
                        className="px-4 py-3 mono whitespace-nowrap"
                        style={{ color: C.grey }}
                      >
                        {r.transportDistanceKm.toLocaleString()} km
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => remove(r.batchId)}
                          className="font-semibold hover:opacity-80"
                          style={{ color: C.red }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* NEXT STEP */}
          <div
            className="rounded-xl border px-4 py-3 text-xs"
            style={{
              background: C.card,
              borderColor: C.border,
              color: C.grey,
            }}
          >
            <strong style={{ color: C.orange }}>
              Next:
            </strong>{" "}
            Open{" "}
            <strong style={{ color: C.white }}>
              Calculator
            </strong>
            . Your stored rows will appear there. Use{" "}
            <strong style={{ color: C.white }}>
              Calculate imported data
            </strong>{" "}
            to generate the carbon calculation records.
          </div>
        </div>
      )}

      {/* EMPTY STATE */}
      {!rows.length && (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{
            background: C.card,
            borderColor: C.border,
          }}
        >
          <p
            className="text-sm font-semibold"
            style={{ color: C.white }}
          >
            No operational data uploaded yet.
          </p>

          <p
            className="text-xs mt-2"
            style={{ color: C.grey }}
          >
            Enter a batch manually or upload your Excel file.
            Calculation happens only in Calculator.
          </p>
        </div>
      )}
    </div>
  );
}
