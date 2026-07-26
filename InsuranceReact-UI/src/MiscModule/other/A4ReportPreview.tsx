/**
 * A4 Report Preview Component
 * 
 * Visualizes how the map snapshot will appear in the final A4 report.
 * Provides a WYSIWYG preview to ensure the snapshot fits perfectly.
 */

import React from 'react';
import { X, Printer, Camera } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

interface A4ReportPreviewProps {
  snapshot: string | null;
  lat: number;
  lng: number;
  zoom: number;
  onToggle: () => void;
}

export const A4ReportPreview: React.FC<A4ReportPreviewProps> = ({
  snapshot,
  lat,
  lng,
  zoom,
  onToggle
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Printer className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">A4 Report Preview</h3>
              <p className="text-xs text-slate-500">Visualizing 5:3 ratio on A4 sheet</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onToggle} className="rounded-full hover:bg-slate-100">
            <X className="h-5 w-5 text-slate-500" />
          </Button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-auto bg-slate-100 p-8 flex justify-center">
          {/* A4 Paper Representation */}
          {/* A4 is 210mm x 297mm. We'll use a scaled version. */}
          <div
            className="bg-white shadow-xl relative flex flex-col"
            style={{
              width: '210mm',
              minHeight: '297mm', // Using minHeight so it doesn't clip
              transform: 'scale(0.8)', // Scale down to fit screen better
              transformOrigin: 'top center',
              padding: '15mm', // Margin representation
            }}
          >
            {/* Header Placeholder */}
            <div className="border-b-2 border-red-800 pb-4 mb-8 flex justify-between items-end">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 font-serif">SURVEY REPORT</h1>
                <p className="text-sm text-slate-600">Insurance Claim Assessment</p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p>Date: {new Date().toLocaleDateString()}</p>
                <p>Ref: SR-2025-001</p>
              </div>
            </div>

            {/* Content Placeholder */}
            <div className="space-y-4 mb-8">
              <div className="h-4 bg-slate-100 w-full rounded"></div>
              <div className="h-4 bg-slate-100 w-5/6 rounded"></div>
              <div className="h-4 bg-slate-100 w-4/6 rounded"></div>
            </div>

            {/* Map Section */}
            <div className="mb-6">
              <h4 className="font-bold text-slate-800 mb-2 border-l-4 border-blue-600 pl-2">7. LOCATION IDENTIFICATION</h4>

              <div className="border border-slate-300 bg-slate-50 p-1 rounded-sm">
                {snapshot ? (
                  <img
                    src={snapshot}
                    alt="Map Snapshot"
                    className="w-full object-cover"
                    style={{ aspectRatio: '5/3' }}
                  />
                ) : (
                  <div
                    className="w-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 border-2 border-dashed border-slate-300"
                    style={{ aspectRatio: '5/3' }}
                  >
                    <Camera className="h-12 w-12 mb-2 opacity-50" />
                    <p>No snapshot captured</p>
                  </div>
                )}
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-600 font-mono bg-slate-50 p-2 rounded border border-slate-200">
                <div>Lat: {lat.toFixed(6)}</div>
                <div>Lng: {lng.toFixed(6)}</div>
                <div>Zoom: {zoom}</div>
              </div>
            </div>

            {/* More Content Placeholder */}
            <div className="space-y-4">
              <div className="h-4 bg-slate-100 w-full rounded"></div>
              <div className="h-4 bg-slate-100 w-11/12 rounded"></div>
              <div className="h-4 bg-slate-100 w-full rounded"></div>
              <div className="h-4 bg-slate-100 w-3/4 rounded"></div>
            </div>

            {/* Footer Placeholder */}
            <div className="mt-auto pt-8 border-t border-slate-200 text-center text-xs text-slate-400">
              Page 1 of 5
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
