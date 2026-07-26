import React from 'react';
import * as XLSX from 'xlsx';
import { useSurveys } from '../context/SurveyContext';
export default function Header() {
  const { surveys, loading } = useSurveys();

  const handleGlobalExport = () => {
    if (!surveys || surveys.length === 0) {
      alert("No data available to export.");
      return;
    }

    try {
      const worksheet = XLSX.utils.json_to_sheet(surveys);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "All Surveys");
      XLSX.writeFile(workbook, `SurveyMaster_Full_Dump_${new Date().toLocaleDateString()}.xlsx`);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed. Please check console.");
    }
  };
  return (
    <div className="bg-white border-b">
      <div className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="text-blue-600 text-2xl font-bold">↗</div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              SURVEYMASTER ANALYTICS WIZARD
            </h1>
            <p className="text-sm text-gray-500">
              Comprehensive Insurance Survey Analytics Dashboard
            </p>
          </div>
        </div>

        <button 
            onClick={handleGlobalExport}
            disabled={loading}
            className="group flex items-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-100 transition-all active:scale-95"
          >
            <span className="text-lg group-hover:bounce">📥</span>
            Export Master Data
          </button>
      </div>
    </div>
  );
}
