/**
 * Control Bar Component - Positioned 5mm below A4 Page
 * 
 * Professional control panel with theme switching, print-friendly mode,
 * and edit functionality
 */

import React from 'react';
import { toast } from 'sonner';

interface ControlBarProps {
  currentTheme: string;
  onThemeChange: (theme: string) => void;
  printFriendlyMode: boolean;
  onTogglePrintFriendly: () => void;
  selectedPattern: string;
  onPatternChange: (pattern: string) => void;
  editMode: boolean;
  onToggleEditMode: () => void;
  onUpdate: () => void;
}

export default function ControlBar({
  currentTheme,
  onThemeChange,
  printFriendlyMode,
  onTogglePrintFriendly,
  selectedPattern,
  onPatternChange,
  editMode,
  onToggleEditMode,
  onUpdate
}: ControlBarProps) {

  const handleThemeChange = (theme: string) => {
    onThemeChange(theme);
    toast.success(`Theme changed to ${theme.charAt(0).toUpperCase() + theme.slice(1)}`, {
      duration: 2000
    });
  };

  const handleUpdate = () => {
    onUpdate();
    toast.success('Data updated successfully', {
      duration: 2000
    });
  };

  const handleEditToggle = () => {
    onToggleEditMode();
    toast.info(editMode ? 'Edit mode disabled' : 'Edit mode enabled', {
      duration: 2000
    });
  };

  return (
    <>
      <style>{`
        .control-buttons-container {
          position: relative;
          width: 210mm;
          margin: 5mm auto 0 auto;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 3mm;
          padding: 3mm 5mm;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%);
          backdrop-filter: blur(12px);
          border-radius: 3mm;
          border: 1.5px solid rgba(0, 0, 0, 0.12);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1), 0 1px 4px rgba(0, 0, 0, 0.05);
          flex-wrap: nowrap;
          z-index: 100;
        }

        .theme-selector-container {
          display: flex;
          align-items: center;
          gap: 2mm;
        }

        .theme-label {
          font-size: 11pt;
          font-weight: 600;
          color: #374151;
          white-space: nowrap;
        }

        .theme-options {
          display: flex;
          gap: 2mm;
        }

        .theme-option {
          display: flex;
          align-items: center;
          gap: 1.5mm;
          padding: 1.5mm 2.5mm;
          border-radius: 2mm;
          cursor: pointer;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(0, 0, 0, 0.08);
        }

        .theme-option:hover {
          background: rgba(255, 255, 255, 1);
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .theme-radio {
          width: 3.5mm;
          height: 3.5mm;
          border: 2px solid #9ca3af;
          border-radius: 50%;
          position: relative;
          transition: all 0.3s ease;
        }

        .theme-radio.checked {
          border-color: #3b82f6;
        }

        .theme-radio.checked::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 2mm;
          height: 2mm;
          background: #3b82f6;
          border-radius: 50%;
        }

        .theme-preview {
          width: 6mm;
          height: 4mm;
          border-radius: 1mm;
          border: 1px solid rgba(0, 0, 0, 0.15);
        }

        .theme-name {
          font-size: 9pt;
          color: #4b5563;
          font-weight: 500;
        }

        .vertical-separator {
          width: 1.5px;
          height: 8mm;
          background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.15) 50%, transparent 100%);
          margin: 0 1mm;
        }

        .control-button {
          display: flex;
          align-items: center;
          gap: 1.5mm;
          padding: 2mm 3mm;
          border: 1.5px solid rgba(0, 0, 0, 0.12);
          border-radius: 2mm;
          background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
          color: #374151;
          font-size: 9.5pt;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .control-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          border-color: rgba(0, 0, 0, 0.2);
        }

        .control-button:active {
          transform: translateY(0);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .print-f-button {
          color: #6b7280;
        }

        .print-f-button.active {
          background: linear-gradient(135deg, #059669 0%, #10b981 100%);
          color: white;
          border-color: #047857;
        }

        .pattern-selector {
          padding: 2mm 3mm;
          border: 1.5px solid rgba(0, 0, 0, 0.12);
          border-radius: 2mm;
          background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
          font-size: 9.5pt;
          font-weight: 600;
          color: #374151;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .pattern-selector:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          border-color: rgba(0, 0, 0, 0.2);
        }

        .update-button {
          background: linear-gradient(135deg, #2e7d32 0%, #4caf50 100%);
          color: white;
          border-color: #1b5e20;
        }

        .update-button:hover {
          background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%);
        }

        .edit-button {
          background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
          color: white;
          border-color: #1d4ed8;
        }

        .edit-button.edit-mode {
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          color: white;
          border-color: #d97706;
        }

        .edit-button:hover {
          background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
        }

        .edit-button.edit-mode:hover {
          background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
        }

        @media print {
          .control-buttons-container {
            display: none !important;
          }
        }
      `}</style>

      <div className="control-buttons-container print:hidden">
        {/* Theme Selector */}
        <div className="theme-selector-container">
          <span className="theme-label">🎨 Theme:</span>
          <div className="theme-options">
            <div className="theme-option" onClick={() => handleThemeChange('blue')}>
              <div className={`theme-radio ${currentTheme === 'blue' ? 'checked' : ''}`}></div>
              <div className="theme-preview" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #f5c518 100%)' }}></div>
              <span className="theme-name">Blue</span>
            </div>
            <div className="theme-option" onClick={() => handleThemeChange('green')}>
              <div className={`theme-radio ${currentTheme === 'green' ? 'checked' : ''}`}></div>
              <div className="theme-preview" style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)' }}></div>
              <span className="theme-name">Green</span>
            </div>
            <div className="theme-option" onClick={() => handleThemeChange('purple')}>
              <div className={`theme-radio ${currentTheme === 'purple' ? 'checked' : ''}`}></div>
              <div className="theme-preview" style={{ background: 'linear-gradient(135deg, #6d28d9 0%, #a78bfa 100%)' }}></div>
              <span className="theme-name">Purple</span>
            </div>
          </div>
        </div>

        <div className="vertical-separator"></div>

        {/* Print-F Button */}
        <button
          className={`control-button print-f-button ${printFriendlyMode ? 'active' : ''}`}
          onClick={onTogglePrintFriendly}
          title="Toggle Print-Friendly Mode - Save Ink with Patterns"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9"></polyline>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
            <rect x="6" y="14" width="12" height="8"></rect>
          </svg>
          Print-F {printFriendlyMode && <span style={{ fontSize: '7pt', padding: '0.5mm 1mm', background: 'rgba(255,255,255,0.25)', borderRadius: '1mm' }}>ON</span>}
        </button>

        {/* Pattern Selector - Only visible when Print-F is ON */}
        {printFriendlyMode && (
          <select
            className="pattern-selector"
            value={selectedPattern}
            onChange={(e) => onPatternChange(e.target.value)}
            title="Select Ink-Saving Pattern"
          >
            <option value="checker">🔲 Checker (60% saving)</option>
            <option value="stripes">🎨 Stripes (70-80% saving)</option>
            <option value="dots">⚪ Dots (60-70% saving)</option>
            <option value="dense-dots">⚫ Dense-Dots (50-60% saving)</option>
            <option value="diagonal">📐 Diagonal (70% saving)</option>
          </select>
        )}

        <div className="vertical-separator"></div>

        {/* Update Button */}
        <button
          className="control-button update-button"
          onClick={handleUpdate}
          title="Update Data from API"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
          </svg>
          Update
        </button>

        <div className="vertical-separator"></div>

        {/* Edit/Save Button */}
        <button
          className={`control-button edit-button ${editMode ? 'edit-mode' : ''}`}
          onClick={handleEditToggle}
          title={editMode ? 'Save Changes' : 'Enable Edit Mode'}
        >
          {editMode ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
              Save
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Edit
            </>
          )}
        </button>
      </div>
    </>
  );
}