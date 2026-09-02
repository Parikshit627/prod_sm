import * as SL from './surveyLogic';

// Cast to any to avoid TypeScript signature inference issues from @ts-nocheck module
/* eslint-disable @typescript-eslint/no-explicit-any */
const nudgeZoom = SL.nudgeZoom as any;
const setZoom = SL.setZoom as any;
const handleResetZoomClick = SL.handleResetZoomClick as any;
const toggleSafeZoneBtn = SL.toggleSafeZoneBtn as any;
const addTableRow = SL.addTableRow as any;
const deleteLastTableRow = SL.deleteLastTableRow as any;
const exportTableCSV = SL.exportTableCSV as any;
const triggerImportRows = SL.triggerImportRows as any;
const toggleDataDropdown = SL.toggleDataDropdown as any;
const flushAutosaveNow = SL.flushAutosaveNow as any;
const discardDraft = SL.discardDraft as any;
const showToast = SL.showToast as any;
const closeDataDropdown = SL.closeDataDropdown as any;
const openShareModal = SL.openShareModal as any;
/* eslint-enable @typescript-eslint/no-explicit-any */

interface ToolbarProps {
  readOnly?: boolean;
}

export default function Toolbar({
  readOnly = false,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="brand">
        <span className="brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="12" cy="12" r="8.5"/>
            <line x1="12" y1="2.5" x2="12" y2="6"/>
            <line x1="12" y1="18" x2="12" y2="21.5"/>
            <line x1="2.5" y1="12" x2="6" y2="12"/>
            <line x1="18" y1="12" x2="21.5" y2="12"/>
            <circle cx="12" cy="12" r="2"/>
          </svg>
        </span>
        <span className="brand-text">
          <span className="brand-name">SURVEYMASTER</span>
          <span className="brand-sub">ENGINEERING SURVEY REPORT</span>
        </span>
      </div>

     

      {/* <div className="group">
        <button className="icon-btn" data-tip="Zoom out" aria-label="Zoom out" onClick={() => nudgeZoom(-10)}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="6.8" cy="6.8" r="4.6"/>
            <line x1="10.1" y1="10.1" x2="14.2" y2="14.2"/>
            <line x1="4.5" y1="6.8" x2="9.1" y2="6.8"/>
          </svg>
        </button>
        <input
          type="range" id="zoomSlider" min="40" max="150" defaultValue="100"
          aria-label="Zoom percentage"
          onChange={(e) => setZoom(e.target.value)}
        />
        <button className="icon-btn" data-tip="Zoom in" aria-label="Zoom in" onClick={() => nudgeZoom(10)}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="6.8" cy="6.8" r="4.6"/>
            <line x1="10.1" y1="10.1" x2="14.2" y2="14.2"/>
            <line x1="4.5" y1="6.8" x2="9.1" y2="6.8"/>
            <line x1="6.8" y1="4.5" x2="6.8" y2="9.1"/>
          </svg>
        </button>
        <button className="icon-btn" data-tip="Reset / recenter" aria-label="Reset zoom and recenter" onClick={() => handleResetZoomClick()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M2 5V2h3M14 5V2h-3M2 11v3h3M14 11v3h-3"/>
          </svg>
        </button>
      </div> */}

   

      {/* <button
        className="icon-btn active" id="safeZoneBtn"
        data-tip="Toggle 5mm print-safe zone guide"
        aria-label="Toggle print safe-zone guide"
        aria-pressed="true"
        onClick={() => toggleSafeZoneBtn()}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M2 5V2h3M14 5V2h-3M2 11v3h3M14 11v3h-3"/>
        </svg>
      </button> */}

      

      {/* <div className="group">
        <button className="icon-btn" data-tip="Add row" aria-label="Add row to item table" onClick={() => addTableRow()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <line x1="8" y1="3" x2="8" y2="13"/>
            <line x1="3" y1="8" x2="13" y2="8"/>
          </svg>
        </button>
        <button className="icon-btn danger" data-tip="Delete last row" aria-label="Delete last row from item table" onClick={() => deleteLastTableRow()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <line x1="3" y1="8" x2="13" y2="8"/>
          </svg>
        </button>
        <button className="icon-btn" data-tip="Export items as CSV" aria-label="Export items as CSV" onClick={() => exportTableCSV()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M8 10V2M4 6l4-4 4 4"/>
            <path d="M2 12h12v2H2z"/>
          </svg>
        </button>
        <button className="icon-btn" data-tip="Import items (CSV / XLSX)" aria-label="Import items from CSV or Excel" onClick={() => triggerImportRows()}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M8 2v8M4 6l4 4 4-4"/>
            <path d="M2 12h12v2H2z"/>
          </svg>
        </button>
      </div> */}

      <div className="spacer"/>

      <div className="dropdown" id="dataDropdown">
        <button
          className="icon-btn" id="dataDropBtn"
          data-tip="Draft tools" aria-label="Draft tools menu"
          aria-haspopup="true" aria-expanded="false"
          onClick={(e) => toggleDataDropdown(e)}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <ellipse cx="8" cy="4" rx="5" ry="2"/>
            <path d="M3 4v4c0 1.1 2.24 2 5 2s5-.9 5-2V4"/>
            <path d="M3 8v4c0 1.1 2.24 2 5 2s5-.9 5-2V8"/>
          </svg>
        </button>
        <div className="dropdown-panel" id="dataPanel" role="menu">
          <div className="dropdown-label">Draft</div>
          <button className="dropdown-item" onClick={() => { flushAutosaveNow(); closeDataDropdown(); }} role="menuitem">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M4 2h7l3 3v9H2V2z"/>
              <path d="M5 2v4h6V2"/>
              <path d="M5 10h6v4H5z"/>
            </svg>
            Force Save Draft
          </button>
          <button
            className="dropdown-item"
            onClick={() => { discardDraft(); showToast('info', 'Draft Cleared', 'Auto-saved draft has been removed.'); closeDataDropdown(); }}
            role="menuitem"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
              <polyline points="3,4 13,4"/>
              <path d="M5 4V2h6v2"/>
              <path d="M4 4l1 10h6l1-10"/>
            </svg>
            Clear Saved Draft
          </button>
        </div>
      </div>

      <span className="sample-data-dot" data-tip="Faded fields still hold sample data" aria-label="Sample data indicator"/>
      <span className="save-status-dot" id="saveStatus" data-tip="All changes saved" aria-label="Save status" aria-live="polite"/>
      {!readOnly && (
      <button className="icon-btn" data-tip="Share with Field" aria-label="Share this ESR with a field device" onClick={() => openShareModal()}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="4" cy="8" r="2"/>
          <circle cx="12" cy="3.5" r="2"/>
          <circle cx="12" cy="12.5" r="2"/>
          <path d="M5.7 7.1l4.6-3.1M5.7 8.9l4.6 3.1"/>
        </svg>
      </button>
      )}
      {!readOnly && (
      <button
        className="btn-primary"
        aria-label="Print or save as PDF (Ctrl+P)"
        onClick={() => window.print()}
        title="Print / Save as PDF - Ctrl+P"
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M4 6V2h8v4M3 6h10v5H3V6zM4.5 9.5h7v4h-7v-4z"/>
        </svg>
        Print / PDF
      </button>
      )}
    </header>
  );
}
