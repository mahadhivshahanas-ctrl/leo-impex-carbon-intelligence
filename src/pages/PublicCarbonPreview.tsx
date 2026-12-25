
import { useEffect, useState } from "react";
import "./PublicCarbonPreview.css";

type LocalRecord = {
  id?: string;
  date?: string;
  materialId?: string;
  polymer?: string;
  material?: string;
  grade?: string;
  quantityTonnes?: number;
  co2eAvoidedTonnes?: number;
  operator?: string;
  ref?: string;
};

type PublicRecord = {
  material?: string;
  grade?: string;
  quantityTonnes?: number;
  co2eAvoidedTonnes?: number;
  virginBaselineKgCO2e?: number;
  reprocessedPathwayKgCO2e?: number;
  virginFactor?: number;
  reprocessedFactor?: number;
  factorUnit?: string;
  factorStatus?: string;
  sourceName?: string;
  sourceYear?: string | number;
  sourceUrl?: string;
  formula?: string;
};

type PublicReport = {
  co2eAvoidedTonnes?: number;
  co2eAvoidedKg?: number;
  totalCo2eAvoidedTonnes?: number;
  totalCo2eAvoidedKg?: number;
  recordCount?: number;
  quantityTonnes?: number;
  materialQuantityTonnes?: number;
  lastUpdated?: string;
  sourceStatus?: string;
  records?: PublicRecord[];
};

const STORAGE_KEY = "carbon-intelligence-calculation-records-v1";

const SAMPLE = {
  totalKg: 1250.5,
  material: "PP-GF20",
  grade: "Illustrative grade example",
  quantity: 1,
  baseline: 1650,
  pathway: 680,
  virginFactor: 1.65,
  reprocessedFactor: 0.68,
  factorUnit: "tCO₂e / tonne",
  factorStatus: "Illustrative only — not verified",
  sourceName: "Source details to be confirmed",
  sourceYear: "—",
  sourceUrl: "",
};

function formatNumber(value: number, digits = 2) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

function readLocalRecords(): LocalRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to read saved carbon records:", error);
    return [];
  }
}

