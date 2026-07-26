import React, { useState } from 'react';
import { Button } from '../ui/button';
import { PartsGrid } from '../grids/PartsGrid';
import { LabourGrid } from '../grids/LabourGrid';
import { Settings, Wrench } from 'lucide-react';

interface AssessmentGridProps {
  showToast: (message: string, duration?: number) => void;
}

export function AssessmentGrid({ showToast }: AssessmentGridProps) {
  const [activeGrid, setActiveGrid] = useState<'parts' | 'labour'>('parts');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleGridSwitch = (gridType: 'parts' | 'labour') => {
    if (gridType === activeGrid || isTransitioning) return;

    setIsTransitioning(true);
    showToast(`Switching to ${gridType === 'parts' ? 'Parts' : 'Labour'} assessment...`);

    setTimeout(() => {
      setActiveGrid(gridType);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }, 150);
  };

  return (
    <div className="relative">
      {/* Tab Buttons */}
      <div className="flex gap-2 items-center mb-4">
        <Button
          onClick={() => handleGridSwitch('parts')}
          className={`transition-all duration-300 ${activeGrid === 'parts'
              ? 'bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white assessment-tab-active'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 assessment-tab-inactive'
            }`}
          disabled={isTransitioning}
          size="lg"
        >
          <Settings className="w-4 h-4 mr-2" />
          Parts Assessment
        </Button>

        <Button
          onClick={() => handleGridSwitch('labour')}
          className={`transition-all duration-300 ${activeGrid === 'labour'
              ? 'bg-gradient-to-b from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white assessment-tab-active'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 assessment-tab-inactive'
            }`}
          disabled={isTransitioning}
          size="lg"
        >
          <Wrench className="w-4 h-4 mr-2" />
          Labour Assessment
        </Button>

        {isTransitioning && (
          <div className="flex items-center gap-2 ml-4 animate-fade-in-scale">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-300 border-t-blue-600"></div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Switching assessment...</span>
          </div>
        )}
      </div>

      {/* Grid Container */}
      <div className={`transition-all duration-500 ease-in-out ${isTransitioning
          ? 'opacity-30 scale-98 blur-sm'
          : 'opacity-100 scale-100 blur-none animate-fade-in-scale'
        }`}>
        {activeGrid === 'parts' ? (
          <PartsGrid showToast={showToast} />
        ) : (
          <LabourGrid showToast={showToast} />
        )}
      </div>

      {/* Active Grid Indicator */}
      <div className="absolute top-0 right-0 px-3 py-1 bg-white dark:bg-gray-800 rounded-bl-lg shadow-sm border-l border-b border-gray-200 dark:border-gray-700">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {activeGrid === 'parts' ? '📋 Parts Assessment' : '🔧 Labour Assessment'}
        </span>
      </div>
    </div>
  );
}