import type { CalcRecord } from "./records";
import type { InputBatch } from "./storage";

export interface CarbonAIContext {
  mode: "demo" | "live";
  inputs: InputBatch[];
  records: CalcRecord[];
}

export async function askCarbonAI(
  question: string,
  context: CarbonAIContext
): Promise<string> {
  const response = await fetch(
    "/api/carbon-ai",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: question.trim(),
        context: buildSafeContext(context),
      }),
    }
  );

  const data = await response
    .json()
    .catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error ||
        "Carbon AI could not be reached."
    );
  }

  return String(
    data?.answer ||
      "The AI returned an empty response."
  );
}

function buildSafeContext(
  context: CarbonAIContext
) {
  const records = context.records;
  const inputs = context.inputs;

  const processedTonnes =
    records.reduce(
      (sum, record) =>
        sum + record.quantityTonnes,
      0
    );

  const co2eAvoidedTonnes =
    records.reduce(
      (sum, record) =>
        sum + record.co2eAvoidedTonnes,
      0
    );

  const negativeRecords =
    records.filter(
      (record) =>
        record.co2eAvoidedTonnes < 0
    );

  const polymerSummary: Record<
    string,
    {
      quantityTonnes: number;
      co2eAvoidedTonnes: number;
      recordCount: number;
    }
  > = {};

  for (const record of records) {
    if (!polymerSummary[record.polymer]) {
      polymerSummary[record.polymer] = {
        quantityTonnes: 0,
        co2eAvoidedTonnes: 0,
        recordCount: 0,
      };
    }

    polymerSummary[
      record.polymer
    ].quantityTonnes +=
      record.quantityTonnes;

    polymerSummary[
      record.polymer
    ].co2eAvoidedTonnes +=
      record.co2eAvoidedTonnes;

    polymerSummary[
      record.polymer
    ].recordCount += 1;
  }

  return {
    /*
     * The AI receives the operating mode so it
     * can distinguish illustrative demo data from
     * stored company records.
     */
    mode: context.mode,

    /*
     * Explicit analytical boundary.
     */
    instructions: {
      role:
        "Analyze and explain supplied carbon data.",

      calculationAuthority:
        "The deterministic application calculation engine is the sole source of carbon calculation results.",

      allowed:
        [
          "Summarize supplied calculation records.",
          "Compare existing calculated records.",
          "Identify data gaps and inconsistencies.",
          "Explain patterns in the supplied data.",
          "Explain existing calculation results.",
          "Suggest areas for investigation or improvement.",
        ],

      prohibited:
        [
          "Do not invent emission factors.",
          "Do not invent source documents.",
          "Do not independently calculate replacement carbon values.",
          "Do not modify stored calculation results.",
          "Do not convert screening factors into verified factors.",
          "Do not claim a source or factor is independently verified unless the supplied data explicitly says so.",
          "Do not hide negative calculation results.",
        ],

      uncertaintyRule:
        "If required information is missing, state that it is missing rather than guessing.",
    },

    summary: {
      inputCount: inputs.length,

      calculatedCount:
        records.length,

      processedTonnes,

      co2eAvoidedTonnes,

      negativeCalculationCount:
        negativeRecords.length,

      polymerCount:
        Object.keys(polymerSummary).length,
    },

    polymerSummary,

    /*
     * Records are passed in full rather than silently
     * truncating them at 100.
     *
     * This is important because otherwise the AI could
     * answer a question about the dataset using only an
     * arbitrary subset.
     */
    calculations: records.map(
      (record) => ({
        ref: record.ref,
        date: record.date,
        materialId:
          record.materialId,
        polymer: record.polymer,
        grade: record.grade,
        quantityTonnes:
          record.quantityTonnes,
        co2eAvoidedTonnes:
          record.co2eAvoidedTonnes,
        operator: record.operator,
      })
    ),

    /*
     * Operational inputs are provided as context,
     * but they are not themselves treated as
     * calculated carbon results.
     */
    inputs: inputs.map((batch) => ({
      batchId: batch.batchId,
      date: batch.date,
      material: batch.material,
      grade: batch.grade,

      quantityKg:
        batch.quantityKg,

      recycledKg:
        batch.recycledKg,

      virginKg:
        batch.virginKg,

      electricityKwh:
        batch.electricityKwh,

      supplier:
        batch.supplier,

      origin:
        batch.origin,

      destination:
        batch.destination,

      transportDistanceKm:
        batch.transportDistanceKm,

      transportMode:
        batch.transportMode,
    })),
  };
}