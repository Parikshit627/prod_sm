import * as SL from './surveyLogic';
/* eslint-disable @typescript-eslint/no-explicit-any */
const closeShareModal = SL.closeShareModal as any;
const copyShareLink = SL.copyShareLink as any;
const sendShareLinkViaWhatsApp = SL.sendShareLinkViaWhatsApp as any;
const closeSignatureModal = SL.closeSignatureModal as any;
const clearSigCanvas = SL.clearSigCanvas as any;
const saveSignature = SL.saveSignature as any;
const uploadSignatureFile = SL.uploadSignatureFile as any;
const sigCanvasWrap_click = SL.sigCanvasWrap_click as any;
/* eslint-enable @typescript-eslint/no-explicit-any */

export function ShareModal() {
  return (
    <div
      id="shareModal" role="dialog" aria-modal={true} aria-labelledby="shareModalTitle"
      style={{
        display: 'none', position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(10,15,26,0.72)', backdropFilter: 'blur(6px)',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div style={{
        background: 'linear-gradient(160deg,#1a2540,#111827)',
        border: '1px solid rgba(201,163,92,.25)', borderRadius: '14px',
        boxShadow: '0 24px 60px rgba(0,0,0,.6)', width: 'min(520px,92vw)',
        padding: '20px 22px 18px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="rgba(201,163,92,.9)" strokeWidth="1.4">
              <circle cx="4" cy="8" r="2"/><circle cx="12" cy="3.5" r="2"/><circle cx="12" cy="12.5" r="2"/>
              <path d="M5.7 7.1l4.6-3.1M5.7 8.9l4.6 3.1"/>
            </svg>
            <h3 id="shareModalTitle" style={{ margin: 0, fontSize: '15px', color: '#fff', fontWeight: 600, letterSpacing: '.01em' }}>
              Share with Field
            </h3>
          </div>
          <button
            onClick={() => closeShareModal()} aria-label="Close share dialog"
            style={{
              border: 'none', background: 'rgba(255,255,255,.08)', borderRadius: '6px',
              width: '28px', height: '28px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '18px', color: 'rgba(255,255,255,.6)', cursor: 'pointer',
            }}
          >&#x2715;</button>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: '12.5px', lineHeight: 1.5, color: 'rgba(243,238,224,.7)' }}>
          Anyone with this link can open this specific Engineering Survey Report, capture the representative's photo
          and signature, and submit it back to this record.
        </p>
        <input
          type="text" id="shareLinkInput" readOnly aria-label="Shareable link"
          style={{
            width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px',
            border: '1px solid rgba(201,163,92,.3)', background: 'rgba(255,255,255,.06)',
            color: '#f3eee0', fontFamily: 'var(--font-mono)', fontSize: '12.5px', marginBottom: '12px',
          }}
        />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => copyShareLink()}
            style={{
              flex: 1, minWidth: '130px', padding: '10px 14px',
              border: '1px solid rgba(255,255,255,.15)', background: 'rgba(255,255,255,.06)',
              borderRadius: '8px', cursor: 'pointer', fontSize: '12.5px', color: '#fff',
              fontFamily: 'var(--font-ui)', fontWeight: 600,
            }}
          >Copy Link</button>
          <button
            onClick={() => sendShareLinkViaWhatsApp()}
            style={{
              flex: 1, minWidth: '130px', padding: '10px 14px', border: 'none',
              background: '#25D366', borderRadius: '8px', cursor: 'pointer',
              fontSize: '12.5px', color: '#0b2e17', fontFamily: 'var(--font-ui)', fontWeight: 700,
            }}
          >Send via WhatsApp</button>
        </div>
        <div id="shareModalStatus" style={{ marginTop: '10px', fontSize: '11.5px', color: 'var(--brass)', minHeight: '14px' }}/>
      </div>
    </div>
  );
}

export function SignatureModal() {
  return (
    <div
      id="signatureModal"
      role="dialog"
      aria-modal={true}
      aria-labelledby="sigModalTitle"
      style={{
        display: 'none',
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(10,15,26,0.72)',
        backdropFilter: 'blur(6px)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(160deg,#1a2540,#111827)',
          border: '1px solid rgba(201,163,92,.25)',
          borderRadius: '14px',
          boxShadow: '0 24px 60px rgba(0,0,0,.6)',
          width: 'min(500px,92vw)',
          padding: '20px 22px 18px',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="rgba(201,163,92,.9)"
              strokeWidth="1.4"
            >
              <path d="M8 2v8M4 6l4-4 4 4" />
              <rect x="2" y="12" width="14" height="2" rx="1" />
            </svg>
            <h3
              id="sigModalTitle"
              style={{
                margin: 0,
                fontSize: '15px',
                color: '#fff',
                fontWeight: 600,
                letterSpacing: '.01em',
              }}
            >
              Upload Signature
            </h3>
          </div>
          <button
            type="button"
            onClick={() => closeSignatureModal()}
            aria-label="Close dialog"
            style={{
              border: 'none',
              background: 'rgba(255,255,255,.08)',
              borderRadius: '6px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: 'rgba(255,255,255,.6)',
              cursor: 'pointer',
            }}
          >
            &#x2715;
          </button>
        </div>

        {/* Upload Container */}
        <div
          style={{
            border: '2px dashed rgba(201,163,92,.35)',
            borderRadius: '10px',
            background: 'rgba(255,255,255,.03)',
            padding: '20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Canvas container with pointerEvents: none so mouse draws are blocked */}
          <div
            id="sigCanvasWrap"
            style={{
              width: '100%',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <canvas
              id="sigCanvas"
              width="600"
              height="220"
              style={{
                width: '100%',
                maxHeight: '140px',
                objectFit: 'contain',
                display: 'block',
                borderRadius: '6px',
                background: '#fff',
                pointerEvents: 'none',
                cursor: 'default',
              }}
            />
          </div>

          <label
            style={{
              marginTop: '16px',
              padding: '10px 20px',
              border: '1px solid rgba(201,163,92,.4)',
              background: 'rgba(201,163,92,.12)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#f3eee0',
              fontFamily: 'var(--font-ui)',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M8 2v8M4 6l4-4 4 4" />
              <rect x="2" y="12" width="12" height="2" rx="1" />
            </svg>
            Choose Signature Image
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => uploadSignatureFile(e.target)}
            />
          </label>
        </div>

        <p
          style={{
            margin: '10px 2px 18px',
            fontSize: '11.5px',
            color: 'rgba(243,238,224,.6)',
          }}
        >
          Upload a clear PNG/JPG photo or scanned image of the signature.
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={() => closeSignatureModal()}
            style={{
              padding: '8px 18px',
              border: '1px solid rgba(255,255,255,.15)',
              background: 'rgba(255,255,255,.06)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12.5px',
              color: 'rgba(255,255,255,.7)',
              fontFamily: 'var(--font-ui)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => saveSignature()}
            style={{
              padding: '8px 22px',
              border: 'none',
              background: 'linear-gradient(135deg,var(--maroon),var(--maroon-2))',
              color: '#fff',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12.5px',
              fontWeight: 700,
              fontFamily: 'var(--font-ui)',
              boxShadow: '0 3px 10px rgba(124,35,51,.4)',
            }}
          >
            Save Signature
          </button>
        </div>
      </div>
    </div>
  );
}
