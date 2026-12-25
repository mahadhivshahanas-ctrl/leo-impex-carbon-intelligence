// src/data/materials.ts

export type FactorStatus =
  | "source-based"
  | "derived"
  | "screening"
  | "missing";

export type FactorConfidence = "High" | "Medium" | "Low";

export type FactorType = "virgin" | "recycled";

export interface Source {
  id: string;
  name: string;
  shortName: string;
  publisher: string;
  publicationYear: number;
  version?: string;
  url: string;

  /**
   * General description of the source methodology.
   * This does NOT mean every factor in the database uses this methodology.
   */
  methodology: string;

  geography: string;
  systemBoundary: string;

  /**
   * Date when the source metadata/factor registry was reviewed.
   * This is intentionally NOT called "verified".
   */
  lastReviewed?: string;

  notes?: string;
}

export interface CarbonFactor {
  materialId: string;
  factorType: FactorType;

  /**
   * kgCO2e per kg of material.
   */
  value: number;

  unit: "kgCO2e/kg";

  sourceId: string;

  geography: string;
  year: number;

  methodology: string;
  systemBoundary: string;

  status: FactorStatus;
  confidence: FactorConfidence;

  /**
   * Optional explanation for derived factors.
   */
  derivation?: string;

  /**
   * Important limitations or applicability notes.
   */
  notes?: string;

  /**
   * Optional exact dataset/document reference.
   * Leave undefined until the exact source record is confirmed.
   */
  sourceDocumentRef?: string;

  /**
   * Optional system model where applicable.
   * Example: ecoinvent cut-off / APOS / consequential.
   */
  systemModel?: string;

  /**
   * Optional GWP method.
   */
  gwpMethod?: string;
}

export interface Material {
  id: string;
  polymer: string;
  grade: string;

  filler?: string;
  fillerPercentage?: number;

  description: string;
  applications: string[];

  isActive: boolean;
}

/**
 * ---------------------------------------------------------------------------
 * SOURCES
 * ---------------------------------------------------------------------------
 *
 * Important:
 * These are source/provenance records.
 * Listing a source does NOT mean every numerical factor below has been
 * independently verified against the original dataset.
 */

export const SOURCES: Source[] = [
  {
    id: "SRC001",
    name: "PlasticsEurope Eco-profile and Environmental Product Declaration Datasets",
    shortName: "PlasticsEurope Eco-profiles",
    publisher: "PlasticsEurope",
    publicationYear: 2022,
    version: "2022 Edition",
    url: "https://plasticseurope.org/sustainability/circularity/eco-profiles/",
    methodology:
      "Industry LCA / Eco-profile datasets; methodology and system boundary are dataset-specific.",
    geography: "Europe",
    systemBoundary: "Dataset-specific; commonly cradle-to-gate",
    lastReviewed: "2024-01",
    notes:
      "Source registry reference. Exact numerical factors must be checked against the applicable original dataset before production reporting.",
  },

  {
    id: "SRC002",
    name: "ecoinvent Database",
    shortName: "ecoinvent",
    publisher: "ecoinvent Association",
    publicationYear: 2023,
    version: "3.9.1",
    url: "https://ecoinvent.org/the-ecoinvent-database/",
    methodology:
      "ecoinvent LCA database; methodology depends on the selected dataset and system model.",
    geography: "Dataset-specific",
    systemBoundary: "Dataset-specific",
    lastReviewed: "2024-06",
    notes:
      "Do not assume one allocation or system model for all ecoinvent datasets. The exact dataset and system model must be recorded for each factor.",
  },

  {
    id: "SRC003",
    name: "Comparison of Environmental Impact of Virgin and Recycled Polymers",
    shortName: "WRAP Polymer Comparison",
    publisher: "WRAP",
    publicationYear: 2022,
    version: "Updated 2022",
    url: "https://wrap.org.uk/resources",
    methodology:
      "Comparative LCA of virgin and recycled polymers; methodology and allocation are source-specific.",
    geography: "UK / Europe",
    systemBoundary: "Source-specific",
    lastReviewed: "2023-11",
    notes:
      "Used as a provenance reference. Exact numerical applicability must be checked against the original study.",
  },

  {
    id: "SRC004",
    name: "Environmental Footprint / ILCD Method Reference",
    shortName: "EC JRC EF",
    publisher: "European Commission Joint Research Centre",
    publicationYear: 2023,
    version: "EF 3.1",
    url: "https://eplca.jrc.ec.europa.eu/EnvironmentalFootprint.html",
    methodology:
      "Environmental Footprint methodology reference; used for methodological context rather than as a direct factor source here.",
    geography: "European Union",
    systemBoundary: "Method-specific",
    lastReviewed: "2024-03",
    notes:
      "Method reference only. It should not be interpreted as the direct numerical source for every factor in this library.",
  },

  {
    id: "SRC005",
    name: "GaBi Database – Engineering Polymers",
    shortName: "Sphera GaBi",
    publisher: "Sphera",
    publicationYear: 2023,
    version: "2023",
    url: "https://sphera.com/product-sustainability-gabi-data-search/",
    methodology:
      "LCA database; dataset methodology and system boundary are dataset-specific.",
    geography: "Dataset-specific",
    systemBoundary: "Dataset-specific",
    lastReviewed: "2024-03",
    notes:
      "Reference source only. Current factor values are not automatically treated as directly sourced from this database.",
  },
];

