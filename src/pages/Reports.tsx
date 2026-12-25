
import { useEffect, useMemo, useState } from "react";
import {
  getAllRecords,
  type CalcRecord,
} from "../data/records";
import {
  MATERIALS,
  getFactors,
  getSource,
  type FactorStatus,
} from "../data/materials";

const COLORS = {
  orange: "#F58216",
  deepOrange: "#D96B10",
  charcoal: "#24272C",
  dark: "#191B20",
  panel: "#202329",
  white: "#FFFFFF",
  lightGrey: "#D8D8D8",
  muted: "#A5A8AD",
  subtle: "#777C84",
  border: "#3A3D42",
  track: "#34383E",
  red: "#FF6B6B",
  redBackground: "#301D1D",
  redBorder: "#713535",
};

function fmt(n: number, decimals = 3) {
  return Number.isFinite(n)
    ? n.toLocaleString("en-GB", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : "—";
}

function statusLabel(status: FactorStatus) {
  switch (status) {
    case "source-based":
      return "SOURCE-BASED";
    case "derived":
      return "DERIVED";
    case "screening":
      return "SCREENING";
    case "missing":
      return "MISSING";
    default:
      return status.toUpperCase();
  }
}

function statusColor(status: FactorStatus) {
  switch (status) {
    case "source-based":
      return COLORS.orange;
    case "derived":
      return "#F5B66D";
    case "screening":
      return "#E6A23C";
    case "missing":
      return COLORS.red;
    default:
      return COLORS.muted;
  }
}

const cardStyle: React.CSSProperties = {
  background: COLORS.panel,
  border: `1px solid ${COLORS.border}`,
};

const sectionLabelStyle: React.CSSProperties = {
  color: COLORS.orange,
};

const secondaryTextStyle: React.CSSProperties = {
  color: COLORS.muted,
};

export default function Reports() {
  const [records, setRecords] = useState<CalcRecord[]>(
    getAllRecords()
  );

  useEffect(() => {
    const sync = () => setRecords(getAllRecords());

    window.addEventListener("carbon-records-updated", sync);
    window.addEventListener("carbon-mode-updated", sync);

    return () => {
      window.removeEventListener("carbon-records-updated", sync);
      window.removeEventListener("carbon-mode-updated", sync);
    };
  }, []);

  const totalMaterial = useMemo(
    () =>
      records.reduce(
        (sum, record) => sum + record.quantityTonnes,
        0
      ),
    [records]
  );

  const totalCO2e = useMemo(
    () =>
      records.reduce(
        (sum, record) => sum + record.co2eAvoidedTonnes,
        0
      ),
    [records]
  );

  const averageSaving =
    totalMaterial > 0
      ? (totalCO2e * 1000) / totalMaterial
      : 0;

  const negativeRecords = records.filter(
    (record) => record.co2eAvoidedTonnes < 0
  );

  const polymerSummary = useMemo(() => {
    const map: Record<
      string,
      {
        quantity: number;
        co2e: number;
      }
    > = {};

    for (const record of records) {
      if (!map[record.polymer]) {
        map[record.polymer] = {
          quantity: 0,
          co2e: 0,
        };
      }

      map[record.polymer].quantity += record.quantityTonnes;
      map[record.polymer].co2e += record.co2eAvoidedTonnes;
    }

    return Object.entries(map)
      .map(([polymer, value]) => ({
        polymer,
        ...value,
      }))
      .sort((a, b) => b.co2e - a.co2e);
  }, [records]);

  const maxPolymerCO2e = Math.max(
    ...polymerSummary.map((item) => Math.max(item.co2e, 0)),
    0
  );

  const factorSummary = useMemo(() => {
    return MATERIALS.map((material) => {
      const factors = getFactors(material.id);

      return {
        id: material.id,
        polymer: material.polymer,
        grade: material.grade,
        virgin: factors?.virgin?.factor ?? null,
        recycled: factors?.recycled?.factor ?? null,
        virginStatus: factors?.virgin?.status ?? "missing",
        recycledStatus: factors?.recycled?.status ?? "missing",
        virginSource: factors?.virgin?.sourceId
          ? getSource(factors.virgin.sourceId)
          : undefined,
        recycledSource: factors?.recycled?.sourceId
          ? getSource(factors.recycled.sourceId)
          : undefined,
      };
    });
  }, []);

  function downloadCSV() {
    const header = [
      "Reference",
      "Date",
      "Polymer",
      "Grade",
      "Quantity (t)",
      "CO2e Avoided (tCO2e)",
      "Operator",
    ];

    const rows = records.map((record) => [
      record.ref,
      record.date,
      record.polymer,
      record.grade,
      record.quantityTonnes,
      record.co2eAvoidedTonnes,
      record.operator,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "leo-impex-carbon-records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fade-in max-w-6xl space-y-7"
      style={{ color: COLORS.white }}
    >
      {/* HEADER */}
      <div>
        <p
          className="mono text-xs tracking-widest mb-2"
          style={sectionLabelStyle}
        >
          REPORTING / CARBON INTELLIGENCE
        </p>

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1
              className="text-3xl md:text-4xl font-bold tracking-tight"
              style={{ color: COLORS.white }}
            >
              Carbon Report
            </h1>

            <p
              className="mt-2 text-sm"
              style={secondaryTextStyle}
            >
              Summary of recorded material processing and
              calculated material CO₂e avoided.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadCSV}
            className="rounded-xl px-5 py-3 text-sm font-bold border transition-all hover:brightness-110"
            style={{
              background: COLORS.orange,
              borderColor: COLORS.orange,
              color: COLORS.dark,
            }}
          >
            <span className="flex items-center gap-2">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
              EXPORT CSV
            </span>
          </button>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p
              className="mono text-xs tracking-wider"
              style={secondaryTextStyle}
            >
              RECORDS
            </p>

            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "#30271F",
                color: COLORS.orange,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M8 6h13M8 12h13M8 18h13" />
                <path d="M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </span>
          </div>

          <p
            className="text-3xl font-bold mt-4"
            style={{ color: COLORS.white }}
          >
            {records.length}
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            Saved calculation records
          </p>
        </div>

        <div className="rounded-2xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p
              className="mono text-xs tracking-wider"
              style={secondaryTextStyle}
            >
              MATERIAL PROCESSED
            </p>

            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "#30271F",
                color: COLORS.orange,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
              </svg>
            </span>
          </div>

          <p
            className="text-3xl font-bold mt-4"
            style={{ color: COLORS.orange }}
          >
            {fmt(totalMaterial)}
            <span className="text-sm ml-1">t</span>
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            Total recorded quantity
          </p>
        </div>

        <div className="rounded-2xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p
              className="mono text-xs tracking-wider"
              style={secondaryTextStyle}
            >
              MATERIAL CO₂e AVOIDED
            </p>

            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "#30271F",
                color: COLORS.orange,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
          </div>

          <p
            className="text-3xl font-bold mt-4"
            style={{
              color:
                totalCO2e >= 0
                  ? COLORS.orange
                  : COLORS.red,
            }}
          >
            {fmt(totalCO2e)}
            <span className="text-sm ml-1">tCO₂e</span>
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            Total calculated material impact
          </p>
        </div>

        <div className="rounded-2xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p
              className="mono text-xs tracking-wider"
              style={secondaryTextStyle}
            >
              AVERAGE MATERIAL SAVING
            </p>

            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "#30271F",
                color: COLORS.orange,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 17 9 11l4 4 8-9" />
                <path d="M15 6h6v6" />
              </svg>
            </span>
          </div>

          <p
            className="text-3xl font-bold mt-4"
            style={{
              color:
                averageSaving >= 0
                  ? COLORS.orange
                  : COLORS.red,
            }}
          >
            {fmt(averageSaving, 1)}
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            kgCO₂e / tonne
          </p>
        </div>
      </div>

      {/* NEGATIVE REVIEW */}
      {negativeRecords.length > 0 && (
        <div
          className="rounded-2xl border p-5"
          style={{
            background: COLORS.redBackground,
            borderColor: COLORS.redBorder,
          }}
        >
          <p
            className="font-semibold"
            style={{ color: COLORS.red }}
          >
            {negativeRecords.length} record
            {negativeRecords.length !== 1 ? "s" : ""} require
            review
          </p>

          <p
            className="text-xs mt-2 leading-5"
            style={{ color: "#E2B7B7" }}
          >
            Negative CO₂e avoided results are retained as
            calculated. They should be reviewed for factor
            applicability, data quality, system boundary, or
            baseline assumptions rather than being hidden or
            converted to positive values.
          </p>
        </div>
      )}

      {/* POLYMER CONTRIBUTION */}
      <section>
        <div className="mb-4">
          <p
            className="mono text-xs tracking-widest"
            style={sectionLabelStyle}
          >
            POLYMER CONTRIBUTION
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            Contribution to the recorded material CO₂e avoided
            total.
          </p>
        </div>

        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            borderColor: COLORS.border,
            background: COLORS.panel,
          }}
        >
          {polymerSummary.length === 0 ? (
            <div
              className="p-10 text-center text-sm"
              style={{ color: COLORS.muted }}
            >
              No records available.
            </div>
          ) : (
            polymerSummary.map((item, index) => {
              const width =
                maxPolymerCO2e > 0 && item.co2e > 0
                  ? Math.min(
                      100,
                      (item.co2e / maxPolymerCO2e) * 100
                    )
                  : 0;

              return (
                <div
                  key={item.polymer}
                  className="px-5 py-5"
                  style={{
                    background:
                      index % 2 === 0
                        ? COLORS.panel
                        : COLORS.dark,
                    borderTop:
                      index > 0
                        ? `1px solid ${COLORS.border}`
                        : undefined,
                  }}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <p
                        className="font-semibold"
                        style={{ color: COLORS.white }}
                      >
                        {item.polymer}
                      </p>

                      <p
                        className="text-xs mt-1"
                        style={secondaryTextStyle}
                      >
                        {fmt(item.quantity)} t processed
                      </p>
                    </div>

                    <p
                      className="mono font-semibold text-sm text-right"
                      style={{
                        color:
                          item.co2e >= 0
                            ? COLORS.orange
                            : COLORS.red,
                      }}
                    >
                      {fmt(item.co2e)} tCO₂e
                    </p>
                  </div>

                  <div
                    className="mt-4 h-2 rounded-full overflow-hidden"
                    style={{ background: COLORS.track }}
                  >
                    {width > 0 && (
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${width}%`,
                          background: COLORS.orange,
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* FACTOR LIBRARY */}
      <section>
        <div className="mb-4">
          <p
            className="mono text-xs tracking-widest"
            style={sectionLabelStyle}
          >
            FACTOR PROVENANCE
          </p>

          <p
            className="text-xs mt-2"
            style={secondaryTextStyle}
          >
            Current factor status and recorded source references.
          </p>
        </div>

        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            borderColor: COLORS.border,
            background: COLORS.panel,
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr
                  style={{
                    background: COLORS.dark,
                    color: COLORS.muted,
                  }}
                >
                  <th className="px-4 py-4 text-left mono">
                    MATERIAL
                  </th>

                  <th className="px-4 py-4 text-left mono">
                    VIRGIN FACTOR
                  </th>

                  <th className="px-4 py-4 text-left mono">
                    RECYCLED FACTOR
                  </th>

                  <th className="px-4 py-4 text-left mono">
                    SOURCE REFERENCE
                  </th>
                </tr>
              </thead>

              <tbody>
                {factorSummary.map((factor, index) => {
                  const virginColor = statusColor(
                    factor.virginStatus
                  );

                  const recycledColor = statusColor(
                    factor.recycledStatus
                  );

                  return (
                    <tr
                      key={factor.id}
                      style={{
                        background:
                          index % 2 === 0
                            ? COLORS.panel
                            : COLORS.dark,
                        borderTop: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <td className="px-4 py-4">
                        <p
                          className="font-semibold"
                          style={{ color: COLORS.white }}
                        >
                          {factor.polymer}
                        </p>

                        <p
                          className="text-[11px] mt-1"
                          style={secondaryTextStyle}
                        >
                          {factor.grade}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p
                          className="mono"
                          style={{ color: COLORS.lightGrey }}
                        >
                          {factor.virgin ?? "—"}
                          {factor.virgin !== null &&
                            " kgCO₂e/kg"}
                        </p>

                        <span
                          className="inline-block mt-2 px-2 py-1 rounded-md mono text-[10px]"
                          style={{
                            background: `${virginColor}20`,
                            color: virginColor,
                          }}
                        >
                          {statusLabel(factor.virginStatus)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <p
                          className="mono"
                          style={{ color: COLORS.lightGrey }}
                        >
                          {factor.recycled ?? "—"}
                          {factor.recycled !== null &&
                            " kgCO₂e/kg"}
                        </p>

                        <span
                          className="inline-block mt-2 px-2 py-1 rounded-md mono text-[10px]"
                          style={{
                            background: `${recycledColor}20`,
                            color: recycledColor,
                          }}
                        >
                          {statusLabel(factor.recycledStatus)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <p style={{ color: COLORS.lightGrey }}>
                          {factor.virginSource?.name ??
                            factor.recycledSource?.name ??
                            "No source reference"}
                        </p>

                        <p
                          className="text-[11px] mt-1"
                          style={secondaryTextStyle}
                        >
                          {factor.virginSource?.year ??
                            factor.recycledSource?.year ??
                            ""}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* METHODOLOGY */}
      <section
        className="rounded-2xl border p-5 md:p-6"
        style={{
          background: COLORS.dark,
          borderColor: COLORS.border,
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="w-1 h-6 rounded-full"
            style={{ background: COLORS.orange }}
          />

          <p
            className="mono text-xs tracking-widest"
            style={sectionLabelStyle}
          >
            METHODOLOGY & LIMITATIONS
          </p>
        </div>

        <div
          className="mt-5 space-y-4 text-xs leading-6"
          style={{ color: COLORS.muted }}
        >
          <p>
            <strong style={{ color: COLORS.white }}>
              Primary metric:
            </strong>{" "}
            material CO₂e avoided is calculated as the
            virgin-material baseline minus the emissions
            assigned to the reprocessed material pathway.
          </p>

          <p>
            <strong style={{ color: COLORS.white }}>
              Operational inputs:
            </strong>{" "}
            electricity and transportation data are kept as
            separate operational information. They are not
            silently deducted from the material CO₂e avoided
            headline.
          </p>

          <p>
            <strong style={{ color: COLORS.white }}>
              Factor provenance:
            </strong>{" "}
            a source reference indicates where a factor or
            methodology is intended to come from. It does not
            by itself prove that the exact numerical value has
            been independently verified for the Leo Impex
            application.
          </p>

          <p>
            <strong style={{ color: COLORS.white }}>
              Review status:
            </strong>{" "}
            source-based, derived, screening and missing statuses
            are preserved so that factors can be reviewed before
            production reporting.
          </p>

          <p>
            <strong style={{ color: COLORS.white }}>
              Negative results:
            </strong>{" "}
            negative calculated values are retained and flagged
            for review rather than being converted to positive
            savings.
          </p>
        </div>
      </section>
    </div>
  );
}
