import type { SheetKey } from "./config";

export type CellValue = string | number | null;

export interface ColumnarTable {
  sheetName: string;
  rowCount: number;
  columns: Record<string, CellValue[]>;
}

export type Tables = Record<SheetKey, ColumnarTable>;

export type AnswerCounts = Record<string, number>;

export interface SheetSummary {
  sheetName: string;
  rows: number;
  families: number;
  ucs?: number;
}

export interface ReadSummary {
  gerais: SheetSummary;
  atividades: SheetSummary;
  membros: SheetSummary;
  referenceDate: string;
  adults: number;
  pesca: ActivitySummary;
  aquicultura: ActivitySummary;
  resumo: { indicator: string; value: number }[];
}

export interface Crosstab {
  answers: string[];
  rows: { label: string; counts: number[]; total: number }[];
}

export interface ActivitySummary {
  families: number;
  people: number;
  rgp: AnswerCounts;
  caf: AnswerCounts;
  rgpBySex: Crosstab;
  cafBySex: Crosstab;
}

export interface StageMetric {
  stage: string;
  ms: number;
  heapMb?: number;
}

export type WorkerMessage =
  | { type: "progress"; text: string; step: number; total: number }
  | { type: "done"; summary: ReadSummary; metrics: StageMetric[] }
  | { type: "error"; message: string };
