import { toggleDockSheet, startMobileSubmitFlow, closeFloatingFieldCard, tryLockLandscape, restoreDraft, discardDraft } from './surveyLogic';

export function ToastStack() {
  return <div id="toast-stack" aria-live="polite" aria-atomic={false as any} />;
}

export function MobileDock() {
  return (
    <>
      <nav className="mobile-control-dock" id="mobileControlDock" aria-label="Mobile controls">
        <div className="dock-item dock-save" id="dockSaveSlot"/>
        <div className="dock-sep"/>
        <div className="dock-item dock-zoom" id="dockZoomSlot"/>
        <div className="dock-sep"/>
        <div className="dock-item dock-safezone" id="dockSafeZoneSlot"/>
        <div className="dock-sep"/>
        <div className="dock-item dock-rowops" id="dockRowOpsSlot"/>
        <div className="dock-item dock-importexport" id="dockImportExportSlot"/>
        <div className="dock-sep"/>
        <div className="dock-item dock-draft" id="dockDraftSlot"/>
        <div className="dock-item dock-print" id="dockPrintSlot"/>
      </nav>
      <button
        className="dock-fab" id="dockFab"
        aria-label="Open controls" aria-haspopup="true" aria-expanded="false"
        onClick={() => toggleDockSheet()}
      >
        &#8942;
      </button>
    </>
  );
}

export function MobileSubmit() {
  return (
    <>
      <div id="submitChecklist" aria-live="polite">Photo &#9675; &middot; Signature &#9675;</div>
      <button id="mobileSubmitBtn" aria-label="Submit ESR" onClick={() => startMobileSubmitFlow()}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M2 8.5l4.5 4.5L14 3"/>
        </svg>
        Submit
      </button>
    </>
  );
}

export function FloatingFieldCard() {
  return (
    <div id="floatingFieldCard" role="dialog" aria-label="Edit field">
      <div className="ffc-header">
        <div className="ffc-label" id="ffcLabel">Field</div>
        <button type="button" className="ffc-close" aria-label="Cancel without saving" onClick={() => closeFloatingFieldCard(false)}>&#10005;</button>
      </div>
      <div id="ffcFieldHost"/>
      <button type="button" className="ffc-done" onClick={() => closeFloatingFieldCard(true)}>Done</button>
    </div>
  );
}

export function RotateOverlay() {
  return (
    <div className="rotate-overlay" id="rotateOverlay" role="dialog" aria-modal={true} aria-label="Rotate device">
      <div className="rotate-card">
        <svg className="rotate-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="20" y="8" width="24" height="40" rx="3.5"/>
          <line x1="32" y1="42" x2="32" y2="42.2" strokeWidth="3.4" strokeLinecap="round"/>
          <path d="M48 22a16 16 0 1 1 -6-12.5" strokeWidth="2.6" strokeLinecap="round"/>
          <path d="M48 6v8h-8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <h2>Rotate to landscape</h2>
        <p>This Engineering Survey Report is built for a landscape page. Turn your device sideways to continue.</p>
        <button className="rotate-try-btn" onClick={() => tryLockLandscape()}>Try auto-rotate</button>
      </div>
    </div>
  );
}

export function DraftBanner() {
  return (
    <div className="draft-banner" id="draftBanner" role="status">
      <span>A previously unsaved draft of this ESR was found in this browser.</span>
      <span className="draft-banner-actions">
        <button type="button" onClick={() => restoreDraft()}>Restore draft</button>
        <button type="button" className="ghost" onClick={() => discardDraft()}>Discard</button>
      </span>
    </div>
  );
}
