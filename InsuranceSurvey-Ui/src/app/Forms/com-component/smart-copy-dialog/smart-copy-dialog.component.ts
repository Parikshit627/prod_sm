import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { parseClipboard } from '../smart-copy/parse.js';

type AssessmentType = 'parts' | 'labour';

interface ParsedClipboard {
  headers: string[];
  rows: string[][];
  columns: Array<{ index: number; numeric: boolean }>;
  source: string;
  stats: {
    rows: number;
    columns: number;
    ignoredLines: number;
  };
}

interface SmartCopyDialogData {
  assessmentType: AssessmentType;
}

@Component({
  selector: 'app-smart-copy-dialog',
  templateUrl: './smart-copy-dialog.component.html',
  styleUrls: ['./smart-copy-dialog.component.scss'],
})
export class SmartCopyDialogComponent {
  assessmentType: AssessmentType;

  loading = false;
  errorMessage = '';
  parsedSource = '';

  headers: string[] = [];
  previewRows: any[] = [];

  mappedFields: string[] = [];
  ignoredHeaders: string[] = [];

  constructor(
    private dialogRef: MatDialogRef<SmartCopyDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SmartCopyDialogData,
  ) {
    this.assessmentType = data.assessmentType;
  }

  get assessmentTitle(): string {
    return this.assessmentType === 'parts'
      ? 'Parts Assessment'
      : 'Labour Assessment';
  }
  getPreviewFields(): string[] {
    return Object.keys(this.getFieldMappings());
  }

