export interface ParsedField {
  key: string;
  label: string;
  value: string;
  confidence: number;
  source: string | null;
  snippet: string;
  line: number;
  alternatives: Array<{
    value: string;
    confidence: number;
    source: string;
    snippet: string;
    line: number;
  }>;
}

export interface ParsedEmail {
  fields: ParsedField[];
  conflicts: Array<{
    key: string;
    label: string;
    value: string;
    snippet: string;
    line: number;
  }>;
  text: string;
  subjectMatter?: string;
}

export function parseEmail(
  raw: string,
  options?: { fields?: unknown[] },
): ParsedEmail;
