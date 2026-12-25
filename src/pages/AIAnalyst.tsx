
import { useEffect, useMemo, useState } from "react";
import { getAllRecords, type CalcRecord } from "../data/records";
import {
  getInputBatches,
  getDemoMode,
} from "../data/storage";
import {
  answerCarbonQuestion,
  buildAIInsights,
  type AIInsight,
} from "../data/ai";
import { askCarbonAI } from "../data/aiApi";

const tone = {
  success: "#F58216",
  warning: "#FFB45C",
  info: "#D8D8D8",
} as const;

export default function AIAnalyst() {
  const [records, setRecords] = useState<CalcRecord[]>(
    () => getAllRecords()
  );

  const [inputs, setInputs] = useState(
    () => getInputBatches()
  );

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [usingLocalFallback, setUsingLocalFallback] =
    useState(false);

  const [demoMode, setDemoModeState] = useState(
    () => getDemoMode()
  );

  function refresh() {
    setRecords(getAllRecords());
    setInputs(getInputBatches());
    setDemoModeState(getDemoMode());
  }

  useEffect(() => {
    window.addEventListener("carbon-data-updated", refresh);
    window.addEventListener("carbon-records-updated", refresh);
    window.addEventListener("carbon-mode-updated", refresh);

    return () => {
      window.removeEventListener("carbon-data-updated", refresh);
      window.removeEventListener("carbon-records-updated", refresh);
      window.removeEventListener("carbon-mode-updated", refresh);
    };
  }, []);

  const insights: AIInsight[] = useMemo(
    () => buildAIInsights(records, inputs),
    [records, inputs]
  );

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

  const negativeRecords = useMemo(
    () =>
      records.filter(
        (record) => record.co2eAvoidedTonnes < 0
      ),
    [records]
  );

  const averageSavingPerTonne =
    totalMaterial > 0
      ? (totalCO2e / totalMaterial) * 1000
      : 0;

  async function ask(e: React.FormEvent) {
    e.preventDefault();

    const q = question.trim();

    if (!q || loading) return;

    setLoading(true);
    setAiError("");
    setUsingLocalFallback(false);

    try {
      const response = await askCarbonAI(q, {
        mode: demoMode ? "demo" : "live",
        records,
        inputs,
      });

      setAnswer(response);
    } catch (error) {
      setAnswer(
        answerCarbonQuestion(q, records, inputs)
      );

      setUsingLocalFallback(true);

      setAiError(
        error instanceof Error
          ? error.message
          : "The generative AI service is unavailable."
      );
    } finally {
      setLoading(false);
    }
  }

  const prompts = [
    "Summarize my recorded carbon savings.",
    "Which calculated batch has the largest saving?",
    "What data is missing or inconsistent?",
    "Which materials contribute most to the recorded savings?",
  ];

  const panelStyle: React.CSSProperties = {
    background: "#202329",
    border: "1px solid #3A3D42",
    borderRadius: "18px",
  };

  const mutedText: React.CSSProperties = {
    color: "#A5A8AD",
  };

  return (
    <div
      className="fade-in max-w-6xl space-y-7"
      style={{ color: "#FFFFFF" }}
    >
      {/* HEADER */}

      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <p
            className="mono text-xs tracking-widest font-semibold"
            style={{ color: "#F58216" }}
          >
            INTELLIGENCE
          </p>

          <span
            className="text-[10px] px-3 py-1 rounded-full mono font-semibold"
            style={{
              background: demoMode ? "#F5821620" : "#FFFFFF12",
              color: demoMode ? "#FFB45C" : "#FFFFFF",
              border: `1px solid ${demoMode ? "#F5821660" : "#55585E"}`,
            }}
          >
            {demoMode ? "DEMO DATA" : "LIVE DATA"}
          </span>
        </div>

        <h1
          className="text-3xl md:text-4xl font-bold tracking-tight mt-2"
          style={{ color: "#FFFFFF" }}
        >
          Carbon AI Analyst
        </h1>

        <p
          className="mt-2 text-sm leading-relaxed max-w-3xl"
          style={mutedText}
        >
          Analyze stored operational data and deterministic
          calculation records without changing the underlying
          carbon calculation.
        </p>
      </div>

      {/* KPI SUMMARY */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Stored Inputs",
            value: inputs.length,
            accent: false,
          },
          {
            label: "Calculated Records",
            value: records.length,
            accent: false,
          },
          {
            label: "Material Processed",
            value: `${totalMaterial.toFixed(2)} t`,
            accent: false,
          },
          {
            label: "Material CO₂e Avoided",
            value: `${totalCO2e.toFixed(3)} t`,
            accent: true,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border p-5 transition-all duration-200 hover:border-orange-500/60"
            style={{
              background: "#202329",
              borderColor: "#3A3D42",
            }}
          >
            <p
              className="mono text-[10px] md:text-xs tracking-wider font-semibold"
              style={{ color: "#A5A8AD" }}
            >
              {item.label.toUpperCase()}
            </p>

            <p
              className="text-xl md:text-2xl font-bold mt-3 break-words"
              style={{
                color:
                  item.accent
                    ? totalCO2e < 0
                      ? "#FF6B6B"
                      : "#F58216"
                    : "#FFFFFF",
              }}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* DATA REVIEW */}

      {negativeRecords.length > 0 && (
        <div
          className="rounded-2xl border p-5"
          style={{
            background: "#2A2020",
            borderColor: "#A94444",
          }}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: "#FF6B6B" }}>●</span>
            <p
              className="font-semibold text-sm"
              style={{ color: "#FF6B6B" }}
            >
              Data review required
            </p>
          </div>

          <p
            className="text-xs mt-2 leading-relaxed"
            style={{ color: "#E8B5B5" }}
          >
            {negativeRecords.length} calculated record
            {negativeRecords.length !== 1 ? "s" : ""} currently
            produces a negative avoided-emissions value. Carbon
            AI can identify these records and explain the data,
            but it will not alter or hide the calculation.
          </p>
        </div>
      )}

      {/* DETERMINISTIC INSIGHTS */}

      <div className="rounded-2xl p-5 md:p-6" style={panelStyle}>
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{
              background: "#F582161C",
              border: "1px solid #F5821640",
            }}
          >
            🤖
          </div>

          <div>
            <p
              className="font-semibold"
              style={{ color: "#FFFFFF" }}
            >
              Data & Carbon Insights
            </p>

            <p className="text-xs mt-1" style={mutedText}>
              Rule-based checks from the data currently stored
              in this browser.
            </p>
          </div>
        </div>

        {insights.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-3">
            {insights.map((insight, index) => (
              <div
                key={index}
                className="rounded-xl border p-4 transition-all duration-200 hover:border-orange-500/50"
                style={{
                  background: "#191B20",
                  borderColor: "#3A3D42",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      background: tone[insight.type],
                    }}
                  />

                  <p
                    className="text-sm font-semibold"
                    style={{ color: "#FFFFFF" }}
                  >
                    {insight.title}
                  </p>
                </div>

                <p
                  className="text-xs leading-relaxed mt-3"
                  style={{ color: "#B8BBC0" }}
                >
                  {insight.detail}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm" style={mutedText}>
            No additional data insights are available yet.
          </p>
        )}
      </div>

      {/* ASK CARBON AI */}

      <div className="rounded-2xl p-5 md:p-6" style={panelStyle}>
        <div className="flex items-center gap-2 mb-2">
          <span style={{ color: "#F58216" }}>✦</span>

          <p
            className="mono text-xs tracking-widest font-semibold"
            style={{ color: "#F58216" }}
          >
            ASK CARBON AI
          </p>
        </div>

        <p
          className="text-sm mb-5 leading-relaxed"
          style={mutedText}
        >
          Ask questions about the stored dataset. Generative
          AI explains the supplied data and calculation
          results. It does not create, replace, or modify
          emission factors or carbon calculations.
        </p>

        {/* SUGGESTED QUESTIONS */}

        <p
          className="text-[11px] mono tracking-wider mb-3 font-semibold"
          style={{ color: "#A5A8AD" }}
        >
          SUGGESTED QUESTIONS
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setQuestion(prompt)}
              className="px-3 py-2 rounded-lg border text-xs text-left transition-all duration-200 hover:border-orange-500 hover:text-white"
              style={{
                background: "#191B20",
                borderColor: "#45484E",
                color: "#D8D8D8",
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* QUESTION FORM */}

        <form
          onSubmit={ask}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your stored carbon data..."
            className="flex-1 min-w-0 rounded-xl px-4 py-3 text-sm border focus:outline-none focus:border-orange-500"
            style={{
              background: "#191B20",
              borderColor: "#45484E",
              color: "#FFFFFF",
            }}
          />

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="px-7 py-3 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110"
            style={{
              background: "#F58216",
              color: "#191B20",
            }}
          >
            {loading ? "Thinking…" : "Ask AI →"}
          </button>
        </form>

        {/* API ERROR */}

        {aiError && (
          <div
            className="mt-4 rounded-xl border px-4 py-3"
            style={{
              background: "#2A2020",
              borderColor: "#8C5730",
            }}
          >
            <p
              className="text-xs leading-relaxed"
              style={{ color: "#FFB45C" }}
            >
              {aiError}
            </p>

            {usingLocalFallback && (
              <p
                className="text-[11px] mt-2"
                style={{ color: "#D8B98F" }}
              >
                The answer below was generated by the local
                deterministic analyst instead.
              </p>
            )}
          </div>
        )}

        {/* ANSWER */}

        {answer && (
          <div
            className="mt-5 rounded-xl border p-4 md:p-5"
            style={{
              background: "#191B20",
              borderColor: usingLocalFallback
                ? "#8C5730"
                : "#F5821660",
            }}
          >
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: usingLocalFallback
                      ? "#FFB45C"
                      : "#F58216",
                  }}
                />

                <p
                  className="mono text-xs font-semibold tracking-wider"
                  style={{
                    color: usingLocalFallback
                      ? "#FFB45C"
                      : "#F58216",
                  }}
                >
                  {usingLocalFallback
                    ? "LOCAL DATA ANALYST"
                    : "CARBON AI"}
                </p>
              </div>

              {!usingLocalFallback && (
                <span
                  className="text-[10px] px-2 py-1 rounded-full font-semibold"
                  style={{
                    background: "#F582161C",
                    color: "#FFB45C",
                    border: "1px solid #F5821640",
                  }}
                >
                  GENERATIVE AI
                </span>
              )}
            </div>

            <p
              className="text-sm leading-relaxed whitespace-pre-wrap"
              style={{ color: "#E8E8E8" }}
            >
              {answer}
            </p>
          </div>
        )}
      </div>

      {/* AI SAFETY / TRANSPARENCY */}

      <div
        className="rounded-xl px-4 py-4 border"
        style={{
          background: "#202329",
          borderColor: "#3A3D42",
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span style={{ color: "#F58216" }}>ⓘ</span>

          <p
            className="text-xs font-semibold"
            style={{ color: "#FFFFFF" }}
          >
            AI Transparency & Calculation Boundary
          </p>
        </div>

        <p
          className="text-xs leading-relaxed"
          style={{ color: "#A5A8AD" }}
        >
          The server receives the stored records and
          operational input context needed to answer the
          question. The API key remains server-side. Carbon
          totals and emission factors come from the
          deterministic application data, not from the AI.
          Missing information is not treated as a verified
          value. If the generative AI endpoint is unavailable,
          the application uses its local rule-based analyst.
        </p>
      </div>
    </div>
  );
}
