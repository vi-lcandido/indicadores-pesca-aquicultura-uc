// Configuração da leitura: abas e colunas usadas. Altere aqui se a planilha mudar.

export const SHEET_NAMES = {
  gerais: "Dados Gerais",
  membros: "Membros Familiares",
  atividades: "Atividades Produtivas",
} as const;

export type SheetKey = keyof typeof SHEET_NAMES;

export const COLUMN = {
  UC: "Unidade Conservação",
  FAM: "Código Familiar",
  INTEG: "Código Integrante",
  SEXO: "Sexo",
  RGP: "RGP - Possui",
  CAF: "DAP/CAF - Possui",
  OCUP: "Principais Ocupações",
  NASC: "Data Nascimento",
  ATV: "Principais Atividades Produtivas",
  PROD: "Produto Atividade Matéria Prima",
  OUTRO: "Outro Produto",
} as const;

export const PRODUTOS_AQUICULTURA: readonly string[] = [
  "Peixes (piscicultura)", "Camarões (carcinicultura)", "Ostras (ostreicultura)",
];
export const TEXTOS_OUTRO_AQUICULTURA: readonly string[] = ["PSICULTURA", "VIVEIRO DE TAMBAQUI"];
export const TEXTO_PESCA = "Atividade pesqueira";
export const IDADE_MINIMA = 18;
export const DATA_REFERENCIA: string | null = null;

export const NEEDED_COLUMNS: Record<SheetKey, readonly string[]> = {
  gerais: [COLUMN.FAM],
  atividades: [COLUMN.FAM, COLUMN.ATV, COLUMN.PROD, COLUMN.OUTRO],
  membros: [
    COLUMN.UC, COLUMN.FAM, COLUMN.INTEG, COLUMN.SEXO,
    COLUMN.RGP, COLUMN.OCUP, COLUMN.NASC, COLUMN.CAF,
  ],
};

export const RAW_COLUMNS: readonly string[] = [COLUMN.NASC];
