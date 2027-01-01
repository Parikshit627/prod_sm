import React, { useState, useRef, useImperativeHandle } from 'react';
import Navbar from './components/Navbar';
import { ProgressBar, MilestoneBanner, LockedBanner, AdvancedTriggerBanner } from './components/StatusBanners';
import PerilSelectionSection from './components/PerilSelectionSection';
import Section from './components/Section';
import ChecklistSection from './components/ChecklistSection';
import Manifest from './components/Manifest';
import FooterBar from './components/FooterBar';
import { useSurveyState } from './context/SurveyContext';
import { basicOrder, advancedOrder, advancedFields, getSectionData } from './data/surveyData';
import AssetSupplement from './components/AssetSupplement';
import { ReportPaper } from './components/ReportModal';
import { generateHtmlWithInlineStyles } from '../../helperFunction/htmlDownloader';
import html2canvas from 'html2canvas';
import html2canvasPro from 'html2canvas-pro';
import jsPDF from 'jspdf';
import './index.css';

interface FireFieldSurveyProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
  reportOnly?: boolean;
}

export interface FireFieldSurveyRef {
  waitUntilReady: () => Promise<void>;
  generatePdfBase64: () => Promise<string>;
}

const INTERVIEW_ORDER = ['s2', 's3', 'PERIL_SLOT', 's5', 's6', 's7', 's8', 's9', 's10'];

function BasicAccordion() {
  const state = useSurveyState();
  const { ps01, ps02, answers, interviewMode } = state;

  return (
    <div>
      <PerilSelectionSection />
      {ps01 && (
        interviewMode ? (
          <>
            <div className="accordion-item">
              <div className="documentary-note" style={{ padding: '14px 20px' }}>
                Interview Helper is on — showing only the questions that are naturally answered while
                describing the site, in call order. Documentary sections — Risk Profile, Surveyor's
                Observations, and Checklists — are hidden. Switch off to complete those from the policy file.
              </div>
            </div>
            {INTERVIEW_ORDER.map((secKey, i) => {
              const sec = getSectionData(secKey, ps01, ps02, answers);
              if (!sec) return null;
              return (
                <Section
                  key={secKey}
                  domId={secKey}
                  idxLabel={i + 1}
                  title={sec.title.replace(/^Section\s+\S+\s*[·:]\s*/, '')}
                  fields={sec.fields}
                  badge={`Ask ${i + 1}`}
                  defaultOpen={i === 0}
                />
              );
            })}
          </>
        ) : (
          <>
            {basicOrder.map((secKey, i) => {
              const sec = getSectionData(secKey, ps01, ps02, answers);
              if (!sec) return null;
              return (
                <Section
                  key={secKey}
                  domId={secKey}
                  idxLabel={i + 1}
                  title={sec.title.replace(/^Section\s+\S+\s*[·:]\s*/, '')}
                  fields={sec.fields}
                  defaultOpen={secKey === 's1'}
                />
              );
            })}
            <ChecklistSection idxLabel={basicOrder.length + 1} />
          </>
        )
      )}
    </div>
  );
}

function AdvancedAccordion() {
  return (
    <div>
      {advancedOrder.map((secKey, i) => {
        const sec = advancedFields[secKey];
        if (!sec) return null;
        return (
          <Section
            key={`adv-${secKey}`}
            domId={`adv-${secKey}`}
            idxLabel={String.fromCharCode(65 + i)}
            title={sec.title.replace(/^Section\s+\S+\s*[·:]\s*/, '')}
            fields={sec.fields}
          />
        );
      })}
    </div>
  );
}

