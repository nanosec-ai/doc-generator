export interface GenerateDocsInput {
  code: string;
  language: string;
  format?: string;
}

export interface GenerateDocsOutput {
  documentation: string;
  format: string;
  endpoints_documented: number | null;
  functions_documented: number;
  notes: string;
}
