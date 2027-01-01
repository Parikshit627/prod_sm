/**
 * Report Generation Component
 * 
 * Main page for generating final reports with multiple sub-tabs
 * Features:
 * - File Merge: Merge all generated PDFs into a single report
 */

import React, { useState, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';

// Sub-tab components
import FileMerge from '../ReportGeneration/FileMerge';
import FileMergeMarine from '../ReportGeneration/FileMergeMarine';
import FileMergeEngineering from '../ReportGeneration/FileMergeEngineering';
import FileMergeFire from '../ReportGeneration/FileMergeFire';

// Tab configuration
interface TabConfig {
  id: string;
  label: string;
}

const tabsConfig: TabConfig[] = [
  { id: 'file-merge', label: 'FILE MERGE' }
];

export default function ReportGeneration() {
  console.log('[ReportGeneration] Component rendered');

  const [activeTab, setActiveTab] = useState('file-merge');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nonMotorType = useSelector((state: any) => state.miscIntimation.nonMotorType);
  const isMarine = nonMotorType?.toLowerCase() === 'marine';
  const isEngineering = nonMotorType?.toLowerCase() === 'liability' || nonMotorType?.toLowerCase() === 'engineering';
  const isFire = nonMotorType?.toLowerCase() === 'fire';

  console.log('[ReportGeneration] Active tab:', activeTab);

  const handleCSVFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('[ReportGeneration] CSV file selected:', file.name);
    event.target.value = '';
  }, []);

  return (
    <div className="h-full w-full overflow-auto">
      <div className="min-h-full bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white print:h-[297mm]">

        {/* Navigation Tabs */}
        <div className="w-[210mm] mx-auto mb-4 flex justify-between items-center print:hidden">
          <div className="flex bg-gray-100 border border-gray-300 rounded-t">
            {tabsConfig.map((tab) => (
              <button
                key={tab.id}
                className={`px-5 py-2.5 border-r border-gray-300 last:border-r-0 font-semibold cursor-pointer transition-colors ${activeTab === tab.id
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-gray-200'
                  }`}
                onClick={() => {
                  console.log('[ReportGeneration] Tab clicked:', tab.id);
                  setActiveTab(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hidden file input for CSV upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleCSVFileChange}
          aria-label="CSV file upload"
        />

        {/* Page Container - Exact A4 Size: 210mm x 297mm (8.27 x 11.69 inches) */}
        <div className="w-[210mm] min-h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0">

          {/* Red Box - Page Size Indicator - Hidden in Print */}
          <div
            className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden"
            title="A4 Page Boundary"
          />

          {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print */}
          <div
            className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden"
            title="Safe Print Margin"
          />

          {/* Tab Content */}
          {activeTab === 'file-merge' && (
            isMarine ? <FileMergeMarine /> : isEngineering ? <FileMergeEngineering /> : isFire ? <FileMergeFire /> : <FileMerge />
          )}
        </div>
      </div>
    </div>
  );
}
