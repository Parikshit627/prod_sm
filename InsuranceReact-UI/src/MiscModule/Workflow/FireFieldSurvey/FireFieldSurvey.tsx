import React, { useState } from 'react';
import Navbar from './components/Navbar';
import { ProgressBar, MilestoneBanner, LockedBanner, AdvancedTriggerBanner } from './components/StatusBanners';
import PerilSelectionSection from './components/PerilSelectionSection';
import Section from './components/Section';
import ChecklistSection from './components/ChecklistSection';
import Manifest from './components/Manifest';
import FooterBar from './components/FooterBar';
import ReportModal from './components/ReportModal';
import ShareModal from './components/ShareModal';
import { useSurveyState } from './context/SurveyContext';
import { basicOrder, advancedOrder, advancedFields, getSectionData } from './data/surveyData';

interface FireFieldSurveyProps {
  cattleIntimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

// Keep your BasicAccordion and AdvancedAccordion implementations here...

export default function FireFieldSurvey({ cattleIntimationGenId, referenceNo, readOnly }: FireFieldSurveyProps) {
  const state = useSurveyState();
  const [reportOpen, setReportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div className="w-full min-h-full bg-slate-50">
      <Navbar onOpenReport={() => setReportOpen(true)} onOpenShare={() => setShareOpen(true)} />

      <div className="workspace flex">
        <div className="app flex-1">
          <ProgressBar />
          <MilestoneBanner />
          <LockedBanner />

          <div style={{ display: state.stage === 'basic' ? 'block' : 'none' }}>
            <BasicAccordion />
          </div>

          <AdvancedTriggerBanner />

          <div style={{ display: state.stage === 'advanced' ? 'block' : 'none' }}>
            <AdvancedAccordion />
          </div>
        </div>

        <Manifest />
      </div>

      <FooterBar />

      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
      {shareOpen && <ShareModal onClose={() => setShareOpen(false)} />}
    </div>
  );
}