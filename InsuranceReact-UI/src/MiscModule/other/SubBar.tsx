import React from 'react';
import { ArrowLeft, Sun, Moon } from 'lucide-react';

/**
 * SubBar Component
 * 
 * TODO: Database Integration Points:
 * - Back button: Will navigate to Miscellaneous dashboard (fetch from DB)
 * - Intimation tab: First tab on yellow bar navigates to intimation page (from Miscellaneous Dashboard)
 * - Reference number and Asset details: Dynamic data from survey record
 * - Theme preference: Store user's theme preference in database
 */

interface SubBarProps {
  isDarkMode?: boolean;
  onThemeToggle?: () => void;
}

export function SubBar({ isDarkMode = false, onThemeToggle }: SubBarProps) {
  return (
    <div className="bg-orange-600 text-white px-4 py-2 flex items-center gap-3 fixed left-0 right-0 top-0 h-12 z-40 shadow-md overflow-hidden print:hidden">
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* TODO: Navigate to Miscellaneous Dashboard */}
        <button 
          title="Back to Dashboard"
          className="px-3 py-1.5 rounded-lg border border-white/30 bg-white/10 text-white hover:bg-white/20 transition-all duration-200 hover:shadow-lg hover:scale-105 backdrop-blur-sm flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        
        {/* Embedded Branding - Not clickable - Faded to look embedded */}
        <div className="px-3 lg:px-4 py-1.5 rounded-md bg-[#c2410c] border border-orange-800/50 opacity-60 pointer-events-none select-none flex-shrink-0">
          <span className="font-bold whitespace-nowrap tracking-wider text-xs lg:text-sm text-orange-200">
            SURVEY-WIZARD
          </span>
        </div>
        
        {/* TODO: Database Integration - Reference number will come from database */}
        <div className="hidden sm:flex ml-1.5 px-3 py-1.5 rounded-lg border border-white/20 bg-white/5 font-semibold shadow-sm backdrop-blur-sm min-w-[200px] lg:min-w-[280px] flex-shrink-0">
          <span className="text-xs lg:text-sm">Ref No: <strong>REF-001</strong></span>
        </div>
        
        {/* TODO: Database Integration - Asset details will come from database */}
        <div className="hidden md:flex ml-1.5 px-3 py-1.5 rounded-lg border border-white/30 bg-black/20 shadow-sm backdrop-blur-sm flex-shrink-0">
          <span className="text-xs lg:text-sm">Asset: <strong className="text-blue-200">HDH/3440/3334</strong></span>
        </div>
      </div>
      
      <div className="ml-auto flex gap-2 items-center flex-shrink-0">
        {/* Theme Toggle Button - TODO: Store preference in database */}
        <button
          onClick={onThemeToggle}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="px-3 py-1.5 rounded-lg border border-white/30 bg-white/10 text-white hover:bg-white/20 transition-all duration-200 hover:shadow-lg hover:scale-105 backdrop-blur-sm flex-shrink-0"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        
        {/* TODO: View Report - Generate and fetch report from database */}
        <button 
          title="View Report"
          className="bg-gradient-to-r from-green-500 to-green-600 text-white border border-green-400 px-3 lg:px-4 py-1.5 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 text-sm font-semibold hover:shadow-lg transform hover:scale-105 shadow-md flex items-center gap-2"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="hidden lg:inline whitespace-nowrap">View Report</span>
        </button>
      </div>
    </div>
  );
}