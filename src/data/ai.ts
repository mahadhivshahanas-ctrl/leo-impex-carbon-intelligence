import type { CalcRecord } from './records';
import type { InputBatch } from './storage';

export interface AIInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  detail: string;
}

function quantityInconsistent(batch: InputBatch): boolean {
  return Math.abs(
    batch.recycledKg + batch.virginKg - batch.quantityKg
  ) > 0.001;
}

function missingTransport(batch: InputBatch): boolean {
  return (
    !batch.transportDistanceKm ||
    batch.transportDistanceKm <= 0 ||
    !batch.transportMode ||
    !batch.origin ||
    !batch.destination
  );
}

function missingEnergy(batch: InputBatch): boolean {
  return !Number.isFinite(batch.electricityKwh) || batch.electricityKwh <= 0;
}

export function buildAIInsights(
  records: CalcRecord[],
  inputs: InputBatch[]
): AIInsight[] {
  const insights: AIInsight[] = [];

  if (!records.length && !inputs.length) {
    return [
      {
        type: 'info',
        title: 'Waiting for operational data',
        detail:
          'Add a batch manually or upload an Excel file. Carbon analysis will use stored data after calculation.',
      },
    ];
  }

  // -----------------------------
  // DATA QUALITY
  // -----------------------------

  const invalid = inputs.filter(quantityInconsistent);

  if (invalid.length) {
    insights.push({
      type: 'warning',
      title: `${invalid.length} batch${
        invalid.length > 1 ? 'es' : ''
      } need quantity correction`,
      detail: `${invalid
        .slice(0, 3)
        .map((b) => b.batchId)
        .join(', ')} have recycled + virgin quantity different from total quantity.`,
    });
  }

  // -----------------------------
  // OPTIONAL OPERATIONAL DATA
  // -----------------------------

  const incompleteTransport = inputs.filter(missingTransport);

  if (incompleteTransport.length) {
    insights.push({
      type: 'info',
      title: 'Optional transport data is incomplete',
      detail: `${incompleteTransport.length} stored batch${
        incompleteTransport.length > 1 ? 'es' : ''
      } are missing route, distance, or transport mode. This limits optional transport-emissions assessment but does not invalidate the primary material CO₂e calculation.`,
    });
  }

  const missingEnergyRows = inputs.filter(missingEnergy);

  if (missingEnergyRows.length) {
    insights.push({
      type: 'info',
      title: 'Optional processing-energy data is incomplete',
      detail: `${missingEnergyRows.length} stored batch${
        missingEnergyRows.length > 1 ? 'es' : ''
      } have no positive electricity value. Add kWh where available if process-energy accounting is required.`,
    });
  }

  // -----------------------------
  // CALCULATION REVIEW
  // -----------------------------

  const negativeRecords = records.filter(
    (r) => r.co2eAvoidedTonnes < 0
  );

  if (negativeRecords.length) {
    insights.push({
      type: 'warning',
      title: `${negativeRecords.length} calculation${
        negativeRecords.length > 1 ? 's' : ''
      } require review`,
      detail:
        'One or more stored calculation results are negative. The result has been preserved rather than hidden; review the material factors, pathway assumptions, quantity, and source status before using it for reporting.',
    });
  }

  // -----------------------------
  // POSITIVE CALCULATION INSIGHTS
  // -----------------------------

  const positiveRecords = records.filter(
    (r) => r.co2eAvoidedTonnes > 0
  );

  if (positiveRecords.length) {
    const totalPositive = positiveRecords.reduce(
      (sum, r) => sum + r.co2eAvoidedTonnes,
      0
    );

    const top = [...positiveRecords].sort(
      (a, b) => b.co2eAvoidedTonnes - a.co2eAvoidedTonnes
    )[0];

    if (top) {
      const share =
        totalPositive > 0
          ? (top.co2eAvoidedTonnes / totalPositive) * 100
          : 0;

      insights.push({
        type: 'success',
        title: `Largest positive calculated saving: ${top.ref}`,
        detail: `${top.co2eAvoidedTonnes.toFixed(
          3
        )} tCO₂e avoided from ${top.quantityTonnes.toFixed(
          3
        )} t of ${top.polymer} ${top.grade}. It represents ${share.toFixed(
          1
        )}% of the positive calculated savings currently stored.`,
      });
    }

    const byPolymer = new Map<string, number>();

    positiveRecords.forEach((record) => {
      byPolymer.set(
        record.polymer,
        (byPolymer.get(record.polymer) || 0) +
          record.co2eAvoidedTonnes
      );
    });

    const hotspot = [...byPolymer.entries()].sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (hotspot) {
      insights.push({
        type: 'info',
        title: `Positive savings concentration: ${hotspot[0]}`,
        detail: `${hotspot[1].toFixed(
          3
        )} tCO₂e of positive calculated avoided emissions are associated with ${hotspot[0]}. Review its stored volumes and factor provenance when prioritizing further analysis.`,
      });
    }
  }

  // -----------------------------
  // FALLBACK
  // -----------------------------

  if (!insights.length) {
    insights.push({
      type: 'info',
      title: 'No obvious issues detected',
      detail:
        'No quantity inconsistencies, negative calculation results, or currently detected operational-data gaps were found in the checks performed on the stored dataset.',
    });
  }

  return insights.slice(0, 5);
}

