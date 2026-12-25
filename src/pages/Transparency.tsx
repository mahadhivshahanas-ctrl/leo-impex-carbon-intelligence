
import { useMemo, useState } from "react";
import {
  CARBON_FACTORS,
  MATERIALS,
  SOURCES,
  type CarbonFactor,
  type FactorStatus,
} from "../data/materials";

const STATUS_CONFIG: Record<
  FactorStatus,
  {
    label: string;
    color: string;
    bg: string;
    description: string;
  }
> = {
  "source-based": {
    label: "SOURCE-BASED",
    color: "#F58216",
    bg: "#332317",
    description:
      "Factor is intended to represent a published value from the referenced source dataset. Exact source applicability should still be checked before production reporting.",
  },
  derived: {
    label: "DERIVED",
    color: "#FFB45C",
    bg: "#30251C",
    description:
      "Factor is calculated from constituent material factors using the stated methodology.",
  },
  screening: {
    label: "SCREENING",
    color: "#D8D8D8",
    bg: "#303136",
    description:
      "Suitable for prototype or preliminary analysis; requires further validation before external reporting.",
  },
  missing: {
    label: "MISSING",
    color: "#FF6B6B",
    bg: "#302020",
    description:
      "No usable factor is currently available for this material.",
  },
};

function fmt(n: number, decimals = 2) {
  return n.toLocaleString("en-GB", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

const panelStyle: React.CSSProperties = {
  background: "#202329",
  borderColor: "#3A3D42",
};

function StatusBadge({ status }: { status: FactorStatus }) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mono text-[10px] tracking-wide font-semibold"
      style={{
        color: config.color,
        background: config.bg,
        border: `1px solid ${config.color}45`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: config.color }}
      />
      {config.label}
    </span>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="rounded-xl p-3"
      style={{ background: "#191B20" }}
    >
      <p
        className="mono text-[10px] tracking-widest"
        style={{ color: "#F58216" }}
      >
        {label.toUpperCase()}
      </p>

      <p
        className="text-xs mt-2 leading-relaxed"
        style={{ color: "#D8D8D8" }}
      >
        {value}
      </p>
    </div>
  );
}

function SourceCard({
  source,
  factorCount,
}: {
  source: (typeof SOURCES)[number];
  factorCount: number;
}) {
  return (
    <div
      className="rounded-2xl border p-5 transition-all duration-200 hover:border-orange-500/60"
      style={panelStyle}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className="mono text-xs tracking-widest font-semibold"
            style={{ color: "#F58216" }}
          >
            {source.id}
          </p>

          <h3
            className="mt-2 text-sm font-semibold"
            style={{ color: "#FFFFFF" }}
          >
            {source.name}
          </h3>

          <p
            className="mt-1 text-xs"
            style={{ color: "#A5A8AD" }}
          >
            {source.shortName}
          </p>
        </div>

        <span
          className="mono text-xs px-2 py-1 rounded-lg shrink-0"
          style={{
            color: "#FFB45C",
            background: "#F5821618",
            border: "1px solid #F5821635",
          }}
        >
          {factorCount} factors
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InfoItem
          label="Publisher"
          value={source.publisher || "Not specified"}
        />

        <InfoItem
          label="Publication year"
          value={String(source.publicationYear)}
        />

        <InfoItem
          label="Version"
          value={source.version || "Not specified"}
        />

        <InfoItem
          label="Geography"
          value={source.geography || "Dataset-specific"}
        />

        <InfoItem
          label="System boundary"
          value={source.systemBoundary || "Dataset-specific"}
        />

        <InfoItem
          label="Source review date"
          value={source.lastReviewed || "Not recorded"}
        />
      </div>

      <div
        className="mt-4 pt-4 border-t"
        style={{ borderColor: "#3A3D42" }}
      >
        <p
          className="mono text-[10px] tracking-widest"
          style={{ color: "#F58216" }}
        >
          METHODOLOGY
        </p>

        <p
          className="text-xs mt-2 leading-relaxed"
          style={{ color: "#B8BBC0" }}
        >
          {source.methodology}
        </p>
      </div>

      {source.notes && (
        <div className="mt-3">
          <p
            className="text-xs leading-relaxed"
            style={{ color: "#A5A8AD" }}
          >
            {source.notes}
          </p>
        </div>
      )}

      {source.url && (
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="inline-block mt-4 mono text-[10px] font-semibold hover:underline"
          style={{ color: "#F58216" }}
        >
          OPEN SOURCE ↗
        </a>
      )}
    </div>
  );
}

