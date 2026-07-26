import React, { useState } from 'react';
import { FileText, AlertCircle, ClipboardCheck, FileCheck, Info, Calculator, FileSpreadsheet, Paperclip, Camera } from 'lucide-react';

/**
 * TabBar Component
 * 
 * TODO: Database Integration Points:
 * - Tab completion status: Tabs will turn green when stage is completed and saved
 * - Save/Edit button: When clicked, saves current tab data and navigates to next tab
 * - Intimation tab (leftmost): Navigates to intimation page from Miscellaneous Dashboard
 * - Tab data persistence: All form data will be saved to database on Save button click
 */

interface Tab {
  name: string;
  visited: boolean;
  active?: boolean;
  completed?: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabName: string) => void;
}

export function TabBar({ tabs, activeTab, onTabChange }: TabBarProps) {
  const [showPhotoWizard, setShowPhotoWizard] = useState(false);
  
  // Map tab names to icons
  const getTabIcon = (tabName: string) => {
    const iconMap: Record<string, any> = {
      'Intimation': FileText,
      'Incident detail': AlertCircle,
      'Preliminary Stage': ClipboardCheck,
      'Procedure': FileCheck,
      'General Details': Info,
      'Assessment': Calculator,
      'Conclusion': FileSpreadsheet,
      'Annexure': Paperclip
    };
    return iconMap[tabName] || FileText;
  };

  return (
    <>
      <div className="bg-yellow-400 px-2 lg:px-4 py-0 flex items-center justify-between gap-2 fixed left-0 right-0 top-12 h-12 z-30 shadow-sm overflow-hidden print:hidden">
        {/* Tabs Section */}
        <div className="flex items-center gap-1 lg:gap-1.5 flex-1 overflow-hidden h-full">
          {tabs.map((tab, index) => {
            const Icon = getTabIcon(tab.name);
            const isCompleted = tab.completed || false;
            const isIntimation = tab.name === 'Intimation';
            
            return (
              <button
                key={tab.name}
                onClick={() => onTabChange(tab.name)}
                title={tab.name}
                className={`flex-shrink-0 flex items-center justify-center gap-1.5 h-full font-semibold text-xs lg:text-sm border-b-3 cursor-pointer transition-all duration-200 ${
                  isIntimation 
                    ? 'min-w-[50px] px-2' 
                    : 'min-w-[60px] lg:min-w-[120px] px-2 lg:px-3'
                } ${
                  tab.active
                    ? 'bg-gradient-to-b from-green-500 to-green-400 border-b-green-600 text-white shadow-md'
                    : isCompleted
                    ? 'bg-gradient-to-b from-green-500 to-green-400 border-b-green-600 text-white shadow-sm'
                    : 'bg-yellow-400 border-b-transparent text-gray-800 hover:bg-yellow-300'
                }`}
              >
                {/* Icon - always visible, same size for all */}
                <Icon className={`flex-shrink-0 w-4 h-4 ${
                  tab.active 
                    ? 'text-white' 
                    : isCompleted 
                    ? 'text-white' 
                    : 'text-gray-700'
                }`} />
                {/* Text - hidden for Intimation on all screens, hidden for others on small */}
                {!isIntimation && (
                  <span className="hidden lg:inline whitespace-nowrap text-center leading-none">
                    {tab.name}
                  </span>
                )}
                {/* Completion indicator - small green dot for completed tabs on mobile */}
                {isCompleted && !tab.active && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-white lg:hidden"></div>
                )}
              </button>
            );
          })}
        </div>
        
        {/* Photo-Wizard Button - Right Side, aligned with View Report */}
        <div className="flex-shrink-0 flex items-center h-full">
          <button 
            onClick={() => setShowPhotoWizard(true)}
            title="Photo Wizard"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border border-blue-400 px-3 lg:px-4 py-1.5 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-semibold hover:shadow-lg transform hover:scale-105 shadow-md flex items-center gap-2"
          >
            <Camera className="w-4 h-4 flex-shrink-0" />
            <span className="hidden lg:inline whitespace-nowrap">Photo-Wizard</span>
          </button>
        </div>
      </div>

      {/* Photo-Wizard Modal - TODO: Database Integration - Photos will be stored in database */}
      {showPhotoWizard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] m-4 border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all">
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Photo Wizard</h2>
              </div>
              <button
                onClick={() => setShowPhotoWizard(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8 h-[calc(100%-80px)] overflow-auto bg-gradient-to-br from-slate-50/50 to-white dark:from-slate-900/50 dark:to-slate-900">
              <div className="text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full">
                <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                  <Camera className="w-12 h-12 text-blue-500 dark:text-blue-400" />
                </div>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Photo Wizard</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Upload and manage assessment photos here</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}