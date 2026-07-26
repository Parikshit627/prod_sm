/**
 * CSV Manager Hook
 * 
 * Handles CSV import/export functionality for survey data
 * Features:
 * - Export all field data to CSV
 * - Import CSV and populate fields
 * - Data validation on import
 * 
 * TODO: Database Integration
 * - Add server-side CSV processing
 * - Implement batch import/export
 * - Add import validation with error reporting
 */

import { useCallback } from 'react';
import type { SurveyFieldData } from '../data/surveyData';

interface CSVManagerProps {
  fieldData: SurveyFieldData;
  onDataImport: (data: SurveyFieldData) => void;
}

export function useCSVManager({ fieldData, onDataImport }: CSVManagerProps) {
  /**
   * Download field data as CSV
   */
  const downloadCSV = useCallback(() => {
    try {
      // Convert fieldData to CSV format
      const headers = ['Field ID', 'Field Name', 'Value'];
      const rows = Object.entries(fieldData).map(([key, value]) => {
        const fieldName = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        return [key, fieldName, value];
      });

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Create and download blob
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `survey-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return true;
    } catch (error) {
      console.error('CSV Download Error:', error);
      return false;
    }
  }, [fieldData]);

  /**
   * Upload and parse CSV file
   */
  const uploadCSV = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        
        // Skip header row
        const dataLines = lines.slice(1);
        
        // Parse CSV data
        const newData: Partial<SurveyFieldData> = {};
        dataLines.forEach(line => {
          if (!line.trim()) return;
          
          // Simple CSV parsing (handles quoted values)
          const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
          if (matches && matches.length >= 3) {
            const fieldId = matches[0].replace(/"/g, '');
            const value = matches[2].replace(/"/g, '');
            newData[fieldId] = value;
          }
        });

        // Merge with existing data
        onDataImport({ ...fieldData, ...newData } as SurveyFieldData);
      } catch (error) {
        console.error('CSV Parse Error:', error);
      }
    };

    reader.readAsText(file);
    event.target.value = ''; // Reset input
  }, [fieldData, onDataImport]);

  return {
    downloadCSV,
    uploadCSV,
  };
}