function FactorRow({
  materialId,
  materialName,
  factor,
}: {
  materialId: string;
  materialName: string;
  factor: CarbonFactor;
}) {
  const source = SOURCES.find(
    (s) => s.id === factor.sourceId
  );

  const config = STATUS_CONFIG[factor.status];

  return (
    <div
      className="rounded-xl border p-4 md:p-5 transition-all duration-200 hover:border-orange-500/50"
      style={{
        background: "#202329",
        borderColor: "#3A3D42",
      }}
    >
      <div className="flex flex-col xl:flex-row xl:items-center gap-5">
        <div className="xl:w-[220px]">
          <p
            className="text-sm font-semibold"
            style={{ color: "#FFFFFF" }}
          >
            {materialName}
          </p>

          <p
            className="mono text-[10px] mt-2"
            style={{ color: "#A5A8AD" }}
          >
            {materialId}
          </p>
        </div>

        <div className="xl:w-[150px]">
          <p
            className="mono text-[10px] tracking-widest"
            style={{ color: "#A5A8AD" }}
          >
            {factor.factorType.toUpperCase()} FACTOR
          </p>

          <p
            className="mono text-xl font-bold mt-2"
            style={{
              color:
                factor.factorType === "virgin"
                  ? "#FFB45C"
                  : "#F58216",
            }}
          >
            {fmt(factor.value, 2)}
          </p>

          <p
            className="mono text-[10px] mt-1"
            style={{ color: "#A5A8AD" }}
          >
            {factor.unit}
          </p>
        </div>

        <div className="xl:w-[150px]">
          <p
            className="mono text-[10px] tracking-widest mb-2"
            style={{ color: "#A5A8AD" }}
          >
            PROVENANCE
          </p>

          <StatusBadge status={factor.status} />
        </div>

        <div className="flex-1">
          <p
            className="mono text-[10px] tracking-widest"
            style={{ color: "#A5A8AD" }}
          >
            SOURCE
          </p>

          <p
            className="text-xs mt-2"
            style={{ color: "#D8D8D8" }}
          >
            {source?.shortName ?? factor.sourceId}
          </p>

          <p
            className="mono text-[10px] mt-2"
            style={{ color: "#A5A8AD" }}
          >
            {factor.year} · {factor.geography}
          </p>
        </div>

        <div className="xl:w-[110px]">
          <p
            className="mono text-[10px] tracking-widest"
            style={{ color: "#A5A8AD" }}
          >
            CONFIDENCE
          </p>

          <p
            className="text-xs mt-2 font-semibold"
            style={{ color: config.color }}
          >
            {factor.confidence || "Not rated"}
          </p>
        </div>
      </div>

      <div
        className="mt-5 pt-4 border-t"
        style={{ borderColor: "#3A3D42" }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <p
              className="mono text-[10px] tracking-widest"
              style={{ color: "#F58216" }}
            >
              METHOD
            </p>

            <p
              className="text-xs mt-2 leading-relaxed"
              style={{ color: "#B8BBC0" }}
            >
              {factor.methodology}
            </p>
          </div>

          <div>
            <p
              className="mono text-[10px] tracking-widest"
              style={{ color: "#F58216" }}
            >
              SYSTEM MODEL
            </p>

            <p
              className="text-xs mt-2 leading-relaxed"
              style={{ color: "#B8BBC0" }}
            >
              {factor.systemModel || "Not specified"}
            </p>
          </div>

          {(factor.derivation || factor.notes) && (
            <div>
              <p
                className="mono text-[10px] tracking-widest"
                style={{ color: "#F58216" }}
              >
                DERIVATION / NOTES
              </p>

              <p
                className="text-xs mt-2 leading-relaxed"
                style={{ color: "#B8BBC0" }}
              >
                {factor.derivation || factor.notes}
              </p>
            </div>
          )}

          <div>
            <p
              className="mono text-[10px] tracking-widest"
              style={{ color: "#F58216" }}
            >
              GWP METHOD
            </p>

            <p
              className="text-xs mt-2 leading-relaxed"
              style={{ color: "#B8BBC0" }}
            >
              {factor.gwpMethod || "Not specified"}
            </p>
          </div>

          <div>
            <p
              className="mono text-[10px] tracking-widest"
              style={{ color: "#F58216" }}
            >
              SOURCE DOCUMENT
            </p>

            <p
              className="text-xs mt-2 leading-relaxed"
              style={{ color: "#B8BBC0" }}
            >
              {factor.sourceDocumentRef ||
                "Exact document/dataset reference not recorded"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Transparency() {
  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<
    "all" | "virgin" | "recycled"
  >("all");

  const factorRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return CARBON_FACTORS.filter((factor) => {
      if (
        filter !== "all" &&
        factor.factorType !== filter
      ) {
        return false;
      }

      if (!query) return true;

      const material = MATERIALS.find(
        (m) => m.id === factor.materialId
      );

      const source = SOURCES.find(
        (s) => s.id === factor.sourceId
      );

      return [
        factor.materialId,
        material?.polymer,
        material?.grade,
        material?.filler,
        factor.factorType,
        factor.sourceId,
        source?.shortName,
        source?.name,
        factor.methodology,
        factor.notes,
        factor.derivation,
        factor.geography,
        factor.year,
        factor.status,
        factor.confidence,
        factor.systemModel,
        factor.gwpMethod,
        factor.sourceDocumentRef,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [search, filter]);

  const statusCounts = useMemo(() => {
    return CARBON_FACTORS.reduce(
      (acc, factor) => {
        acc[factor.status] += 1;
        return acc;
      },
      {
        "source-based": 0,
        derived: 0,
        screening: 0,
        missing: 0,
      } as Record<FactorStatus, number>
    );
  }, []);

  const sourceUsage = useMemo(() => {
    return SOURCES.map((source) => ({
      source,
      count: CARBON_FACTORS.filter(
        (factor) => factor.sourceId === source.id
      ).length,
    }));
  }, []);

  const totalFactors = CARBON_FACTORS.length;

  const factorsWithConfidence = CARBON_FACTORS.filter(
    (factor) => Boolean(factor.confidence)
  ).length;

  const derivedPercentage =
    totalFactors > 0
      ? Math.round(
          (statusCounts.derived / totalFactors) * 100
        )
      : 0;

  const screeningPercentage =
    totalFactors > 0
      ? Math.round(
          (statusCounts.screening / totalFactors) * 100
        )
      : 0;

  return (
    <div
      className="fade-in space-y-7"
      style={{ color: "#FFFFFF" }}
    >
      {/* HEADER */}

      <div>
        <p
          className="mono text-xs tracking-widest mb-2 font-semibold"
          style={{ color: "#F58216" }}
        >
          LEO IMPEX · TRANSPARENCY
        </p>

        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight"
          style={{ color: "#FFFFFF" }}
        >
          Data & Sources
        </h1>

        <p
          className="mt-3 text-sm max-w-3xl leading-relaxed"
          style={{ color: "#A5A8AD" }}
        >
          Traceability for the carbon factors used by the
          calculation engine. Each factor shows its source,
          methodology, geography, system boundary, and whether
          it is source-based, derived, screening-level, or missing.
        </p>
      </div>

      {/* CALCULATION METHOD */}

      <div
        className="rounded-2xl border p-5 md:p-6"
        style={{
          background: "#202329",
          borderColor: "#F5821660",
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg font-bold"
            style={{
              background: "#F582161C",
              color: "#F58216",
              border: "1px solid #F5821640",
            }}
          >
            ✓
          </div>

          <div className="flex-1">
            <p
              className="mono text-xs tracking-widest font-semibold"
              style={{ color: "#F58216" }}
            >
              CALCULATION METHOD
            </p>

            <p
              className="text-sm mt-3 leading-relaxed"
              style={{ color: "#FFFFFF" }}
            >
              Material CO₂e avoided =
              {" "}
              <span style={{ color: "#FFB45C", fontWeight: 600 }}>
                Virgin-material baseline
              </span>
              {" "}
              −
              {" "}
              <span style={{ color: "#F58216", fontWeight: 600 }}>
                Reprocessed-material pathway
              </span>
            </p>

            <p
              className="mono text-xs mt-3"
              style={{ color: "#D8D8D8" }}
            >
              (Virgin factor − Reprocessed factor) × material quantity
            </p>

            <p
              className="text-xs mt-3 leading-relaxed"
              style={{ color: "#A5A8AD" }}
            >
              Factors are expressed as kgCO₂e per kg of material.
              The calculator converts the result to tonnes CO₂e.
              Electricity and transport are separate operational
              adjustments and are not silently deducted from this
              primary material-saving metric.
            </p>
          </div>
        </div>
      </div>

      {/* PROVENANCE SUMMARY */}

      <div>
        <div className="mb-4">
          <p
            className="mono text-xs tracking-widest font-semibold"
            style={{ color: "#F58216" }}
          >
            FACTOR PROVENANCE
          </p>

          <p
            className="text-xs mt-2"
            style={{ color: "#A5A8AD" }}
          >
            {totalFactors} factor records in the current library
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(STATUS_CONFIG) as FactorStatus[]).map(
            (status) => {
              const config = STATUS_CONFIG[status];

              return (
                <div
                  key={status}
                  className="rounded-2xl border p-4 md:p-5"
                  style={{
                    background: "#202329",
                    borderColor: `${config.color}55`,
                  }}
                >
                  <p
                    className="mono text-[10px] tracking-widest font-semibold"
                    style={{ color: config.color }}
                  >
                    {config.label}
                  </p>

                  <p
                    className="text-3xl font-bold mt-3"
                    style={{ color: "#FFFFFF" }}
                  >
                    {statusCounts[status]}
                  </p>

                  <p
                    className="text-xs mt-2 leading-relaxed"
                    style={{ color: "#A5A8AD" }}
                  >
                    {config.description}
                  </p>
                </div>
              );
            }
          )}
        </div>

        <div
          className="mt-4 rounded-xl border p-4"
          style={{
            background: "#202329",
            borderColor: "#3A3D42",
          }}
        >
          <p
            className="text-xs leading-relaxed"
            style={{ color: "#B8BBC0" }}
          >
            <span style={{ color: "#F58216", fontWeight: 600 }}>
              SOURCE-BASED
            </span>{" "}
            means the factor is intended to represent a published
            value from the referenced dataset.{" "}
            <span style={{ color: "#FFB45C", fontWeight: 600 }}>
              DERIVED
            </span>{" "}
            means the value was calculated from constituent factors.{" "}
            <span style={{ color: "#D8D8D8", fontWeight: 600 }}>
              SCREENING
            </span>{" "}
            means the value is suitable for preliminary analysis but
            requires further validation before external reporting.
          </p>
        </div>
      </div>

      {/* IMPORTANT DATA NOTE */}

      <div
        className="rounded-2xl border p-5"
        style={{
          background: "#2A2420",
          borderColor: "#8C5730",
        }}
      >
        <p
          className="mono text-xs tracking-widest font-semibold"
          style={{ color: "#FFB45C" }}
        >
          IMPORTANT DATA NOTE
        </p>

        <p
          className="text-sm mt-3 leading-relaxed"
          style={{ color: "#D8D8D8" }}
        >
          A source citation does not automatically mean that the
          exact factor shown here was independently verified for this
          exact material, grade, geography, and system boundary.
          Derived and screening factors are therefore identified
          separately. Before production reporting, the factor library
          should be checked against the original source documents and
          the applicable Leo Impex process boundary.
        </p>
      </div>

      {/* LIBRARY SUMMARY */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: "TOTAL FACTORS",
            value: totalFactors,
            detail: "Virgin + reprocessed factor records",
            color: "#FFFFFF",
          },
          {
            label: "DERIVED SHARE",
            value: `${derivedPercentage}%`,
            detail: `${statusCounts.derived} derived factor records`,
            color: "#FFB45C",
          },
          {
            label: "SCREENING SHARE",
            value: `${screeningPercentage}%`,
            detail: `${statusCounts.screening} screening-level factor records`,
            color: "#F58216",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border p-5"
            style={panelStyle}
          >
            <p
              className="mono text-[10px] tracking-widest"
              style={{ color: "#A5A8AD" }}
            >
              {item.label}
            </p>

            <p
              className="text-3xl font-bold mt-3"
              style={{ color: item.color }}
            >
              {item.value}
            </p>

            <p
              className="text-xs mt-2"
              style={{ color: "#A5A8AD" }}
            >
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* SOURCE REGISTRY */}

      <div>
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <div>
            <p
              className="mono text-xs tracking-widest font-semibold"
              style={{ color: "#F58216" }}
            >
              SOURCE REGISTRY
            </p>

            <p
              className="text-xs mt-2"
              style={{ color: "#A5A8AD" }}
            >
              {SOURCES.length} referenced source records
            </p>
          </div>

          <div
            className="mono text-[10px]"
            style={{ color: "#A5A8AD" }}
          >
            {factorsWithConfidence}/{totalFactors} FACTORS RATED
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {sourceUsage.map(({ source, count }) => (
            <SourceCard
              key={source.id}
              source={source}
              factorCount={count}
            />
          ))}
        </div>
      </div>

      {/* FACTOR LIBRARY */}

      <div>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4">
          <div>
            <p
              className="mono text-xs tracking-widest font-semibold"
              style={{ color: "#F58216" }}
            >
              MATERIAL FACTOR LIBRARY
            </p>

            <p
              className="text-xs mt-2"
              style={{ color: "#A5A8AD" }}
            >
              {factorRows.length} factor records shown
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material or source..."
              className="px-4 py-2.5 rounded-xl border outline-none text-xs focus:border-orange-500"
              style={{
                background: "#191B20",
                borderColor: "#45484E",
                color: "#FFFFFF",
              }}
            />

            <div
              className="flex rounded-xl border p-1"
              style={{
                background: "#191B20",
                borderColor: "#45484E",
              }}
            >
              {(["all", "virgin", "recycled"] as const).map(
                (option) => {
                  const active = filter === option;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFilter(option)}
                      className="px-3 py-2 rounded-lg mono text-[10px] font-semibold transition-all"
                      style={{
                        background: active
                          ? "#F58216"
                          : "transparent",
                        color: active ? "#191B20" : "#A5A8AD",
                      }}
                    >
                      {option.toUpperCase()}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {factorRows.map((factor) => {
            const material = MATERIALS.find(
              (m) => m.id === factor.materialId
            );

            return (
              <FactorRow
                key={`${factor.materialId}-${factor.factorType}`}
                materialId={factor.materialId}
                materialName={
                  material
                    ? `${material.polymer} · ${material.grade}${
                        material.filler
                          ? ` · ${material.filler} ${material.fillerPercentage}%`
                          : ""
                      }`
                    : factor.materialId
                }
                factor={factor}
              />
            );
          })}
        </div>

        {factorRows.length === 0 && (
          <div
            className="rounded-2xl border p-10 text-center"
            style={panelStyle}
          >
            <p
              className="mono text-xs"
              style={{ color: "#A5A8AD" }}
            >
              NO FACTORS MATCH THE CURRENT FILTER
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="mt-4 text-xs font-semibold hover:underline"
              style={{ color: "#F58216" }}
            >
              CLEAR FILTERS
            </button>
          </div>
        )}
      </div>

      {/* VERIFICATION CHECKLIST */}

      <div
        className="rounded-2xl border p-5 md:p-6"
        style={panelStyle}
      >
        <p
          className="mono text-xs tracking-widest font-semibold"
          style={{ color: "#F58216" }}
        >
          PRODUCTION VERIFICATION CHECKLIST
        </p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            "Confirm the exact source document and factor table.",
            "Confirm geography and reporting period.",
            "Confirm cradle-to-gate / gate-to-gate system boundary.",
            "Confirm virgin and reprocessed pathways are comparable.",
            "Document any constituent-factor derivation.",
            "Replace screening factors when primary data becomes available.",
            "Record verification date and factor version.",
            "Review factors before external sustainability reporting.",
          ].map((item, index) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-xl p-3"
              style={{
                background: "#191B20",
                border: "1px solid #3A3D42",
              }}
            >
              <span
                className="mono text-xs font-semibold shrink-0"
                style={{ color: "#F58216" }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <p
                className="text-xs leading-relaxed"
                style={{ color: "#D8D8D8" }}
              >
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}

      <div className="pt-2 pb-6 text-center">
        <p
          className="mono text-[10px] tracking-wider"
          style={{ color: "#777B82" }}
        >
          LEO IMPEX · CARBON INTELLIGENCE · FACTOR PROVENANCE REGISTRY
        </p>
      </div>
    </div>
  );
}