const FireFieldSurvey = React.forwardRef<FireFieldSurveyRef, FireFieldSurveyProps>(
  function FireFieldSurvey({ intimationGenId, referenceNo, readOnly, reportOnly = false }, ref) {
  const state = useSurveyState();
  const stateRef = useRef(state);
  stateRef.current = state;
  const reportPaperRef = useRef<HTMLDivElement>(null);
  const locked = !!readOnly || !!state.readOnly;

  useImperativeHandle(
    ref,
    () => ({
      waitUntilReady: async () => {
        for (let attempt = 0; attempt < 80; attempt += 1) {
          const current = stateRef.current;
          if (
            Object.keys(current.answers || {}).length > 0 ||
            current.ps01
          ) {
            await new Promise((resolve) => setTimeout(resolve, 150));
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      },
      generatePdfBase64: async () => {
        const element = reportPaperRef.current;
        if (!element) throw new Error('Fire Field Survey report paper not found');
        if ((window as any).__SM_REPORT_HTML_ONLY_MODE__) {
          const html = await generateHtmlWithInlineStyles(
            element,
            'Field Survey Report',
            {
              pageWidth: '210mm',
              pageHeight: 'auto',
              overflow: 'visible',
              landscape: false,
            },
          );
          return `__SM_HTML__${html}`;
        }
        let canvas: HTMLCanvasElement;
        try {
          canvas = await html2canvas(element, {
            scale: 0.75,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            imageTimeout: 500,
          });
        } catch (firstError: any) {
          canvas = await html2canvasPro(element, {
            scale: 0.75,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            imageTimeout: 500,
          });
        }
        const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
        const marginMm = 8;
        const contentWidthMm = 210 - marginMm * 2;
        const contentHeightMm = 297 - marginMm * 2;
        const pxToMm = contentWidthMm / canvas.width;
        const pageHeightPx = contentHeightMm / pxToMm;
        let offsetY = 0;
        let pageIndex = 0;
        while (offsetY < canvas.height) {
          if (pageIndex > 0) pdf.addPage('a4', 'p');
          const sliceHeight = Math.min(pageHeightPx, canvas.height - offsetY);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = Math.max(1, Math.round(sliceHeight));
          const ctx = sliceCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(
              canvas,
              0,
              offsetY,
              canvas.width,
              sliceHeight,
              0,
              0,
              canvas.width,
              sliceHeight,
            );
          }
          pdf.addImage(
            sliceCanvas.toDataURL('image/jpeg', 0.8),
            'JPEG',
            marginMm,
            marginMm,
            contentWidthMm,
            sliceHeight * pxToMm,
          );
          offsetY += sliceHeight;
          pageIndex += 1;
        }
        return pdf.output('datauristring');
      },
    }),
    [],
  );

  if (reportOnly) {
    return (
      <div className="fire-survey-root" style={{ width: '210mm', background: '#ffffff' }}>
        <div ref={reportPaperRef}>
          <ReportPaper showTimeline={true} inkMode={false} />
        </div>
      </div>
    );
  }

  return (
    <div className="fire-survey-root w-full min-h-full">
      <div
        style={{
          position: 'fixed',
          left: '-20000px',
          top: 0,
          width: '210mm',
          background: '#ffffff',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <div ref={reportPaperRef}>
          <ReportPaper showTimeline={true} inkMode={false} />
        </div>
      </div>
      <Navbar />

      <div className="workspace flex">
        <div className="app flex-1">
          <ProgressBar />
          <MilestoneBanner />

          {locked && (
            <div className="mx-4 my-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
              This Fire field survey is read-only.
            </div>
          )}

          <div style={{ display: state.stage === 'basic' ? 'block' : 'none', pointerEvents: locked ? 'none' : undefined, opacity: locked ? 0.75 : 1 }}>
            <BasicAccordion />
          </div>

          <AdvancedTriggerBanner />

          <div style={{ display: state.stage === 'advanced' ? 'block' : 'none', pointerEvents: locked ? 'none' : undefined, opacity: locked ? 0.75 : 1 }}>
            <AdvancedAccordion />
          </div>

          <div style={{ pointerEvents: locked ? 'none' : undefined, opacity: locked ? 0.75 : 1 }}>
            <AssetSupplement
              intimationGenId={intimationGenId}
              referenceNo={referenceNo}
              readOnly={locked}
            />
          </div>
        </div>

        <Manifest />
      </div>

      <FooterBar />
    </div>
  );
});

export default FireFieldSurvey;

