export interface ParsedClipboard {
  headers: string[];
  rows: any[];
  columns: any[];
  source: string;
  stats: {
    rows: number;
    columns: number;
    ignoredLines: number;
  };
}

export function parseClipboard(
  html: string,
  text: string
): ParsedClipboard;