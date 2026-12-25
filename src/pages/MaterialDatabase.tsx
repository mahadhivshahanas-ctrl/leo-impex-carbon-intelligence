
import { useState, Fragment } from "react";
import {
  MATERIALS,
  CARBON_FACTORS,
  getSource,
  getUniquePolymers,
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
  red: "#FF6B6B",
  redBackground: "#301D1D",
};

const CONFIDENCE_COLOR: Record<string, string> = {
  High: "#F58216",
  Medium: "#F5B66D",
  Low: "#FF6B6B",
};

const POLYMER_COLORS: Record<string, string> = {
  PP: "#F58216",
  Nylon: "#F5B66D",
  ABS: "#D96B10",
  HDPE: "#E8A04A",
  LDPE: "#F59E58",
  PET: "#E6B77A",
  PC: "#F0C28A",
};

export default function MaterialDatabase() {
  const polymers = ["All", ...getUniquePolymers()];

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = MATERIALS.filter((material) => {
    const matchPolymer =
      filter === "All" || material.polymer === filter;

    const q = search.toLowerCase().trim();

    const matchSearch =
      !q ||
      material.description.toLowerCase().includes(q) ||
      material.grade.toLowerCase().includes(q) ||
      material.polymer.toLowerCase().includes(q) ||
      (material.filler ?? "").toLowerCase().includes(q) ||
      material.id.toLowerCase().includes(q);

    return matchPolymer && matchSearch && material.isActive;
  });

  return (
    <div
      className="fade-in space-y-6"
      style={{ color: COLORS.white }}
    >
      {/* HEADER */}
      <div>
        <p
          className="mono text-xs tracking-widest mb-2"
          style={{ color: COLORS.orange }}
        >
          DATABASE / MATERIAL INTELLIGENCE
        </p>

        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight"
          style={{ color: COLORS.white }}
        >
          Material Library
        </h1>

        <p
          className="mt-2 text-sm leading-6"
          style={{ color: COLORS.muted }}
        >
          {MATERIALS.length} materials across{" "}
          {getUniquePolymers().length} polymer families.
          Carbon factors from published LCA databases;
          estimated avoided emissions relative to virgin
          production baselines.
        </p>
      </div>

      {/* FILTERS AND SEARCH */}
      <div
        className="rounded-2xl border p-4 space-y-4"
        style={{
          background: COLORS.panel,
          borderColor: COLORS.border,
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1">
            <p
              className="mono text-xs tracking-widest mb-3"
              style={{ color: COLORS.muted }}
            >
              FILTER BY POLYMER
            </p>

            <div className="flex gap-2 flex-wrap">
              {polymers.map((polymer) => {
                const color =
                  polymer === "All"
                    ? COLORS.orange
                    : POLYMER_COLORS[polymer] ??
                      COLORS.orange;

                const active = filter === polymer;

                return (
                  <button
                    key={polymer}
                    type="button"
                    onClick={() => setFilter(polymer)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:brightness-110"
                    style={{
                      background: active
                        ? color
                        : COLORS.dark,
                      color: active
                        ? COLORS.dark
                        : COLORS.lightGrey,
                      border: `1px solid ${
                        active ? color : COLORS.border
                      }`,
                    }}
                  >
                    {polymer}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full lg:w-80">
            <label
              htmlFor="material-search"
              className="mono text-xs tracking-widest block mb-3"
              style={{ color: COLORS.muted }}
            >
              SEARCH MATERIALS
            </label>

            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke={COLORS.muted}
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>

              <input
                id="material-search"
                type="text"
                placeholder="Search grade, filler, description..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="w-full rounded-xl pl-10 pr-4 py-3 text-sm border focus:outline-none focus:ring-1"
                style={{
                  background: COLORS.dark,
                  borderColor: COLORS.border,
                  color: COLORS.white,
                  colorScheme: "dark",
                }}
              />
            </div>
          </div>
        </div>

        {(filter !== "All" || search !== "") && (
          <div className="flex items-center justify-between gap-3">
            <p
              className="text-xs"
              style={{ color: COLORS.muted }}
            >
              Showing filtered materials
            </p>

            <button
              type="button"
              onClick={() => {
                setFilter("All");
                setSearch("");
              }}
              className="text-xs font-semibold"
              style={{ color: COLORS.orange }}
            >
              CLEAR FILTERS
            </button>
          </div>
        )}
      </div>

      {/* MATERIAL TABLE */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          borderColor: COLORS.border,
          background: COLORS.panel,
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: COLORS.dark }}>
                {[
                  "Polymer",
                  "Grade / Blend",
                  "Filler",
                  "Virgin (kgCO₂e/kg)",
                  "Recycled (kgCO₂e/kg)",
                  "Saved/kg",
                  "Source",
                  "Confidence",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="text-left px-5 py-4 mono text-[10px] tracking-wider border-b whitespace-nowrap"
                    style={{
                      color: COLORS.muted,
                      borderColor: COLORS.border,
                    }}
                  >
                    {heading.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center"
                    style={{ color: COLORS.muted }}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={COLORS.subtle}
                        strokeWidth="1.5"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                      </svg>

                      <p className="font-semibold">
                        No materials found
                      </p>

                      <p className="text-xs">
                        Try another search term or polymer filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((mat, index) => {
                  const vf = CARBON_FACTORS.find(
                    (factor) =>
                      factor.materialId === mat.id &&
                      factor.factorType === "virgin"
                  );

                  const rf = CARBON_FACTORS.find(
                    (factor) =>
                      factor.materialId === mat.id &&
                      factor.factorType === "recycled"
                  );

                  const saved =
                    vf && rf ? vf.value - rf.value : null;

                  const src = vf
                    ? getSource(vf.sourceId)
                    : null;

                  const confidence =
                    rf?.confidence ??
                    vf?.confidence ??
                    "Medium";

                  const polymerColor =
                    POLYMER_COLORS[mat.polymer] ??
                    COLORS.orange;

                  const isExpanded = expanded === mat.id;

                  return (
                    <Fragment key={mat.id}>
                      {/* MAIN ROW */}
                      <tr
                        className="cursor-pointer transition-colors hover:brightness-125"
                        onClick={() =>
                          setExpanded(
                            isExpanded ? null : mat.id
                          )
                        }
                        style={{
                          background:
                            index % 2 === 0
                              ? COLORS.panel
                              : COLORS.dark,
                          borderBottom: `1px solid ${COLORS.border}`,
                        }}
                      >
                        <td className="px-5 py-4">
                          <span
                            className="mono text-xs px-2.5 py-1 rounded-lg font-semibold"
                            style={{
                              background: `${polymerColor}20`,
                              color: polymerColor,
                              border: `1px solid ${polymerColor}55`,
                            }}
                          >
                            {mat.polymer}
                          </span>
                        </td>

                        <td
                          className="px-5 py-4 font-semibold text-xs whitespace-nowrap"
                          style={{ color: COLORS.white }}
                        >
                          {mat.grade}
                        </td>

                        <td
                          className="px-5 py-4 mono text-xs whitespace-nowrap"
                          style={{ color: COLORS.muted }}
                        >
                          {mat.filler
                            ? `${mat.filler} ${
                                mat.fillerPercentage ?? ""
                              }%`
                            : "—"}
                        </td>

                        <td
                          className="px-5 py-4 mono text-xs font-medium whitespace-nowrap"
                          style={{ color: COLORS.red }}
                        >
                          {vf ? vf.value : "—"}
                        </td>

                        <td
                          className="px-5 py-4 mono text-xs whitespace-nowrap"
                          style={{ color: COLORS.lightGrey }}
                        >
                          {rf ? rf.value : "—"}
                        </td>

                        <td
                          className="px-5 py-4 mono text-xs font-bold whitespace-nowrap"
                          style={{
                            color:
                              saved !== null && saved < 0
                                ? COLORS.red
                                : COLORS.orange,
                          }}
                        >
                          {saved !== null
                            ? `${saved >= 0 ? "+" : ""}${saved.toFixed(2)}`
                            : "—"}
                        </td>

                        <td
                          className="px-5 py-4 text-xs whitespace-nowrap"
                          style={{ color: COLORS.muted }}
                        >
                          {src?.shortName ?? "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className="mono text-xs px-2 py-1 rounded-md"
                            style={{
                              background: `${
                                CONFIDENCE_COLOR[confidence] ??
                                COLORS.muted
                              }20`,
                              color:
                                CONFIDENCE_COLOR[confidence] ??
                                COLORS.muted,
                            }}
                          >
                            {confidence}
                          </span>
                        </td>
                      </tr>

                      {/* EXPANDED DETAILS */}
                      {isExpanded && (
                        <tr
                          key={`${mat.id}-expanded`}
                          style={{
                            background: COLORS.dark,
                            borderBottom: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <td colSpan={8} className="px-5 py-5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                              {/* DESCRIPTION */}
                              <div>
                                <p
                                  className="mono tracking-widest mb-3"
                                  style={{ color: COLORS.orange }}
                                >
                                  DESCRIPTION
                                </p>

                                <p
                                  className="leading-6"
                                  style={{ color: COLORS.lightGrey }}
                                >
                                  {mat.description}
                                </p>

                                <p
                                  className="mt-3"
                                  style={{ color: COLORS.muted }}
                                >
                                  MATERIAL ID:{" "}
                                  <span
                                    className="mono font-semibold"
                                    style={{ color: COLORS.orange }}
                                  >
                                    {mat.id}
                                  </span>
                                </p>
                              </div>

                              {/* APPLICATIONS */}
                              <div>
                                <p
                                  className="mono tracking-widest mb-3"
                                  style={{ color: COLORS.orange }}
                                >
                                  APPLICATIONS
                                </p>

                                <div className="flex flex-wrap gap-2">
                                  {mat.applications.map(
                                    (application) => (
                                      <span
                                        key={application}
                                        className="px-2.5 py-1.5 rounded-lg text-xs border"
                                        style={{
                                          background: COLORS.panel,
                                          borderColor: COLORS.border,
                                          color: COLORS.lightGrey,
                                        }}
                                      >
                                        {application}
                                      </span>
                                    )
                                  )}
                                </div>
                              </div>

                              {/* METHODOLOGY */}
                              <div>
                                <p
                                  className="mono tracking-widest mb-3"
                                  style={{ color: COLORS.orange }}
                                >
                                  METHODOLOGY
                                </p>

                                {vf ? (
                                  <p
                                    className="leading-6"
                                    style={{ color: COLORS.lightGrey }}
                                  >
                                    {vf.methodology}
                                  </p>
                                ) : (
                                  <p
                                    style={{ color: COLORS.muted }}
                                  >
                                    No virgin factor methodology
                                    available.
                                  </p>
                                )}

                                {src && (
                                  <p
                                    className="mt-3"
                                    style={{ color: COLORS.muted }}
                                  >
                                    SOURCE:{" "}
                                    <span
                                      style={{
                                        color: COLORS.orange,
                                      }}
                                    >
                                      {src.shortName}
                                    </span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* FACTOR DETAILS */}
                            <div
                              className="mt-5 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
                              style={{
                                borderColor: COLORS.border,
                              }}
                            >
                              <div>
                                <p
                                  className="mono text-[10px] tracking-widest mb-2"
                                  style={{ color: COLORS.muted }}
                                >
                                  VIRGIN FACTOR
                                </p>

                                <p
                                  className="mono font-semibold"
                                  style={{ color: COLORS.red }}
                                >
                                  {vf
                                    ? `${vf.value} kgCO₂e/kg`
                                    : "Not available"}
                                </p>
                              </div>

                              <div>
                                <p
                                  className="mono text-[10px] tracking-widest mb-2"
                                  style={{ color: COLORS.muted }}
                                >
                                  RECYCLED FACTOR
                                </p>

                                <p
                                  className="mono font-semibold"
                                  style={{ color: COLORS.orange }}
                                >
                                  {rf
                                    ? `${rf.value} kgCO₂e/kg`
                                    : "Not available"}
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div
          className="px-5 py-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          style={{
            background: COLORS.dark,
            borderColor: COLORS.border,
          }}
        >
          <p
            className="mono text-xs"
            style={{ color: COLORS.muted }}
          >
            {filtered.length} of {MATERIALS.length} materials
          </p>

          <p
            className="mono text-xs"
            style={{ color: COLORS.subtle }}
          >
            kgCO₂e/kg · Cradle-to-gate · Click row to expand
          </p>
        </div>
      </div>

      {/* LEGEND */}
      <div
        className="rounded-2xl border p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-7 text-xs"
        style={{
          background: COLORS.panel,
          borderColor: COLORS.border,
        }}
      >
        {/* CONFIDENCE LEVELS */}
        <div>
          <p
            className="mono tracking-widest mb-4"
            style={{ color: COLORS.orange }}
          >
            CONFIDENCE LEVELS
          </p>

          {(["High", "Medium", "Low"] as const).map(
            (confidence) => (
              <div
                key={confidence}
                className="flex items-start gap-2 mb-3"
              >
                <span
                  className="w-2 h-2 rounded-full mt-1 shrink-0"
                  style={{
                    background:
                      CONFIDENCE_COLOR[confidence],
                  }}
                />

                <span
                  className="leading-5"
                  style={{ color: COLORS.lightGrey }}
                >
                  <strong
                    style={{
                      color: CONFIDENCE_COLOR[confidence],
                    }}
                  >
                    {confidence}
                  </strong>
                  {" — "}
                  {confidence === "High"
                    ? "Published primary eco-profile"
                    : confidence === "Medium"
                    ? "Derived from constituents"
                    : "Limited data; use with caution"}
                </span>
              </div>
            )
          )}
        </div>

        {/* SYSTEM BOUNDARY */}
        <div>
          <p
            className="mono tracking-widest mb-4"
            style={{ color: COLORS.orange }}
          >
            SYSTEM BOUNDARY
          </p>

          <p
            className="leading-6"
            style={{ color: COLORS.lightGrey }}
          >
            Virgin factors cover cradle-to-gate raw material
            extraction to polymer production. Recycled factors
            cover collection, sorting, washing, and
            re-compounding. Avoided emissions are estimated
            against equivalent virgin baselines.
          </p>
        </div>

        {/* GWP METRIC */}
        <div>
          <p
            className="mono tracking-widest mb-4"
            style={{ color: COLORS.orange }}
          >
            GWP METRIC
          </p>

          <p
            className="leading-6"
            style={{ color: COLORS.lightGrey }}
          >
            CO₂-equivalent factors from published LCA sources;
            specific characterisation methodology is indicated
            per dataset (e.g. IPCC GWP100, ReCiPe 2016).
          </p>
        </div>
      </div>
    </div>
  );
}
