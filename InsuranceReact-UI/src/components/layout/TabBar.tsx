import React from 'react';
import { FileText } from 'lucide-react';

interface Tab {
  name: string;
  visited: boolean;
  active?: boolean;
  icon?: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabName: string) => void;
}

export function TabBar({ tabs, activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="bg-yellow-400 px-4 flex items-center gap-1.5 fixed left-0 right-0 top-26 h-11 z-30 overflow-x-auto whitespace-nowrap">
      {tabs.map((tab) => (
        <div
          key={tab.name}
          onClick={() => onTabChange(tab.name)}
          className={`min-w-36 px-4 h-full flex items-center justify-center font-semibold text-sm text-gray-800 border-b-3 cursor-pointer transition-colors ${
            tab.active
              ? 'bg-yellow-500 border-blue-600 text-black'
              : 'border-transparent hover:bg-yellow-300'
          }`}
        >
          {tab.icon ? (
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <span>Intimation</span>
            </div>
          ) : (
            tab.name
          )}
        </div>
      ))}
    </div>
  );
}