
import { useState } from "react";
import {
  MATERIALS,
  CARBON_FACTORS,
  SOURCES,
  getUniquePolymers,
} from "../data/materials";

type Tab = "materials" | "factors" | "sources";

const colors = {
  orange: "#F58216",
  deepOrange: "#D96B10",
  black: "#191B20",
  panel: "#202329",
  panelAlt: "#1B1E23",
  white: "#FFFFFF",
  muted: "#A5A8AD",
  border: "#3A3D42",
  red: "#FF6B6B",
};

export default function Admin() {
  const [tab, setTab] = useState<Tab>("materials");

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "materials", label: "Materials", count: MATERIALS.length },
    { id: "factors", label: "Carbon Factors", count: CARBON_FACTORS.length },
    { id: "sources", label: "Data Sources", count: SOURCES.length },
  ];

  const cardStyle = {
    background: colors.panel,
    border: `1px solid ${colors.border}`,
  };

  const headingStyle = {
    color: colors.white,
  };

  const mutedStyle = {
    color: colors.muted,
  };

  const tableHeaderStyle = {
    background: colors.black,
    color: colors.muted,
    borderBottom: `1px solid ${colors.border}`,
  };

  const confidenceColors: Record<string, string> = {
    High: colors.orange,
    Medium: "#E6A04B",
    Low: colors.red,
  };

  const cellClass =
    "px-4 py-4 text-xs whitespace-nowrap";

  return (
    <div className="fade-in max-w-7xl space-y-7">

      {/* HEADER */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p
            className="mono text-xs font-bold tracking-[0.2em] mb-2"
            style={{ color: colors.orange }}
          >
            LEO IMPEX / ADMINISTRATION
          </p>

          <h1
            className="text-3xl md:text-4xl font-bold tracking-tight"
            style={headingStyle}
          >
            Database Management
          </h1>

          <p className="text-sm mt-2 max-w-2xl" style={mutedStyle}>
            Central reference for registered materials, carbon emission
            factors and supporting data sources.
          </p>
        </div>

        <div
          className="flex items-center gap-2 rounded-full px-4 py-2.5 border text-xs mono font-bold"
          style={{
            background: "#30271E",
            borderColor: "#80501F",
            color: "#F5A64A",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          READ-ONLY MODE
        </div>
      </header>

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div className="rounded-xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p className="mono text-xs tracking-wider" style={mutedStyle}>
              TOTAL MATERIALS
            </p>
            <span style={{ color: colors.orange }}>◆</span>
          </div>
          <p className="text-3xl font-bold mt-3" style={{ color: colors.orange }}>
            {MATERIALS.length}
          </p>
          <p className="text-xs mt-2" style={mutedStyle}>
            Registered material grades
          </p>
        </div>

        <div className="rounded-xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p className="mono text-xs tracking-wider" style={mutedStyle}>
              POLYMER FAMILIES
            </p>
            <span style={{ color: colors.orange }}>◆</span>
          </div>
          <p className="text-3xl font-bold mt-3" style={headingStyle}>
            {getUniquePolymers().length}
          </p>
          <p className="text-xs mt-2" style={mutedStyle}>
            Available polymer categories
          </p>
        </div>

        <div className="rounded-xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between">
            <p className="mono text-xs tracking-wider" style={mutedStyle}>
              CARBON FACTORS
            </p>
            <span style={{ color: colors.orange }}>◆</span>
          </div>
          <p className="text-3xl font-bold mt-3" style={{ color: colors.orange }}>
            {CARBON_FACTORS.length}
          </p>
          <p className="text-xs mt-2" style={mutedStyle}>
            Factor database entries
          </p>
        </div>
      </section>

      {/* NAVIGATION TABS */}
      <section>
        <div
          className="flex gap-2 overflow-x-auto border-b"
          style={{ borderColor: colors.border }}
        >
          {tabs.map((item) => {
            const active = tab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="flex items-center gap-2 px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-all border-b-2"
                style={{
                  color: active ? colors.orange : colors.muted,
                  borderBottomColor: active
                    ? colors.orange
                    : "transparent",
                }}
              >
                {item.label}
                <span
                  className="mono text-[10px] rounded px-2 py-0.5"
                  style={{
                    background: active ? "#3B2A1C" : "#292C32",
                    color: active ? colors.orange : colors.muted,
                  }}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MATERIALS */}
      {tab === "materials" && (
        <section className="space-y-4 fade-in">

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg font-bold" style={headingStyle}>
                Material Registry
              </h2>
              <p className="text-xs mt-1" style={mutedStyle}>
                Registered material grades and polymer classifications.
              </p>
            </div>

            <span
              className="rounded-lg border px-3 py-2 text-xs mono font-semibold"
              style={{
                background: "#30271E",
                borderColor: "#80501F",
                color: colors.orange,
              }}
            >
              VIEW ONLY
            </span>
          </div>

          <div
            className="rounded-xl overflow-hidden border"
            style={{ borderColor: colors.border }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr style={tableHeaderStyle}>
                    {["Material ID", "Polymer", "Grade", "Filler", "Filler %", "Status"].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-4 mono text-[10px] tracking-wider whitespace-nowrap"
                      >
                        {heading.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {MATERIALS.map((material, index) => (
                    <tr
                      key={material.id}
                      style={{
                        background:
                          index % 2 === 0 ? colors.panel : colors.panelAlt,
                        borderBottom: `1px solid ${colors.border}`,
                      }}
                    >
                      <td className={`${cellClass} mono font-bold`} style={{ color: colors.orange }}>
                        {material.id}
                      </td>
                      <td className={`${cellClass} font-semibold`} style={headingStyle}>
                        {material.polymer}
                      </td>
                      <td className={cellClass} style={mutedStyle}>
                        {material.grade}
                      </td>
                      <td className={cellClass} style={mutedStyle}>
                        {material.filler ?? "—"}
                      </td>
                      <td className={`${cellClass} mono`} style={mutedStyle}>
                        {material.fillerPercentage != null
                          ? `${material.fillerPercentage}%`
                          : "—"}
                      </td>
                      <td className={cellClass}>
                        <span
                          className="inline-flex rounded-md px-2.5 py-1 mono text-[10px] font-bold border"
                          style={{
                            background: material.isActive ? "#3B2A1C" : "#302323",
                            color: material.isActive ? colors.orange : colors.red,
                            borderColor: material.isActive ? "#80501F" : "#744343",
                          }}
                        >
                          {material.isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* CARBON FACTORS */}
      {tab === "factors" && (
        <section className="space-y-4 fade-in">

          <div>
            <h2 className="text-lg font-bold" style={headingStyle}>
              Carbon Factor Registry
            </h2>
            <p className="text-xs mt-1" style={mutedStyle}>
              {CARBON_FACTORS.length} factor entries across{" "}
              {new Set(CARBON_FACTORS.map((factor) => factor.materialId)).size} materials.
            </p>
          </div>

          <div
            className="rounded-xl overflow-hidden border"
            style={{ borderColor: colors.border }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr style={tableHeaderStyle}>
                    {[
                      "Material ID",
                      "Factor Type",
                      "Value",
                      "Unit",
                      "Source",
                      "Geography",
                      "Year",
                      "Confidence",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-4 mono text-[10px] tracking-wider whitespace-nowrap"
                      >
                        {heading.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {CARBON_FACTORS.map((factor, index) => {
                    const confidenceColor =
                      confidenceColors[factor.confidence] ?? colors.muted;

                    const virgin = factor.factorType === "virgin";

                    return (
                      <tr
                        key={`${factor.materialId}-${factor.factorType}`}
                        style={{
                          background:
                            index % 2 === 0 ? colors.panel : colors.panelAlt,
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <td className={`${cellClass} mono font-bold`} style={{ color: colors.orange }}>
                          {factor.materialId}
                        </td>

                        <td className={cellClass}>
                          <span
                            className="rounded-md px-2 py-1 mono text-[10px] font-bold border"
                            style={{
                              background: virgin ? "#302323" : "#3B2A1C",
                              color: virgin ? colors.red : colors.orange,
                              borderColor: virgin ? "#744343" : "#80501F",
                            }}
                          >
                            {factor.factorType.toUpperCase()}
                          </span>
                        </td>

                        <td className={`${cellClass} mono font-bold`} style={headingStyle}>
                          {factor.value}
                        </td>
                        <td className={`${cellClass} mono`} style={mutedStyle}>
                          {factor.unit}
                        </td>
                        <td className={cellClass} style={mutedStyle}>
                          {factor.sourceId}
                        </td>
                        <td className={cellClass} style={mutedStyle}>
                          {factor.geography}
                        </td>
                        <td className={`${cellClass} mono`} style={mutedStyle}>
                          {factor.year}
                        </td>

                        <td className={cellClass}>
                          <span
                            className="rounded-md px-2 py-1 mono text-[10px] font-bold border"
                            style={{
                              background: `${confidenceColor}20`,
                              color: confidenceColor,
                              borderColor: `${confidenceColor}55`,
                            }}
                          >
                            {factor.confidence}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* DATA SOURCES */}
      {tab === "sources" && (
        <section className="space-y-4 fade-in">

          <div>
            <h2 className="text-lg font-bold" style={headingStyle}>
              Reference Data Sources
            </h2>
            <p className="text-xs mt-1" style={mutedStyle}>
              {SOURCES.length} reference LCA data sources.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {SOURCES.map((source) => (
              <article
                key={source.id}
                className="rounded-xl border p-5 transition-colors"
                style={cardStyle}
              >
                <div className="flex flex-wrap items-center gap-3 mb-4">

                  <span
                    className="rounded-md px-2.5 py-1 mono text-xs font-bold border"
                    style={{
                      background: "#3B2A1C",
                      color: colors.orange,
                      borderColor: "#80501F",
                    }}
                  >
                    {source.id}
                  </span>

                  <h3 className="text-sm font-bold" style={headingStyle}>
                    {source.shortName}
                  </h3>

                  <span
                    className="mono text-[10px] ml-auto"
                    style={mutedStyle}
                  >
                    VERIFIED: {source.lastVerified}
                  </span>
                </div>

                <p className="text-sm font-medium mb-2" style={headingStyle}>
                  {source.name}
                </p>

                <p className="text-xs leading-relaxed" style={mutedStyle}>
                  {source.methodology}
                </p>

                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mono text-xs mt-4 break-all hover:underline"
                    style={{ color: colors.orange }}
                  >
                    {source.url}
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* DATABASE NOTE */}
      <footer
        className="rounded-xl border p-4 md:p-5"
        style={{
          background: colors.black,
          borderColor: colors.border,
        }}
      >
        <div className="flex items-start gap-3">
          <span className="text-lg" style={{ color: colors.orange }}>
            ⓘ
          </span>
          <div>
            <p className="text-xs font-bold mb-1" style={{ color: colors.orange }}>
              DATABASE INFORMATION
            </p>
            <p className="text-xs leading-relaxed" style={mutedStyle}>
              This page displays the material, carbon-factor and reference-source
              configuration currently defined in the application. It is
              read-only. Production database changes require authenticated
              backend integration.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