  async extractClipboardData(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      let html = '';
      let text = '';

      // Read both HTML and plain text when clipboard permissions allow it.
      if (navigator.clipboard?.read) {
        try {
          const items = await navigator.clipboard.read();

          for (const item of items) {
            if (item.types.includes('text/html')) {
              const blob = await item.getType('text/html');
              html = await blob.text();
            }

            if (item.types.includes('text/plain')) {
              const blob = await item.getType('text/plain');
              text = await blob.text();
            }
          }
        } catch (clipboardError) {
          console.warn('Rich clipboard read unavailable:', clipboardError);
        }
      }

      // Fallback to plain text.
      if (!text && navigator.clipboard?.readText) {
        text = await navigator.clipboard.readText();
      }

      if (!html && !text.trim()) {
        throw new Error(
          'Clipboard is empty. Copy a table first, then click Extract.',
        );
      }

      const result = parseClipboard(html, text) as ParsedClipboard | null;
      console.log('========== SMARTCOPY DEBUG ==========');
      console.log('HTML clipboard:', html);
      console.log('Plain text clipboard:', text);
      console.log('Parser result:', result);
      console.log('Extracted headers:', result?.headers);
      console.log('Extracted rows:', result?.rows);
      console.log('Extraction source:', result?.source);
      console.log('=====================================');

      if (!result || !result.headers?.length || !result.rows?.length) {
        throw new Error(
          'No table was detected. Please select and copy the table again.',
        );
      }

      this.parsedSource = result.source;
      this.headers = result.headers;

      this.preparePreview(result);
    } catch (error: any) {
      this.errorMessage = error?.message || 'Unable to extract clipboard data.';
    } finally {
      this.loading = false;
    }
  }

  private normalizeHeader(header: string): string {
    return String(header || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  private getFieldMappings(): Record<string, string[]> {
    if (this.assessmentType === 'parts') {
      return {
        hsn: [
          'hsn',
          'hsncode',
          'hsnno',
          'sachsn',
          'sachsncode',
          'hsnsac',
          'hsnsaccode',
          'partno',
          'partnumber',
          'partcode',
        ],

        partsName: [
          'partsname',
          'partname',
          'particulars',
          'description',
          'partdescription',
        ],
        type: ['type', 'parttype', 'materialtype'],
        estimated: [
          'estimated',
          'estimate',
          'estimateamount',
          'partsestimate',
          'partamt',
          'partamount',
          'Part Amt',
          'rate',
          'mrp',
          'taxablevalue',
          'taxablevalueinr',
          'taxableamount',
          'taxableamt',
          'amount',
          'AMOUNT',
          'Total',
          'TOTAL',
        ],
        qeQa: ['qeqa', 'qe', 'qa'],
        remarks: ['remarks', 'remark', 'comments'],
        allowed: ['allowed', 'allowedamount'],
        gstRate: ['gstrate', 'gst', 'gstpercentage'],
        billSr: ['billsr', 'billserial', 'billno'],
        imt: ['imt', 'imt23'],
      };
    }

    return {
      hsn: ['hsn', 'hsncode', 'hsnno', 'sachsn', 'sachsncode', 'code'],
      partsName: [
        'partsname',
        'partname',
        'labourname',
        'description',
        'labourdescription',
        'particulars',
      ],
      remarks: ['remarks', 'remark', 'comments'],

      // Keep these as separate temporary preview fields.
      taxableValue: ['taxablevalue', 'taxableamount', 'taxableamt'],

      price: ['price', 'rate', 'unitprice', 'labourprice', 'Total'],

      estimated: [
        'estimated',
        'estimate',
        'labourestimate',
        'labourestimated',
        'AMOUNT',
        'amount',
      ],

      repair: ['repair', 'repairamount'],
      replace: ['replace', 'replaceamount'],
      paintEstimate: ['paintestimate', 'paint', 'paintamount'],
    };
  }

  private preparePreview(result: ParsedClipboard): void {
    console.log('Assessment type:', this.assessmentType);
    console.log('Headers received:', result.headers);
    console.log('Rows received:', result.rows);

    const mappings = this.getFieldMappings();
    const headerToField = new Map<number, string>();

    this.mappedFields = [];
    this.ignoredHeaders = [];

    const normalizedHeaders = result.headers.map((header) =>
      this.normalizeHeader(header),
    );

    // Detect actual HSN/SAC column.
    const hsnHeaders = [
      'hsn',
      'hsncode',
      'hsnno',
      'sachsn',
      'sachsncode',
      'hsnsac',
      'hsnsaccode',
    ];

    const hasActualHsnHeader = normalizedHeaders.some((header) =>
      hsnHeaders.includes(header),
    );

    // Find Part No. only as a fallback.
    const partNoIndex = normalizedHeaders.findIndex((header) =>
      ['partno', 'partnumber', 'partcode', 'code'].includes(header),
    );

    console.log('Actual HSN/SAC header found:', hasActualHsnHeader);
    console.log('Part number fallback available:', partNoIndex !== -1);

    result.headers.forEach((header, index) => {
      const normalized = normalizedHeaders[index];

      let matchedField: string | undefined;

      // HSN handling:
      // Actual HSN/SAC always has priority over Part No.
      if (hsnHeaders.includes(normalized)) {
        matchedField = 'hsn';
      } else if (
        this.assessmentType === 'parts' &&
        ['partno', 'partnumber', 'partcode', 'code'].includes(normalized)
      ) {
        matchedField = hasActualHsnHeader ? undefined : 'hsn';
      } else {
        matchedField = Object.keys(mappings).find((field) =>
          mappings[field].includes(normalized),
        );
      }

      if (matchedField) {
        headerToField.set(index, matchedField);
        this.mappedFields.push(`${header} → ${matchedField}`);
      } else if (header.trim()) {
        this.ignoredHeaders.push(header);
      }
    });

    if (headerToField.size === 0) {
      throw new Error(
        'No supported columns found for ' +
          this.assessmentTitle +
          '. Please check the copied table headers.',
      );
    }

    this.previewRows = result.rows
      .filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''))
      .map((row) => {
        const mappedRow: any = {};

        headerToField.forEach((field, index) => {
          const value = row[index] ?? '';

          // Do not overwrite an actual HSN with a fallback Part No.
          if (field === 'hsn' && mappedRow.hsn) {
            return;
          }

          mappedRow[field] = value;
        });

        // Labour estimated amount priority:
        // 1. Taxable Value
        // 2. Price
        // 3. Existing Estimated / Amount
        if (this.assessmentType === 'labour') {
          const hasValue = (value: any): boolean =>
            value !== undefined &&
            value !== null &&
            String(value).trim() !== '';

          if (hasValue(mappedRow.taxableValue)) {
            mappedRow.estimated = mappedRow.taxableValue;
          } else if (hasValue(mappedRow.price)) {
            mappedRow.estimated = mappedRow.price;
          } else if (!hasValue(mappedRow.estimated)) {
            mappedRow.estimated = 0;
          }

          delete mappedRow.taxableValue;
          delete mappedRow.price;
        }

        return mappedRow;
      });

    if (!this.previewRows.length) {
      throw new Error('The copied table contains no data rows.');
    }

    console.log('Mapped fields:', this.mappedFields);
    console.log('Ignored headers:', this.ignoredHeaders);
    console.log('Final preview rows:', this.previewRows);
  }

  updateCell(rowIndex: number, field: string, value: string): void {
    this.previewRows[rowIndex][field] = value;
  }

  confirmImport(): void {
    if (!this.previewRows.length) {
      this.errorMessage = 'No extracted rows available.';
      return;
    }

    this.dialogRef.close({
      confirmed: true,
      assessmentType: this.assessmentType,
      rows: this.previewRows,
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