export default function PublicCarbonPreview() {
  const [report, setReport] = useState<PublicReport | null>(null);
  const [localRecords, setLocalRecords] = useState<LocalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [open, setOpen] = useState(false);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    let alive = true;

    setLocalRecords(readLocalRecords());

    async function loadReport() {
      try {
        const response = await fetch("/api/carbon-report", {
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error("Reporting API unavailable");
        }

        const data: PublicReport = await response.json();

        if (alive) {
          setReport(data);
          setApiError(data.sourceStatus !== "connected");
        }
      } catch (error) {
        console.error("Carbon report API:", error);

        if (alive) {
          setApiError(true);
          setReport(null);
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    void loadReport();

    return () => {
      alive = false;
    };
  }, []);

  // Calculate local totals from saved browser records.
  const localTotalKg = localRecords.reduce((total, record) => {
    const value = Number(record.co2eAvoidedTonnes ?? 0);

    return total + (Number.isFinite(value) ? value * 1000 : 0);
  }, 0);

  const localLatest = localRecords[0];

  // Read cumulative totals from the reporting API.
  const apiKg =
    report?.totalCo2eAvoidedKg ??
    report?.co2eAvoidedKg;

  const apiTonnes =
    report?.totalCo2eAvoidedTonnes ??
    report?.co2eAvoidedTonnes;

  const apiTotalKg =
    apiKg !== undefined
      ? Number(apiKg)
      : apiTonnes !== undefined
        ? Number(apiTonnes) * 1000
        : null;

  const apiHasData =
    report?.sourceStatus === "connected" &&
    apiTotalKg !== null &&
    Number.isFinite(apiTotalKg) &&
    (
      (report?.recordCount ?? 0) > 0 ||
      apiTotalKg > 0
    );

  const liveRecord = report?.records?.[0];

  // Latest individual calculation result.
  const detailCo2eKg =
    liveRecord?.co2eAvoidedTonnes !== undefined
      ? Number(liveRecord.co2eAvoidedTonnes) * 1000
      : useLocalFallback();

  function useLocalFallback(): number | null {
    if (localLatest?.co2eAvoidedTonnes !== undefined) {
      return Number(localLatest.co2eAvoidedTonnes) * 1000;
    }

    return null;
  }

  // Prefer the shared database over browser-only records.
  const useApi = apiHasData;
  const useLocal = !useApi && localRecords.length > 0;
  const useLive = useApi || useLocal;

  const totalKg =
    useApi
      ? apiTotalKg
      : useLocal
        ? localTotalKg
        : showSample
          ? SAMPLE.totalKg
          : null;

  const material =
    liveRecord?.material ??
    localLatest?.polymer ??
    localLatest?.material ??
    localLatest?.materialId ??
    (showSample ? SAMPLE.material : "Not available");

  const grade =
    liveRecord?.grade ??
    localLatest?.grade ??
    (showSample ? SAMPLE.grade : "Not available");

  const quantity =
    liveRecord?.quantityTonnes ??
    localLatest?.quantityTonnes ??
    (showSample ? SAMPLE.quantity : null);

  // Do not invent missing calculation factors or provenance.
  const baseline =
    liveRecord?.virginBaselineKgCO2e ??
    (!useLive && showSample ? SAMPLE.baseline : null);

  const pathway =
    liveRecord?.reprocessedPathwayKgCO2e ??
    (!useLive && showSample ? SAMPLE.pathway : null);

  const virginFactor =
    liveRecord?.virginFactor ??
    (!useLive && showSample ? SAMPLE.virginFactor : null);

  const reprocessedFactor =
    liveRecord?.reprocessedFactor ??
    (!useLive && showSample ? SAMPLE.reprocessedFactor : null);

  const factorUnit =
    liveRecord?.factorUnit ??
    (!useLive && showSample ? SAMPLE.factorUnit : "");

  const factorStatus =
    liveRecord?.factorStatus ??
    (!useLive && showSample
      ? SAMPLE.factorStatus
      : "Not supplied with saved calculation");

  const sourceName =
    liveRecord?.sourceName ??
    (!useLive && showSample
      ? SAMPLE.sourceName
      : "Source information not available");

  const sourceYear =
    liveRecord?.sourceYear ??
    (!useLive && showSample ? SAMPLE.sourceYear : "Not available");

  const sourceUrl =
    liveRecord?.sourceUrl ??
    (!useLive && showSample ? SAMPLE.sourceUrl : "");

  const recordCount = useApi
    ? report?.recordCount ?? report?.records?.length ?? 0
    : localRecords.length;

  const lastUpdated = report?.lastUpdated
    ? new Date(report.lastUpdated).toLocaleString("en-IN")
    : null;

  return (
    <main className="public-preview-page">
      <div className="public-preview-topline">
        <span className="public-brand-mark">L</span>
        <span>LEO IMPEX</span>
        <span className="public-top-divider">/</span>
        <span className="public-muted">Carbon Intelligence</span>
        <span className="public-preview-pill">PUBLIC REPORT</span>
      </div>

      <section className="public-hero">
        <div className="public-hero-copy">
          <p className="public-eyebrow">
            <span className="public-live-dot" />
            RESPONSIBLE MATERIALS · TRANSPARENT IMPACT
          </p>

          <h1>
            Progress you can <em>trace.</em>
          </h1>

          <p className="public-lede">
            A clearer view of estimated material-level CO₂e avoided
            through plastic reprocessing, with the calculation basis
            available to inspect.
          </p>

          <p className="public-preview-note">
            Cumulative reporting data is retrieved from the shared
            carbon calculation database. Individual calculation details
            are shown where saved records provide the information.
          </p>
        </div>

        <button
          className="public-impact-card"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label="Open carbon calculation details"
        >
          <span className="public-card-top">
            <span className="public-leaf-icon">✳</span>
            <span className="public-click-label">
              VIEW CALCULATION <span aria-hidden="true">↗</span>
            </span>
          </span>

          <span className="public-card-label">
            Cumulative CO₂e avoided
          </span>

          <span className="public-card-value">
            {totalKg === null ? "—" : formatNumber(totalKg)}
            <small> kg</small>
          </span>

          <span className="public-card-bottom">
            <span>
              {useApi
                ? "Published database data"
                : useLocal
                  ? "Saved browser records"
                  : showSample
                    ? "Illustrative sample"
                    : "No actual calculation data"}
            </span>
            <span className="public-arrow">→</span>
          </span>
        </button>
      </section>

      <section className="public-preview-foot">
        <div>
          <span className="public-foot-number">01</span>
          <div>
            <strong>Material-level calculation</strong>
            <p>Baseline minus reprocessed pathway.</p>
          </div>
        </div>

        <div>
          <span className="public-foot-number">02</span>
          <div>
            <strong>Source transparency</strong>
            <p>Factors and provenance shown with context.</p>
          </div>
        </div>

        <div>
          <span className="public-foot-number">03</span>
          <div>
            <strong>Publication boundary</strong>
            <p>Public display is separate from staff records.</p>
          </div>
        </div>
      </section>

      <div className="public-preview-status" role="status">
        <span
          className={
            useApi
              ? "status-dot connected"
              : "status-dot"
          }
        />

        {loading
          ? "Checking reporting database…"
          : useApi
            ? "Reporting database connected."
            : useLocal
              ? `Showing ${recordCount} saved local calculation record(s).`
              : "No actual calculation records found."}

        {!useLive && (
          <label className="sample-toggle">
            <input
              type="checkbox"
              checked={showSample}
              onChange={(e) => setShowSample(e.target.checked)}
            />
            Show illustrative sample
          </label>
        )}

        {apiError && (
          <span className="status-api-hint">
            Reporting API unavailable
          </span>
        )}

        {lastUpdated && useApi && (
          <span className="status-api-hint">
            Last updated: {lastUpdated}
          </span>
        )}
      </div>

      {open && (
        <div
          className="public-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <section
            className="public-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="public-modal-title"
          >
            <div className="public-modal-head">
              <div>
                <p className="public-eyebrow">
                  CARBON CALCULATION DETAILS
                </p>

                <h2 id="public-modal-title">
                  How this figure is calculated
                </h2>
              </div>

              <button
                className="public-close"
                onClick={() => setOpen(false)}
                aria-label="Close calculation details"
              >
                ×
              </button>
            </div>

            {!useLive && showSample && (
              <div className="public-sample-warning">
                <span>ⓘ</span>
                <span>
                  <strong>Illustrative sample only.</strong>
                  {" "}These values are placeholders and are not
                  verified Leo Impex results.
                </span>
              </div>
            )}

            {!useLive && !showSample && (
              <div className="public-sample-warning">
                <span>ⓘ</span>
                <span>
                  No actual calculation records are available.
                  Complete a calculation and save its record first.
                </span>
              </div>
            )}

            <div className="public-modal-total">
              <span>CO₂e avoided</span>

              <strong>
                {detailCo2eKg === null
                  ? showSample && !useLive
                    ? `${formatNumber(SAMPLE.totalKg)} kg CO₂e`
                    : "Not available"
                  : `${formatNumber(detailCo2eKg)} kg CO₂e`}
              </strong>

              <small>
                {useApi
                  ? "Returned by reporting API"
                  : useLocal
                    ? "Calculated from saved browser records"
                    : "Illustrative preview value · not live company data"}
              </small>
            </div>

            <div className="public-section-title">
              Calculation breakdown <span>kg CO₂e</span>
            </div>

            <div className="public-breakdown">
              <div>
                <span className="breakdown-marker baseline" />

                <span>
                  <strong>Virgin-material baseline</strong>
                  <small>
                    Separate baseline value not available in the saved record
                  </small>
                </span>

                <b>
                  {baseline === null
                    ? "—"
                    : formatNumber(baseline)}
                </b>
              </div>

              <div>
                <span className="breakdown-marker pathway" />

                <span>
                  <strong>Reprocessed pathway</strong>
                  <small>
                    Separate pathway value not available in the saved record
                  </small>
                </span>

                <b>
                  {pathway === null
                    ? "—"
                    : formatNumber(pathway)}
                </b>
              </div>

              <div className="breakdown-result">
                <span>
                  <strong>Saved CO₂e avoided result</strong>
                  <small>
                    Retrieved from the actual calculation record
                  </small>
                </span>

                <b>
                  {detailCo2eKg === null
                    ? showSample && !useLive
                      ? formatNumber(SAMPLE.totalKg)
                      : "—"
                    : formatNumber(detailCo2eKg)}
                </b>
              </div>
            </div>

            <div className="public-formula">
              <span>CALCULATION METHOD</span>

              <code>
                CO₂e avoided = Virgin-material baseline − Reprocessed pathway
              </code>

              <small>
                Separate baseline and pathway values are not currently
                available in the published database record.
              </small>
            </div>

            <div className="public-section-title">
              Material and emission factors
            </div>

            <div className="public-details-grid">
              <div>
                <span>Material / grade</span>
                <strong>{material} · {grade}</strong>
              </div>

              <div>
                <span>Quantity basis</span>
                <strong>
                  {quantity === null
                    ? "Not available"
                    : `${formatNumber(quantity, 3)} tonne`}
                </strong>
              </div>

              <div>
                <span>Virgin factor</span>
                <strong>
                  {virginFactor === null
                    ? "Not available"
                    : `${formatNumber(virginFactor, 3)} ${factorUnit}`}
                </strong>
              </div>

              <div>
                <span>Reprocessed factor</span>
                <strong>
                  {reprocessedFactor === null
                    ? "Not available"
                    : `${formatNumber(reprocessedFactor, 3)} ${factorUnit}`}
                </strong>
              </div>
            </div>

            <div className="public-source-card">
              <div className="source-icon">↗</div>

              <div className="source-content">
                <span className="source-label">
                  FACTOR PROVENANCE
                </span>

                <strong>{sourceName}</strong>

                <p>
                  Emission-factor source, publication year, geography and
                  system boundary have not yet been supplied with this
                  calculation record. Independent verification is pending.
                </p>

                {sourceYear !== "Not available" && (
                  <small>Publication year: {sourceYear}</small>
                )}

                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open source reference ↗
                  </a>
                )}
              </div>

              <span className="factor-status">
                {factorStatus}
              </span>
            </div>

            <p className="public-method-note">
              Method note: this popup reports material-level avoided
              emissions. Electricity and transport are not silently
              deducted. A source reference alone does not constitute
              independent verification.
            </p>

            <div className="public-modal-actions">
              <button
                className="public-secondary-button"
                onClick={() => setOpen(false)}
              >
                Close details
              </button>

              <span>
                Values and provenance should match the published
                calculation record.
              </span>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