export function answerCarbonQuestion(
  question: string,
  records: CalcRecord[],
  inputs: InputBatch[]
): string {
  const q = question.toLowerCase();

  const total = records.reduce(
    (sum, record) => sum + record.co2eAvoidedTonnes,
    0
  );

  const mass = records.reduce(
    (sum, record) => sum + record.quantityTonnes,
    0
  );

  const positiveRecords = records.filter(
    (record) => record.co2eAvoidedTonnes > 0
  );

  const negativeRecords = records.filter(
    (record) => record.co2eAvoidedTonnes < 0
  );

  // -----------------------------
  // NO CALCULATIONS
  // -----------------------------

  if (!records.length) {
    if (inputs.length) {
      return `There are ${inputs.length} stored input batch(es), but no calculated records yet. Run the deterministic calculation from the Calculator page before asking for calculated carbon results.`;
    }

    return 'There are no stored input batches or calculated records yet. Add operational data first, then run the calculation from the Calculator page.';
  }

  // -----------------------------
  // TOTAL / SAVINGS
  // -----------------------------

  if (
    q.includes('total') ||
    q.includes('saving') ||
    q.includes('co2') ||
    q.includes('emission')
  ) {
    return `The stored calculations contain ${records.length} record(s), ${mass.toFixed(
      3
    )} tonnes processed, and ${total.toFixed(
      3
    )} tCO₂e avoided according to the deterministic calculation results. ${
      negativeRecords.length
        ? `${negativeRecords.length} record(s) have negative results and require data/factor review.`
        : ''
    }`;
  }

  // -----------------------------
  // LARGEST / MATERIAL
  // -----------------------------

  if (
    q.includes('material') ||
    q.includes('polymer') ||
    q.includes('highest') ||
    q.includes('largest') ||
    q.includes('batch')
  ) {
    if (!positiveRecords.length) {
      return 'There are no positive calculated savings in the stored records. Negative results should be reviewed rather than treated as positive savings.';
    }

    const top = [...positiveRecords].sort(
      (a, b) => b.co2eAvoidedTonnes - a.co2eAvoidedTonnes
    )[0];

    return `The largest positive calculated saving is ${top.ref}: ${top.co2eAvoidedTonnes.toFixed(
      3
    )} tCO₂e from ${top.polymer} ${top.grade}.`;
  }

  // -----------------------------
  // DATA QUALITY
  // -----------------------------

  if (
    q.includes('missing') ||
    q.includes('data') ||
    q.includes('quality') ||
    q.includes('inconsistent')
  ) {
    const inconsistent = inputs.filter(quantityInconsistent);
    const transportIncomplete = inputs.filter(missingTransport);
    const energyMissing = inputs.filter(missingEnergy);

    const parts: string[] = [];

    if (inconsistent.length) {
      parts.push(
        `${inconsistent.length} batch(es) have recycled + virgin quantity different from total quantity`
      );
    }

    if (transportIncomplete.length) {
      parts.push(
        `${transportIncomplete.length} batch(es) have incomplete optional transport data`
      );
    }

    if (energyMissing.length) {
      parts.push(
        `${energyMissing.length} batch(es) have no positive electricity value`
      );
    }

    if (negativeRecords.length) {
      parts.push(
        `${negativeRecords.length} calculated record(s) have negative CO₂e avoided results and require review`
      );
    }

    if (!parts.length) {
      return 'The currently implemented checks did not identify an obvious data-quality issue in the stored dataset.';
    }

    return `Current data checks found: ${parts.join('; ')}.`;
  }

  // -----------------------------
  // NEGATIVE RESULTS
  // -----------------------------

  if (
    q.includes('negative') ||
    q.includes('review') ||
    q.includes('problem')
  ) {
    if (!negativeRecords.length) {
      return 'No negative calculated CO₂e avoided results are currently stored.';
    }

    return `${negativeRecords.length} calculated record(s) have negative CO₂e avoided results. These should be reviewed against the selected material factors, pathway assumptions, quantities, and factor provenance before reporting.`;
  }

  return 'I can summarize stored calculation results, identify the largest positive calculated saving, describe material-level patterns, and flag quantity or operational-data issues. Carbon numbers come from the deterministic calculator, not from this local analyst.';
}