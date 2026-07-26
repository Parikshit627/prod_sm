/**
 * Incident Detail Redux Viewer Component
 * 
 * This is a demo component that shows how to access and display
 * the saved incident detail data from Redux store in other components.
 */

import React from 'react';
import { useAppSelector } from '../../store/hooks';
import { 
  selectIncidentDetail, 
  selectProgress,
  selectLastSaved,
  selectIsDirty,
  selectApiPayload 
} from '../../store/selectors/incidentDetailSelectors';

export function IncidentDetailReduxViewer() {
  console.log('[IncidentDetailReduxViewer] Component rendered');

  // Access Redux state using selectors
  const incidentDetail = useAppSelector(selectIncidentDetail);
  const progress = useAppSelector(selectProgress);
  const lastSaved = useAppSelector(selectLastSaved);
  const isDirty = useAppSelector(selectIsDirty);
  const apiPayload = useAppSelector(selectApiPayload);

  // You can also access specific parts directly
  const formData = useAppSelector(state => state.incidentDetail.formData);
  const intimationData = useAppSelector(state => state.incidentDetail.intimationData);

  console.log('[IncidentDetailReduxViewer] Redux data accessed:', {
    progress,
    lastSaved,
    isDirty,
  });

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4 text-[#2c3e50]">
        Redux State Viewer - Incident Detail
      </h2>

      {/* Status Overview */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-3 bg-[#ecf0f1] rounded">
          <div className="text-xs text-[#7f8c8d] mb-1">Overall Progress</div>
          <div className="text-2xl font-bold text-[#2c3e50]">{progress.overall}%</div>
        </div>
        
        <div className="p-3 bg-[#ecf0f1] rounded">
          <div className="text-xs text-[#7f8c8d] mb-1">Completion Status</div>
          <div className={`text-lg font-bold ${incidentDetail.isComplete ? 'text-[#27ae60]' : 'text-[#e74c3c]'}`}>
            {incidentDetail.isComplete ? '✓ Complete' : '✗ Incomplete'}
          </div>
        </div>

        <div className="p-3 bg-[#ecf0f1] rounded">
          <div className="text-xs text-[#7f8c8d] mb-1">Last Saved</div>
          <div className="text-sm font-semibold text-[#2c3e50]">
            {lastSaved ? new Date(lastSaved).toLocaleString() : 'Never'}
          </div>
        </div>

        <div className="p-3 bg-[#ecf0f1] rounded">
          <div className="text-xs text-[#7f8c8d] mb-1">Unsaved Changes</div>
          <div className={`text-lg font-bold ${isDirty ? 'text-[#e67e22]' : 'text-[#27ae60]'}`}>
            {isDirty ? '⚠ Yes' : '✓ No'}
          </div>
        </div>
      </div>

      {/* Progress Breakdown */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-[#2c3e50]">Progress Breakdown</h3>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Additional Details</span>
              <span className="font-semibold">{progress.additional}%</span>
            </div>
            <div className="h-2 bg-[#e9ecef] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#3498db] to-[#2980b9] transition-all duration-300"
                style={{ width: `${progress.additional}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Livestock Details</span>
              <span className="font-semibold">{progress.livestock}%</span>
            </div>
            <div className="h-2 bg-[#e9ecef] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#9b59b6] to-[#8e44ad] transition-all duration-300"
                style={{ width: `${progress.livestock}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sample Form Data Display */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-[#2c3e50]">Sample Saved Data</h3>
        <div className="bg-[#f8f9fa] p-3 rounded border border-[#dee2e6]">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-[#6c757d]">Department:</span>
              <span className="ml-2 font-semibold">{intimationData.department || '—'}</span>
            </div>
            <div>
              <span className="text-[#6c757d]">Survey Type:</span>
              <span className="ml-2 font-semibold">{intimationData.surveyType || '—'}</span>
            </div>
            <div>
              <span className="text-[#6c757d]">Policy Type:</span>
              <span className="ml-2 font-semibold">{formData.policyType || '—'}</span>
            </div>
            <div>
              <span className="text-[#6c757d]">Subject Matter:</span>
              <span className="ml-2 font-semibold">{formData.subjectMatter || '—'}</span>
            </div>
            <div>
              <span className="text-[#6c757d]">Breed:</span>
              <span className="ml-2 font-semibold">{formData.breed || '—'}</span>
            </div>
            <div>
              <span className="text-[#6c757d]">Age:</span>
              <span className="ml-2 font-semibold">{formData.age || '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* API Payload Preview */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-3 text-[#2c3e50]">API Payload (JSON)</h3>
        <div className="bg-[#2c3e50] text-[#ecf0f1] p-4 rounded text-xs font-mono overflow-x-auto max-h-[300px] overflow-y-auto">
          <pre>{JSON.stringify(apiPayload, null, 2)}</pre>
        </div>
      </div>

      {/* Action Buttons Example */}
      <div className="flex gap-2">
        <button
          className="px-4 py-2 bg-[#3498db] text-white rounded hover:bg-[#2980b9] transition-colors text-sm font-semibold"
          onClick={() => {
            console.log('=== INCIDENT DETAIL FROM REDUX ===');
            console.log('Intimation Data:', intimationData);
            console.log('Form Data:', formData);
            console.log('Progress:', progress);
            console.log('API Payload:', apiPayload);
            console.log('===================================');
            alert('Check console for complete Redux data!');
          }}
        >
          Log to Console
        </button>

        <button
          className="px-4 py-2 bg-[#27ae60] text-white rounded hover:bg-[#229954] transition-colors text-sm font-semibold"
          onClick={() => {
            const jsonStr = JSON.stringify(apiPayload, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `incident-detail-${new Date().toISOString()}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Download JSON
        </button>
      </div>
    </div>
  );
}

export default IncidentDetailReduxViewer;
