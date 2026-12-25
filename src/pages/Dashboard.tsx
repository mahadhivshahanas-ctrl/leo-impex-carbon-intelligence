
import { useEffect, useMemo, useState } from "react";
import type { CalcRecord } from "../data/records";
import { getStoredRecords } from "../data/storage";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

/* LEO IMPEX BRAND COLOURS */
const ORANGE = "#F58216";
const WHITE = "#FFFFFF";
const LIGHT_GREY = "#D8D8D8";
const CHARCOAL = "#24272C";
const DARK = "#191B20";
const BORDER = "#3A3D42";
const MUTED = "#A5A8AD";

const POLYMER_COLORS: Record<string, string> = {
  PP: ORANGE,
  Nylon: WHITE,
  ABS: "#D96B10",
  HDPE: "#A5A8AD",
  LDPE: "#F5B66D",
  PET: "#FFFFFF",
  PC: "#777C84",
};

function fmt(n: number, dec = 2) {
  return Number(n || 0).toLocaleString("en-GB", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}

function StatCard({
  label,
  value,
  unit,
  sub,
  color,
  bg,
}: {
  label: string;
  value: string;
  unit: string;
  sub: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      className="rounded-2xl p-5 border flex flex-col gap-3"
      style={{
        background: bg,
        borderColor: bg === ORANGE ? ORANGE : BORDER,
      }}
    >
      <div className="flex items-center justify-between">
        <p
          className="mono text-xs tracking-widest font-bold"
          style={{ color }}
        >
          {label.toUpperCase()}
        </p>
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 6px ${color}`,
          }}
        />
      </div>

      <div>
        <p className="text-4xl font-bold leading-none tracking-tight" style={{ color: WHITE }}>
          {value}
        </p>
        <p className="mono text-xs mt-1.5 font-semibold" style={{ color }}>
          {unit}
        </p>
      </div>

      <p className="text-xs" style={{ color: bg === ORANGE ? WHITE : LIGHT_GREY }}>
        {sub}
      </p>
    </div>
  );
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
  }>;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-lg px-3 py-2 border text-xs mono"
      style={{
        background: DARK,
        borderColor: ORANGE,
        color: WHITE,
      }}
    >
      <p style={{ color: ORANGE }}>{payload[0].name}</p>
      <p className="mt-0.5">{fmt(payload[0].value)} tCO₂e</p>
    </div>
  );
};

const AreaTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-lg px-3 py-2 border text-xs mono"
      style={{
        background: DARK,
        borderColor: ORANGE,
        color: WHITE,
      }}
    >
      <p style={{ color: LIGHT_GREY }}>{label}</p>
      <p className="mt-0.5" style={{ color: ORANGE }}>
        {fmt(payload[0].value, 3)} tCO₂e
      </p>
    </div>
  );
};

export default function Dashboard() {
  const [records, setRecords] = useState<CalcRecord[]>(() =>
    getStoredRecords()
  );

  // Refresh when new calculations are saved or records are cleared.
  useEffect(() => {
    const syncRecords = () => {
      setRecords(getStoredRecords());
    };

    window.addEventListener("carbon-records-updated", syncRecords);
    window.addEventListener("carbon-mode-updated", syncRecords);

    // Also refresh when returning to this browser tab.
    window.addEventListener("focus", syncRecords);

    return () => {
      window.removeEventListener("carbon-records-updated", syncRecords);
      window.removeEventListener("carbon-mode-updated", syncRecords);
      window.removeEventListener("focus", syncRecords);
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

  const polymerData = useMemo(() => {
    const grouped: Record<string, { quantity: number; co2e: number }> = {};

    records.forEach((record) => {
      const polymer = record.polymer || "Unclassified";

      if (!grouped[polymer]) {
        grouped[polymer] = { quantity: 0, co2e: 0 };
      }

      grouped[polymer].quantity += record.quantityTonnes;
      grouped[polymer].co2e += record.co2eAvoidedTonnes;
    });

    return Object.entries(grouped)
      .map(([label, value], index) => ({
        label,
        name: label,
        ...value,
        fill:
          POLYMER_COLORS[label] ??
          (index % 2 === 0 ? ORANGE : WHITE),
      }))
      .sort((a, b) => b.co2e - a.co2e);
  }, [records]);

  const positivePolymerData = polymerData.filter(
    (item) => item.co2e > 0
  );

  const recent = useMemo(
    () =>
      [...records].sort((a, b) => {
        const dateDifference = b.date.localeCompare(a.date);
        return dateDifference !== 0
          ? dateDifference
          : b.id.localeCompare(a.id);
      }).slice(0, 6),
    [records]
  );

  const timeline = useMemo(() => {
    const sorted = [...records].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    return sorted.reduce<
      Array<{ date: string; co2e: number; cumulative: number }>
    >((acc, record) => {
      const previous = acc[acc.length - 1];

      acc.push({
        date: record.date,
        co2e: record.co2eAvoidedTonnes,
        cumulative:
          (previous?.cumulative ?? 0) +
          record.co2eAvoidedTonnes,
      });

      return acc;
    }, []);
  }, [records]);

  const polymerCount = polymerData.length;

  return (
    <div
      className="fade-in space-y-7"
      style={{ background: CHARCOAL, color: WHITE }}
    >
      {/* HEADER */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p
            className="mono text-xs tracking-widest mb-1.5 font-bold"
            style={{ color: ORANGE }}
          >
            LEO IMPEX PLASTIC RECYCLING
          </p>

          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ color: WHITE }}
          >
            Carbon Intelligence
          </h1>

          <p className="mt-1.5 text-sm" style={{ color: LIGHT_GREY }}>
            Carbon impact summary from saved calculation records.
          </p>
        </div>

        <div
          className="flex items-center gap-2 px-4 py-2 rounded-full border"
          style={{
            background: DARK,
            borderColor: BORDER,
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              background: records.length > 0 ? ORANGE : MUTED,
            }}
          />
          <span
            className="mono text-xs font-semibold"
            style={{ color: WHITE }}
          >
            {records.length > 0
              ? "Saved calculation records"
              : "Waiting for records"}
          </span>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="CO₂e Avoided"
          value={fmt(totalCO2e)}
          unit="tCO₂e total"
          sub="Based on saved calculations"
          color={WHITE}
          bg={ORANGE}
        />

        <StatCard
          label="Material Processed"
          value={fmt(totalMaterial, 1)}
          unit="tonnes"
          sub="Total saved material quantity"
          color={WHITE}
          bg={ORANGE}
        />

        <StatCard
          label="Calculations"
          value={String(records.length)}
          unit="saved records"
          sub="Available in this browser"
          color={ORANGE}
          bg={DARK}
        />

        <StatCard
          label="Polymer Types"
          value={String(polymerCount)}
          unit="recorded streams"
          sub="Across saved calculations"
          color={ORANGE}
          bg={DARK}
        />
      </div>

      {/* EMPTY STATE */}
      {records.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{
            background: DARK,
            borderColor: BORDER,
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl"
            style={{
              background: "#30271F",
              color: ORANGE,
            }}
          >
            +
          </div>

          <h2 className="text-lg font-bold" style={{ color: WHITE }}>
            No saved calculations yet
          </h2>

          <p
            className="text-sm mt-2 max-w-md mx-auto"
            style={{ color: MUTED }}
          >
            Once a calculation is saved through the Calculator or
            Data Input page, its information will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* CHARTS */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* CUMULATIVE CO2e AREA CHART */}
            <div
              className="lg:col-span-3 rounded-2xl border p-6"
              style={{
                background: DARK,
                borderColor: BORDER,
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <p
                  className="mono text-xs tracking-widest font-bold"
                  style={{ color: WHITE }}
                >
                  CUMULATIVE CO₂e AVOIDED
                </p>

                <span
                  className="mono text-xs px-2 py-0.5 rounded"
                  style={{
                    background: "#30271F",
                    color: ORANGE,
                  }}
                >
                  tCO₂e
                </span>
              </div>

              <ResponsiveContainer width="100%" height={200}>
                <AreaChart
                  data={timeline}
                  margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="orangeGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={ORANGE}
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor={ORANGE}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={BORDER}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{
                      fill: LIGHT_GREY,
                      fontSize: 10,
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{
                      fill: LIGHT_GREY,
                      fontSize: 10,
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip content={<AreaTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    stroke={ORANGE}
                    strokeWidth={3}
                    fill="url(#orangeGrad)"
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: ORANGE,
                      stroke: WHITE,
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* POLYMER DONUT CHART */}
            <div
              className="lg:col-span-2 rounded-2xl border p-6 flex flex-col"
              style={{
                background: DARK,
                borderColor: BORDER,
              }}
            >
              <p
                className="mono text-xs tracking-widest mb-4 font-bold"
                style={{ color: WHITE }}
              >
                CO₂e BY POLYMER
              </p>

              {positivePolymerData.length === 0 ? (
                <div
                  className="flex-1 flex items-center justify-center text-sm text-center"
                  style={{ color: MUTED }}
                >
                  No positive CO₂e values available for the chart.
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie
                        data={positivePolymerData}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="co2e"
                        nameKey="name"
                        strokeWidth={0}
                      >
                        {positivePolymerData.map((entry) => (
                          <Cell
                            key={entry.label}
                            fill={entry.fill}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="w-full mt-3 space-y-1.5">
                    {polymerData.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between text-xs"
                      >
                        <span
                          className="flex items-center gap-2"
                          style={{ color: WHITE }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: item.fill }}
                          />
                          {item.label}
                        </span>

                        <span
                          className="mono font-semibold"
                          style={{
                            color:
                              item.co2e >= 0 ? ORANGE : "#FF6B6B",
                          }}
                        >
                          {fmt(item.co2e)} t
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RECENT CALCULATIONS */}
          <div
            className="rounded-2xl border p-6"
            style={{
              background: DARK,
              borderColor: BORDER,
            }}
          >
            <p
              className="mono text-xs tracking-widest mb-4 font-bold"
              style={{ color: WHITE }}
            >
              RECENT CALCULATIONS
            </p>

            <div className="space-y-1.5">
              {recent.map((record) => {
                const color =
                  POLYMER_COLORS[record.polymer] ?? ORANGE;

                return (
                  <div
                    key={record.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl"
                    style={{
                      background: CHARCOAL,
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="mono text-xs px-2 py-1 rounded-lg font-bold"
                        style={{
                          background: "#30271F",
                          color,
                        }}
                      >
                        {record.polymer || "N/A"}
                      </span>

                      <div className="min-w-0">
                        <p
                          className="text-xs font-semibold"
                          style={{ color: WHITE }}
                        >
                          {record.grade || record.materialId}
                        </p>

                        <p
                          className="mono text-xs"
                          style={{ color: LIGHT_GREY }}
                        >
                          {record.date} · {record.ref}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className="mono text-sm font-bold"
                        style={{
                          color:
                            record.co2eAvoidedTonnes >= 0
                              ? ORANGE
                              : "#FF6B6B",
                        }}
                      >
                        {fmt(record.co2eAvoidedTonnes, 3)} t
                      </p>

                      <p
                        className="mono text-xs"
                        style={{ color: LIGHT_GREY }}
                      >
                        {fmt(record.quantityTonnes, 2)} t in
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* FOOTER */}
      <div
        className="rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
        style={{
          background: DARK,
          borderColor: BORDER,
        }}
      >
        <p className="text-xs" style={{ color: MUTED }}>
          Dashboard figures are calculated from saved browser records.
        </p>

        <p className="mono text-xs" style={{ color: ORANGE }}>
          {records.length} RECORD{records.length === 1 ? "" : "S"}
        </p>
      </div>
    </div>
  );
}
