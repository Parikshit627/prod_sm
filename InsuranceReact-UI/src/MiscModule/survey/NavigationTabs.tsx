import React from 'react';
import { Download, Upload, Map } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useAppSelector } from '../../store/hooks';

interface Tab {
    id: string;
    label: string;
}

interface NavigationTabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
    onDownloadCSV: () => void;
    onUploadCSV: () => void;
    onOpenMap: () => void;
}

const NavigationTabs: React.FC<NavigationTabsProps> = React.memo(({
    tabs,
    activeTab,
    onTabChange,
    onDownloadCSV,
    onUploadCSV,
    onOpenMap
}) => {
    console.log('[NavigationTabs] Rendering navigation tabs');
    
    // Get current tab from Redux
    const currentMiscTab = useAppSelector((state) => state.miscCurrentTab.currentTab);
    console.log('[NavigationTabs] Current MISC tab from Redux:', currentMiscTab);
    
    // Check if we're on Preliminary Stage tab
    const isOnPreliminaryStage = currentMiscTab === 'Preliminary Stage';
    console.log('[NavigationTabs] Is on Preliminary Stage tab:', isOnPreliminaryStage);
    
    return (
        <div className="w-[210mm] mx-auto mb-4 flex justify-between items-center print:hidden">
            <div className="flex bg-gray-100 border border-gray-300 rounded-t">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`px-5 py-2.5 border-r border-gray-300 last:border-r-0 font-semibold cursor-pointer transition-colors ${activeTab === tab.id
                                ? 'bg-blue-500 text-white'
                                : 'hover:bg-gray-200'
                            }`}
                        onClick={() => onTabChange(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex gap-2">
                {/* Open Map Button - Only visible in Preliminary Stage tab */}
                {isOnPreliminaryStage && activeTab === 'about-policy' && (
                    <Button
                        onClick={onOpenMap}
                        className="px-4 h-10 bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
                        title="Open Map"
                    >
                        <Map className="w-4 h-4" />
                        <span>Open Map</span>
                    </Button>
                )}
                
                {/* Download CSV Button - Commented out */}
                {/* <Button
                    onClick={onDownloadCSV}
                    className="w-10 h-10 bg-green-600 hover:bg-green-700 text-white p-0"
                    title="Download CSV"
                >
                    <Download className="w-4 h-4" />
                </Button> */}
                
                {/* Upload CSV Button - Commented out */}
                {/* <Button
                    onClick={onUploadCSV}
                    className="w-10 h-10 bg-yellow-500 hover:bg-yellow-600 text-gray-900 p-0"
                    title="Upload CSV"
                >
                    <Upload className="w-4 h-4" />
                </Button> */}
            </div>
        </div>
    );
});

NavigationTabs.displayName = 'NavigationTabs';

export default NavigationTabs;