/**
 * ---------------------------------------------------------------------------
 * MATERIALS
 * ---------------------------------------------------------------------------
 */

export const MATERIALS: Material[] = [
  // PP
  {
    id: "PP-PURE",
    polymer: "PP",
    grade: "Pure",
    description: "Polypropylene without declared reinforcement",
    applications: ["Automotive", "Packaging", "Industrial components"],
    isActive: true,
  },

  {
    id: "PP-GF10",
    polymer: "PP",
    grade: "GF10",
    filler: "Glass Fibre",
    fillerPercentage: 10,
    description: "Polypropylene reinforced with 10% glass fibre",
    applications: ["Automotive", "Structural components"],
    isActive: true,
  },

  {
    id: "PP-GF20",
    polymer: "PP",
    grade: "GF20",
    filler: "Glass Fibre",
    fillerPercentage: 20,
    description: "Polypropylene reinforced with 20% glass fibre",
    applications: ["Automotive", "Structural components"],
    isActive: true,
  },

  {
    id: "PP-GF30",
    polymer: "PP",
    grade: "GF30",
    filler: "Glass Fibre",
    fillerPercentage: 30,
    description: "Polypropylene reinforced with 30% glass fibre",
    applications: ["Automotive", "Structural components"],
    isActive: true,
  },

  {
    id: "PP-GF40",
    polymer: "PP",
    grade: "GF40",
    filler: "Glass Fibre",
    fillerPercentage: 40,
    description: "Polypropylene reinforced with 40% glass fibre",
    applications: ["Automotive", "Structural components"],
    isActive: true,
  },

  {
    id: "PP-TD20",
    polymer: "PP",
    grade: "TD20",
    filler: "Talc",
    fillerPercentage: 20,
    description: "Polypropylene reinforced with 20% talc",
    applications: ["Automotive", "Interior components"],
    isActive: true,
  },

  // PA6
  {
    id: "PA6-PURE",
    polymer: "PA6",
    grade: "Pure",
    description: "Unfilled polyamide 6",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  {
    id: "PA6-GF15",
    polymer: "PA6",
    grade: "GF15",
    filler: "Glass Fibre",
    fillerPercentage: 15,
    description: "Polyamide 6 reinforced with 15% glass fibre",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  {
    id: "PA6-GF30",
    polymer: "PA6",
    grade: "GF30",
    filler: "Glass Fibre",
    fillerPercentage: 30,
    description: "Polyamide 6 reinforced with 30% glass fibre",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  // PA66
  {
    id: "PA66-PURE",
    polymer: "PA66",
    grade: "Pure",
    description: "Unfilled polyamide 66",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  {
    id: "PA66-GF15",
    polymer: "PA66",
    grade: "GF15",
    filler: "Glass Fibre",
    fillerPercentage: 15,
    description: "Polyamide 66 reinforced with 15% glass fibre",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  {
    id: "PA66-GF30",
    polymer: "PA66",
    grade: "GF30",
    filler: "Glass Fibre",
    fillerPercentage: 30,
    description: "Polyamide 66 reinforced with 30% glass fibre",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  // ABS
  {
    id: "ABS-PURE",
    polymer: "ABS",
    grade: "Pure",
    description: "Unfilled acrylonitrile butadiene styrene",
    applications: ["Automotive", "Interior components", "Electrical housings"],
    isActive: true,
  },

  {
    id: "ABS-PC30",
    polymer: "ABS-PC",
    grade: "PC30",
    filler: "Polycarbonate",
    fillerPercentage: 30,
    description: "ABS blended with 30% polycarbonate",
    applications: ["Automotive", "Interior components"],
    isActive: true,
  },

  {
    id: "ABS-PC50",
    polymer: "ABS-PC",
    grade: "PC50",
    filler: "Polycarbonate",
    fillerPercentage: 50,
    description: "ABS blended with 50% polycarbonate",
    applications: ["Automotive", "Engineering components"],
    isActive: true,
  },

  // Other polymers
  {
    id: "HDPE-PURE",
    polymer: "HDPE",
    grade: "Pure",
    description: "High-density polyethylene",
    applications: ["Automotive", "Industrial components", "Packaging"],
    isActive: true,
  },

  {
    id: "LDPE-PURE",
    polymer: "LDPE",
    grade: "Pure",
    description: "Low-density polyethylene",
    applications: ["Packaging", "Industrial applications"],
    isActive: true,
  },

  {
    id: "PET-PURE",
    polymer: "PET",
    grade: "Pure",
    description: "Polyethylene terephthalate",
    applications: ["Packaging", "Industrial applications"],
    isActive: true,
  },

  {
    id: "PC-PURE",
    polymer: "PC",
    grade: "Pure",
    description: "Polycarbonate",
    applications: ["Automotive", "Engineering components", "Electrical"],
    isActive: true,
  },
];

/**
 * ---------------------------------------------------------------------------
 * CARBON FACTORS
 * ---------------------------------------------------------------------------
 *
 * Units:
 *   kgCO2e / kg material
 *
 * Important:
 * These values are retained from the current prototype factor library.
 * Their presence here does NOT mean every numerical value has been
 * independently verified against the original source dataset.
 */

export const CARBON_FACTORS: CarbonFactor[] = [
  // -------------------------------------------------------------------------
  // PP
  // -------------------------------------------------------------------------

  {
    materialId: "PP-PURE",
    factorType: "virgin",
    value: 1.85,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "High",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked before production reporting.",
  },

  {
    materialId: "PP-PURE",
    factorType: "recycled",
    value: 0.55,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Comparative LCA of recycled polymer",
    systemBoundary: "Source-specific",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype recycled PP factor. Exact recycling process, allocation and source value should be checked before production reporting.",
  },

  {
    materialId: "PP-GF10",
    factorType: "virgin",
    value: 1.75,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate using PP and glass-fibre factors.",
    notes:
      "Derived estimate. Constituent factors must have independently traceable source records before production reporting.",
  },

  {
    materialId: "PP-GF10",
    factorType: "recycled",
    value: 0.62,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PP",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate. Exact recycled GF-PP pathway should be sourced separately.",
  },

  {
    materialId: "PP-GF20",
    factorType: "virgin",
    value: 1.65,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate using PP and glass-fibre factors.",
    notes:
      "Derived estimate. Constituent factors must have independently traceable source records before production reporting.",
  },

  {
    materialId: "PP-GF20",
    factorType: "recycled",
    value: 0.68,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PP",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate. Exact recycled GF-PP pathway should be sourced separately.",
  },

  {
    materialId: "PP-GF30",
    factorType: "virgin",
    value: 1.55,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate using PP and glass-fibre factors.",
    notes:
      "Derived estimate. Constituent factors must have independently traceable source records before production reporting.",
  },

  {
    materialId: "PP-GF30",
    factorType: "recycled",
    value: 0.72,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PP",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate. Exact recycled GF-PP pathway should be sourced separately.",
  },

  {
    materialId: "PP-GF40",
    factorType: "virgin",
    value: 1.45,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate using PP and glass-fibre factors.",
    notes:
      "Derived estimate. Constituent factors must have independently traceable source records before production reporting.",
  },

  {
    materialId: "PP-GF40",
    factorType: "recycled",
    value: 0.75,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PP",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate. Exact recycled GF-PP pathway should be sourced separately.",
  },

  {
    materialId: "PP-TD20",
    factorType: "virgin",
    value: 1.57,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate using PP and talc factors.",
    notes:
      "Derived estimate. The underlying talc factor must have a traceable source record before production reporting.",
  },

  {
    materialId: "PP-TD20",
    factorType: "recycled",
    value: 0.65,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled talc-filled PP",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate. Exact recycled TD-PP pathway should be sourced separately.",
  },

  // -------------------------------------------------------------------------
  // PA6
  // -------------------------------------------------------------------------

  {
    materialId: "PA6-PURE",
    factorType: "virgin",
    value: 7.25,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "PA6-PURE",
    factorType: "recycled",
    value: 1.85,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled PA6",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening recycled PA6 factor. Exact recycling pathway and allocation should be confirmed.",
  },

  {
    materialId: "PA6-GF15",
    factorType: "virgin",
    value: 6.33,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA / engineering polymer estimate",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Exact GF15 dataset applicability should be confirmed before production reporting.",
  },

  {
    materialId: "PA6-GF15",
    factorType: "recycled",
    value: 1.92,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PA6",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  {
    materialId: "PA6-GF30",
    factorType: "virgin",
    value: 5.23,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA / engineering polymer estimate",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Exact GF30 dataset applicability should be confirmed before production reporting.",
  },

  {
    materialId: "PA6-GF30",
    factorType: "recycled",
    value: 2.05,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PA6",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  // -------------------------------------------------------------------------
  // PA66
  // -------------------------------------------------------------------------

  {
    materialId: "PA66-PURE",
    factorType: "virgin",
    value: 9.46,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "PA66-PURE",
    factorType: "recycled",
    value: 2.20,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled PA66",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening recycled PA66 factor.",
  },

  {
    materialId: "PA66-GF15",
    factorType: "virgin",
    value: 8.17,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA / engineering polymer estimate",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Exact GF15 dataset applicability should be confirmed.",
  },

  {
    materialId: "PA66-GF15",
    factorType: "recycled",
    value: 2.30,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PA66",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  {
    materialId: "PA66-GF30",
    factorType: "virgin",
    value: 6.72,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA / engineering polymer estimate",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Exact GF30 dataset applicability should be confirmed.",
  },

  {
    materialId: "PA66-GF30",
    factorType: "recycled",
    value: 2.45,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled reinforced PA66",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  // -------------------------------------------------------------------------
  // ABS
  // -------------------------------------------------------------------------

  {
    materialId: "ABS-PURE",
    factorType: "virgin",
    value: 3.45,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "ABS-PURE",
    factorType: "recycled",
    value: 1.05,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled ABS",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening recycled ABS factor.",
  },

  {
    materialId: "ABS-PC30",
    factorType: "virgin",
    value: 4.39,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate for ABS and polycarbonate.",
    notes:
      "Derived estimate. Constituent factors must be traceable before production reporting.",
  },

  {
    materialId: "ABS-PC30",
    factorType: "recycled",
    value: 1.38,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled ABS-PC",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  {
    materialId: "ABS-PC50",
    factorType: "virgin",
    value: 5.02,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Derived constituent estimate",
    systemBoundary: "Cradle-to-gate",
    status: "derived",
    confidence: "Medium",
    derivation:
      "Approximate constituent-weighted estimate for ABS and polycarbonate.",
    notes:
      "Derived estimate. Constituent factors must be traceable before production reporting.",
  },

  {
    materialId: "ABS-PC50",
    factorType: "recycled",
    value: 1.55,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled ABS-PC",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening estimate.",
  },

  // -------------------------------------------------------------------------
  // HDPE
  // -------------------------------------------------------------------------

  {
    materialId: "HDPE-PURE",
    factorType: "virgin",
    value: 1.78,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "High",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "HDPE-PURE",
    factorType: "recycled",
    value: 0.42,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Comparative LCA of recycled polymer",
    systemBoundary: "Source-specific",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype recycled HDPE factor. Exact recycling pathway should be confirmed.",
  },

  // -------------------------------------------------------------------------
  // LDPE
  // -------------------------------------------------------------------------

  {
    materialId: "LDPE-PURE",
    factorType: "virgin",
    value: 1.97,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "LDPE-PURE",
    factorType: "recycled",
    value: 0.58,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled LDPE",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening recycled LDPE factor.",
  },

  // -------------------------------------------------------------------------
  // PET
  // -------------------------------------------------------------------------

  {
    materialId: "PET-PURE",
    factorType: "virgin",
    value: 2.73,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "PET-PURE",
    factorType: "recycled",
    value: 0.84,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled PET",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Medium",
    notes:
      "Screening recycled PET factor. Exact recycling pathway should be confirmed.",
  },

  // -------------------------------------------------------------------------
  // PC
  // -------------------------------------------------------------------------

  {
    materialId: "PC-PURE",
    factorType: "virgin",
    value: 6.58,
    unit: "kgCO2e/kg",
    sourceId: "SRC001",
    geography: "Europe",
    year: 2022,
    methodology: "Cradle-to-gate LCA",
    systemBoundary: "Cradle-to-gate",
    status: "source-based",
    confidence: "Medium",
    notes:
      "Prototype factor represented as source-based. Exact source dataset and numerical value should be checked.",
  },

  {
    materialId: "PC-PURE",
    factorType: "recycled",
    value: 1.80,
    unit: "kgCO2e/kg",
    sourceId: "SRC003",
    geography: "UK / Europe",
    year: 2022,
    methodology: "Screening estimate for recycled polycarbonate",
    systemBoundary: "Source-specific",
    status: "screening",
    confidence: "Low",
    notes:
      "Screening recycled PC factor.",
  },
];

/**
 * ---------------------------------------------------------------------------
 * LOOKUP HELPERS
 * ---------------------------------------------------------------------------
 */

export function getMaterial(materialId: string): Material | undefined {
  return MATERIALS.find((material) => material.id === materialId);
}

export function getFactors(materialId: string) {
  return CARBON_FACTORS.filter(
    (factor) => factor.materialId === materialId,
  );
}

export function getFactor(
  materialId: string,
  factorType: FactorType,
): CarbonFactor | undefined {
  return CARBON_FACTORS.find(
    (factor) =>
      factor.materialId === materialId &&
      factor.factorType === factorType,
  );
}

export function getSource(sourceId: string): Source | undefined {
  return SOURCES.find((source) => source.id === sourceId);
}

export function getMaterialsByPolymer(polymer: string): Material[] {
  return MATERIALS.filter(
    (material) =>
      material.polymer.toLowerCase() === polymer.toLowerCase() &&
      material.isActive,
  );
}

export function getUniquePolymers(): string[] {
  return Array.from(
    new Set(
      MATERIALS.filter((material) => material.isActive).map(
        (material) => material.polymer,
      ),
    ),
  );
}

/**
 * ---------------------------------------------------------------------------
 * PROVENANCE HELPERS
 * ---------------------------------------------------------------------------
 */

export function getFactorStatusLabel(status: FactorStatus): string {
  switch (status) {
    case "source-based":
      return "Source-based";

    case "derived":
      return "Derived";

    case "screening":
      return "Screening";

    case "missing":
      return "Missing";

    default:
      return "Unknown";
  }
}

export function getFactorStatusDescription(
  status: FactorStatus,
): string {
  switch (status) {
    case "source-based":
      return "Represented as a directly sourced factor in the current prototype registry.";

    case "derived":
      return "Calculated from constituent factors or another documented derivation.";

    case "screening":
      return "Suitable for preliminary analysis; exact source applicability still requires review.";

    case "missing":
      return "No defensible factor is currently available.";

    default:
      return "Factor provenance is not defined.";
  }
}

export function getFactorStatusCounts() {
  return CARBON_FACTORS.reduce(
    (counts, factor) => {
      counts[factor.status] += 1;
      return counts;
    },
    {
      "source-based": 0,
      derived: 0,
      screening: 0,
      missing: 0,
    } as Record<FactorStatus, number>,
  );
}

export function getMaterialProvenance(materialId: string) {
  const factors = getFactors(materialId);

  return factors.map((factor) => ({
    factorType: factor.factorType,
    status: factor.status,
    confidence: factor.confidence,
    source: getSource(factor.sourceId),
    factor,
  }));
}

/**
 * ---------------------------------------------------------------------------
 * RESULT TYPES
 * ---------------------------------------------------------------------------
 */

export interface CarbonCalculationResult {
  material: Material;

  quantityTonnes: number;
  quantityKg: number;

  virginFactor: number;
  recycledFactor: number;

  baselineKgCO2e: number;
  recyclingKgCO2e: number;
  co2eAvoidedKg: number;
  co2eAvoidedTonnes: number;

  savingsPct: number;

  virginFactorMeta: CarbonFactor;
  recycledFactorMeta: CarbonFactor;

  virginSource?: Source;
  recycledSource?: Source;

  factorStatus: {
    virgin: FactorStatus;
    recycled: FactorStatus;
  };

  overallStatus: FactorStatus;

  /**
   * True when one or both factors are derived/screening.
   */
  requiresReview: boolean;

  reviewFlags: string[];
}

/**
 * Determine the overall provenance status.
 *
 * Priority:
 * missing > screening > derived > source-based
 */
function getOverallStatus(
  virginStatus: FactorStatus,
  recycledStatus: FactorStatus,
): FactorStatus {
  const priority: Record<FactorStatus, number> = {
    "source-based": 1,
    derived: 2,
    screening: 3,
    missing: 4,
  };

  return priority[virginStatus] >= priority[recycledStatus]
    ? virginStatus
    : recycledStatus;
}

/**
 * ---------------------------------------------------------------------------
 * DETERMINISTIC CARBON CALCULATION
 * ---------------------------------------------------------------------------
 *
 * Primary model:
 *
 * Virgin baseline emissions
 *        -
 * Reprocessed/recycled pathway emissions
 *        =
 * Material CO2e avoided
 *
 * Formula:
 *
 *   avoided = (virgin factor - recycled factor) × quantity
 *
 * Factors are kgCO2e/kg.
 *
 * Quantity input is tonnes and is converted to kg.
 *
 * IMPORTANT:
 * Electricity and transportation are intentionally NOT subtracted here.
 * They are additional operational layers handled elsewhere in the app.
 */

export function calculate(
  materialId: string,
  quantityTonnes: number,
): CarbonCalculationResult | null {
  const material = getMaterial(materialId);

  if (!material) {
    return null;
  }

  if (!material.isActive) {
    return null;
  }

  if (
    typeof quantityTonnes !== "number" ||
    !Number.isFinite(quantityTonnes) ||
    quantityTonnes <= 0
  ) {
    return null;
  }

  const virgin = getFactor(materialId, "virgin");
  const recycled = getFactor(materialId, "recycled");

  if (!virgin || !recycled) {
    return null;
  }

  /**
   * Missing factors must not silently produce a carbon result.
   */
  if (
    virgin.status === "missing" ||
    recycled.status === "missing"
  ) {
    return null;
  }

  if (
    !Number.isFinite(virgin.value) ||
    !Number.isFinite(recycled.value)
  ) {
    return null;
  }

  const quantityKg = quantityTonnes * 1000;

  /**
   * Virgin baseline.
   */
  const baselineKgCO2e = virgin.value * quantityKg;

  /**
   * Recycled/reprocessed pathway.
   */
  const recyclingKgCO2e = recycled.value * quantityKg;

  /**
   * Do NOT use Math.abs().
   *
   * A negative result can indicate:
   * - unsuitable factors
   * - incompatible system boundaries
   * - bad source selection
   * - data-entry issues
   * - an inappropriate comparison
   */
  const co2eAvoidedKg =
    baselineKgCO2e - recyclingKgCO2e;

  const co2eAvoidedTonnes =
    co2eAvoidedKg / 1000;

  const savingsPct =
    baselineKgCO2e !== 0
      ? (co2eAvoidedKg / baselineKgCO2e) * 100
      : 0;

  const overallStatus = getOverallStatus(
    virgin.status,
    recycled.status,
  );

  const reviewFlags: string[] = [];

  if (virgin.status === "derived") {
    reviewFlags.push(
      "Virgin factor is derived and should be reviewed before production reporting.",
    );
  }

  if (recycled.status === "derived") {
    reviewFlags.push(
      "Reprocessed factor is derived and should be reviewed before production reporting.",
    );
  }

  if (virgin.status === "screening") {
    reviewFlags.push(
      "Virgin factor is a screening estimate.",
    );
  }

  if (recycled.status === "screening") {
    reviewFlags.push(
      "Reprocessed factor is a screening estimate.",
    );
  }

  if (co2eAvoidedKg < 0) {
    reviewFlags.push(
      "Calculated avoided emissions are negative; review factor applicability, boundaries and source data.",
    );
  }

  const requiresReview =
    overallStatus !== "source-based" ||
    co2eAvoidedKg < 0;

  return {
    material,

    quantityTonnes,
    quantityKg,

    virginFactor: virgin.value,
    recycledFactor: recycled.value,

    baselineKgCO2e,
    recyclingKgCO2e,

    co2eAvoidedKg,
    co2eAvoidedTonnes,

    savingsPct,

    virginFactorMeta: virgin,
    recycledFactorMeta: recycled,

    virginSource: getSource(virgin.sourceId),
    recycledSource: getSource(recycled.sourceId),

    factorStatus: {
      virgin: virgin.status,
      recycled: recycled.status,
    },

    overallStatus,

    requiresReview,

    reviewFlags,
  };
}

/**
 * ---------------------------------------------------------------------------
 * BLENDED MATERIAL CALCULATION
 * ---------------------------------------------------------------------------
 *
 * Used for operational batches where a quantity contains both recycled
 * and virgin material.
 *
 * Formula:
 *
 * All-virgin baseline
 * -
 * actual mixed pathway
 * =
 * avoided emissions
 *
 * actual mixed pathway =
 * recycled kg × recycled factor
 * +
 * virgin kg × virgin factor
 */

export interface BlendedCalculationInput {
  materialId: string;

  totalQuantityKg: number;

  recycledKg: number;

  virginKg: number;
}

export interface BlendedCarbonCalculationResult
  extends Omit<
    CarbonCalculationResult,
    "quantityTonnes" | "quantityKg"
  > {
  totalQuantityKg: number;
  totalQuantityTonnes: number;

  recycledKg: number;
  virginKg: number;

  recycledSharePct: number;
  virginSharePct: number;

  actualPathwayKgCO2e: number;
}

export function calculateBlended(
  input: BlendedCalculationInput,
): BlendedCarbonCalculationResult | null {
  const {
    materialId,
    totalQuantityKg,
    recycledKg,
    virginKg,
  } = input;

  const material = getMaterial(materialId);

  if (!material || !material.isActive) {
    return null;
  }

  if (
    !Number.isFinite(totalQuantityKg) ||
    totalQuantityKg <= 0
  ) {
    return null;
  }

  if (
    !Number.isFinite(recycledKg) ||
    recycledKg < 0
  ) {
    return null;
  }

  if (
    !Number.isFinite(virginKg) ||
    virginKg < 0
  ) {
    return null;
  }

  /**
   * Allow a tiny floating-point tolerance.
   */
  const tolerance = 0.000001;

  if (
    Math.abs(
      recycledKg + virginKg - totalQuantityKg,
    ) > tolerance
  ) {
    return null;
  }

  const virgin = getFactor(materialId, "virgin");
  const recycled = getFactor(materialId, "recycled");

  if (!virgin || !recycled) {
    return null;
  }

  if (
    virgin.status === "missing" ||
    recycled.status === "missing"
  ) {
    return null;
  }

  if (
    !Number.isFinite(virgin.value) ||
    !Number.isFinite(recycled.value)
  ) {
    return null;
  }

  /**
   * Baseline assumes the entire quantity was virgin.
   */
  const baselineKgCO2e =
    totalQuantityKg * virgin.value;

  /**
   * Actual operational material pathway.
   */
  const actualPathwayKgCO2e =
    recycledKg * recycled.value +
    virginKg * virgin.value;

  /**
   * Preserve negative results.
   */
  const co2eAvoidedKg =
    baselineKgCO2e -
    actualPathwayKgCO2e;

  const co2eAvoidedTonnes =
    co2eAvoidedKg / 1000;

  const savingsPct =
    baselineKgCO2e !== 0
      ? (co2eAvoidedKg / baselineKgCO2e) * 100
      : 0;

  const recycledSharePct =
    (recycledKg / totalQuantityKg) * 100;

  const virginSharePct =
    (virginKg / totalQuantityKg) * 100;

  const overallStatus = getOverallStatus(
    virgin.status,
    recycled.status,
  );

  const reviewFlags: string[] = [];

  if (virgin.status === "derived") {
    reviewFlags.push(
      "Virgin factor is derived and should be reviewed before production reporting.",
    );
  }

  if (recycled.status === "derived") {
    reviewFlags.push(
      "Reprocessed factor is derived and should be reviewed before production reporting.",
    );
  }

  if (virgin.status === "screening") {
    reviewFlags.push(
      "Virgin factor is a screening estimate.",
    );
  }

  if (recycled.status === "screening") {
    reviewFlags.push(
      "Reprocessed factor is a screening estimate.",
    );
  }

  if (co2eAvoidedKg < 0) {
    reviewFlags.push(
      "Calculated avoided emissions are negative; review factor applicability, boundaries and source data.",
    );
  }

  const requiresReview =
    overallStatus !== "source-based" ||
    co2eAvoidedKg < 0;

  return {
    material,

    totalQuantityKg,
    totalQuantityTonnes:
      totalQuantityKg / 1000,

    recycledKg,
    virginKg,

    recycledSharePct,
    virginSharePct,

    virginFactor: virgin.value,
    recycledFactor: recycled.value,

    baselineKgCO2e,
    actualPathwayKgCO2e,

    recyclingKgCO2e:
      actualPathwayKgCO2e,

    co2eAvoidedKg,
    co2eAvoidedTonnes,

    savingsPct,

    virginFactorMeta: virgin,
    recycledFactorMeta: recycled,

    virginSource: getSource(virgin.sourceId),
    recycledSource: getSource(recycled.sourceId),

    factorStatus: {
      virgin: virgin.status,
      recycled: recycled.status,
    },

    overallStatus,

    requiresReview,

    reviewFlags,
  };
}