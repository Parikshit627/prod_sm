/**
 * ANNEXURE Module - CSV Import/Export Hook
 * 
 * Manages CSV export and import functionality for annexure reports
 * 
 * TODO: Backend Integration
 * - Add server-side CSV generation for better performance
 * - Implement bulk import with validation
 * - Add progress tracking for large imports
 */

import { useCallback } from 'react';
import type { AnnexureFieldData } from '../data/annexure-data';

interface CSVManagerProps {
  fieldData: AnnexureFieldData;
  onDataImport: (data: AnnexureFieldData) => void;
}

interface CSVManagerReturn {
  downloadCSV: () => void;
  uploadCSV: (file: File) => Promise<void>;
}

export const useAnnexureCSV = ({ fieldData, onDataImport }: CSVManagerProps): CSVManagerReturn => {
  
  /**
   * Download current data as CSV
   */
  const downloadCSV = useCallback(() => {
    try {
      const csvRows = [
        ['Field ID', 'Value'],
        ...Object.entries(fieldData).map(([key, value]) => [
          key,
          `"${value.replace(/"/g, '""')}"` // Escape quotes
        ])
      ];
      
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `annexure-report-${Date.now()}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('CSV download failed:', error);
      throw error;
    }
  }, [fieldData]);

  /**
   * Import data from CSV file
   */
  const uploadCSV = useCallback(async (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const rows = text.split('\n').map(row => {
            const matches = row.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
            return matches ? matches.map(cell => cell.replace(/^"|"$/g, '').replace(/""/g, '"')) : [];
          });
          
          // Skip header row
          const dataRows = rows.slice(1).filter(row => row.length >= 2);
          
          const importedData: AnnexureFieldData = {};
          dataRows.forEach(([key, value]) => {
            if (key && key.trim()) {
              importedData[key.trim()] = value || '';
            }
          });
          
          onDataImport(importedData);
          resolve();
          
        } catch (error) {
          console.error('CSV parsing failed:', error);
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('File read failed'));
      reader.readAsText(file);
    });
  }, [onDataImport]);

  return {
    downloadCSV,
    uploadCSV
  };
};
