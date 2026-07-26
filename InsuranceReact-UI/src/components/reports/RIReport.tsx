import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Separator } from '../ui/separator';
import {
  Save,
  Download,
  Printer,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Eraser,
  ArrowRight
} from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { surveyWizardService } from '../../services/survey-wizard-service';

interface RIReportProps {
  showToast: (message: string) => void;
  surveyWizardData?: any; // Add the survey wizard data prop
}

interface ReportData {
  licenseNo: string;
  validUpto: string;
  mobile: string;
  email: string;
  companyName: string;
  tagline: string;
  address: string;
  refNo: string;
  date: string;
  insured: string;
  policyNo: string;
  claimNo: string;
  regNo: string;
  chassisNo: string;
  engineNo: string;
  makeModel: string;
  accidentDate: string;
  reinspectPlace: string;
  reinspectDate: string;
  inspectorName: string;
  idvValue: number;
  estimateValue: number;
  assessmentValue: number;
  remarks?: string;
  remarksHtml?: string;
  comments?: string;
}

export function RIReport({ showToast, surveyWizardData }: RIReportProps) {
  const [reportData, setReportData] = useState<ReportData>({
    licenseNo: 'N/A',
    validUpto: 'N/A',
    mobile: '9319710730',
    email: 'claims@allied.org.in',
    companyName: 'Allied Technical Services',
    tagline: 'FIRE | MARINE-CARGO | MOTOR | ENGINEERING | MISCELLANEOUS',
    address: 'E-2/20, Sec-11, Rohini, Delhi - 110085',
    refNo: 'SM0012/ATLS/2025-26/19',
    date: '25-09-2025',
    insured: 'Ms MEHAK KHURANA',
    policyNo: '22300031240161310296',
    claimNo: '2230003125C063020001',
    regNo: 'CH-01BZ-3021',
    chassisNo: 'MEEBBA002KA694826',
    engineNo: 'B4AA400E264064',
    makeModel: 'RXL / KWID',
    accidentDate: '25/07/2025',
    reinspectPlace: 'VILLAGE BUD MAJRA MOHALI',
    reinspectDate: '--',
    inspectorName: 'Rajiv Chauhan',
    idvValue: 550,
    estimateValue: 420,
    assessmentValue: 380
  });

  const [showRichEditor, setShowRichEditor] = useState(true);
  const [comments, setComments] = useState('');
  const [showOverflow, setShowOverflow] = useState(false);
  const [chartInstance, setChartInstance] = useState<any>(null);
  const [barChartInstance, setBarChartInstance] = useState<any>(null);
  const [saveButtonStates, setSaveButtonStates] = useState({
    saveRemarks: false,
    downloadPDF: false,
    print: false
  });

  const editorRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const defaultRemarks = `The above said repaired vehicle was re-inspected by the undersigned for the reference of insurer NATIONAL INSURANCE COMPANY LTD.. Re-inspected the vehicle at Maa Automobiles on 29/07/2025 and found the vehicle repaired. Replacements & the repairing work examined & inspected carefully by us and matched as allowed in my final survey report. During inspection it was observed that all the new parts as allowed in final settlement were replaced with labour work done satisfactorily.

Photographs of replaced vehicle parts during reinspection are enclosed herewith.

Major Panels : Checked & Found in order.
Minor Repairs : Checked & Found in order.

Small numbers assemblies of the vehicle identification noted as Chassis No. : 187202112218146 & Engine No. : 2112217064

Side value was verified and was found in order. The same was instructed to be destroyed and produce the scrap of the same`;

  // Populate data from surveyWizardData when it's available
  useEffect(() => {
    console.log('[RIReport] surveyWizardData received:', surveyWizardData);
    
    if (surveyWizardData) {
   
      // Populate reportData from API data
      setReportData(prevData => ({
        ...prevData,
        licenseNo: surveyWizardData.companySignDetails?.licenseNumber || 'N/A',
        validUpto: surveyWizardData.vehicleForm?.permitValidity || 'N/A',
        refNo: surveyWizardData.userSurveyorBasicDetails?.referenceNo || surveyWizardData.policyForm?.otherRefNo || prevData.refNo,
        insured: surveyWizardData.userSurveyorBasicDetails?.insuredName || surveyWizardData.policyForm?.insuredName || prevData.insured,
        policyNo: surveyWizardData.userSurveyorBasicDetails?.policyNo || surveyWizardData.policyForm?.policyNo || prevData.policyNo,
        claimNo: surveyWizardData.userSurveyorBasicDetails?.claimNo || surveyWizardData.policyForm?.claimNo || prevData.claimNo,
        regNo: surveyWizardData.userSurveyorBasicDetails?.asset || surveyWizardData.vehicleForm?.regNo || prevData.regNo,
        chassisNo: surveyWizardData.vehicleForm?.chassisNo || prevData.chassisNo,
        engineNo: surveyWizardData.vehicleForm?.motorNo || prevData.engineNo,
        makeModel: `${surveyWizardData.vehicleForm?.makeVariant || ''} / ${surveyWizardData.vehicleForm?.model || ''}`.trim() || prevData.makeModel,
        accidentDate: surveyWizardData.userSurveyorBasicDetails?.dateOfloss || surveyWizardData.lossDetailsForm?.dateOfLoss || prevData.accidentDate,
        reinspectPlace: surveyWizardData.lossDetailsForm?.address || surveyWizardData.lossDetailsForm?.location || prevData.reinspectPlace,
        date: new Date().toLocaleDateString('en-GB'),
        // Keep other fields as they are or set from API if available
        inspectorName: surveyWizardData.companySignDetails?.fullName || prevData.inspectorName,
      }));

      // Update editor content with populated data
      if (surveyWizardData.userSurveyorBasicDetails?.insurerName && editorRef.current) {
        const workshop = surveyWizardData.lossDetailsForm?.workshop || 'workshop';
        const insurer = surveyWizardData.userSurveyorBasicDetails?.insurerName || 'insurer';
        const dateOfIntimation = surveyWizardData.userSurveyorBasicDetails?.dateOfIntimation 
          ? new Date(surveyWizardData.userSurveyorBasicDetails.dateOfIntimation).toLocaleDateString('en-GB')
          : 'date';
        
        const formattedContent = `The above said repaired vehicle was re-inspected by the undersigned for the reference of insurer <b>${insurer}</b>. Re-inspected the vehicle at <b>${workshop}</b> on <b>${dateOfIntimation}</b> and found the vehicle repaired. Replacements & the repairing work examined & inspected carefully by us and matched as allowed in my final survey report. During inspection it was observed that all the new parts as allowed in final settlement were replaced with labour work done satisfactorily.

Photographs of replaced vehicle parts during reinspection are enclosed herewith.

Major Panels : Checked & Found in order.
Minor Repairs : Checked & Found in order.

Small numbers assemblies of the vehicle identification noted as Chassis No. : <b>${surveyWizardData.vehicleForm?.chassisNo || 'N/A'}</b> & Engine No. : <b>${surveyWizardData.vehicleForm?.motorNo || 'N/A'}</b>

Side value was verified and was found in order. The same was instructed to be destroyed and produce the scrap of the same.`;
        
        editorRef.current.innerHTML = formattedContent;
      }
    }
  }, [surveyWizardData]);

  // Initialize chart
  useEffect(() => {
    const loadChartJS = async () => {
      // @ts-ignore
      if (typeof window !== 'undefined' && window.Chart) {
        createChart();
      } else {
        // Load Chart.js if not already loaded
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = () => createChart();
        document.head.appendChild(script);
      }
    };

    loadChartJS();

    // Set default content
    if (editorRef.current) {
      editorRef.current.innerText = defaultRemarks;
    }

    // Set up overflow detection
    const checkOverflow = () => {
      if (sheetRef.current && editorRef.current) {
        const mmToPx = (mm: number) => (mm * 96) / 25.4;
        const pageMarginMm = 8;
        const printableHeightMm = 297 - (pageMarginMm * 2);
        const printablePx = mmToPx(printableHeightMm);

        const contentHeightPx = sheetRef.current.scrollHeight;
        const editorOverflow = editorRef.current.scrollHeight > editorRef.current.clientHeight + 2;
        const overflowing = contentHeightPx > printablePx + 2;

        setShowOverflow(overflowing || editorOverflow);
      }
    };

    const timeoutId = setTimeout(checkOverflow, 500);
    window.addEventListener('resize', checkOverflow);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkOverflow);
      if (chartInstance) {
        chartInstance.destroy();
      }
      if (barChartInstance) {
        barChartInstance.destroy();
      }
    };
  }, []);

  const createChart = () => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        // @ts-ignore
        const Chart = window.Chart;
        if (Chart) {
          if (chartInstance) {
            chartInstance.destroy();
          }

          const newChart = new Chart(ctx, {
            type: 'pie',
            data: {
              labels: ['IDV', 'Estimate', 'Assessment'],
              datasets: [{
                data: [reportData.idvValue, reportData.estimateValue, reportData.assessmentValue],
                backgroundColor: [
                  'rgba(54,162,235,0.85)',
                  'rgba(255,206,86,0.85)',
                  'rgba(75,192,192,0.85)'
                ],
                borderColor: [
                  'rgba(54,162,235,1)',
                  'rgba(255,206,86,1)',
                  'rgba(75,192,192,1)'
                ],
                borderWidth: 1
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom' as const
                }
              }
            }
          });

          setChartInstance(newChart);

          // Create bar chart
          if (barChartRef.current) {
            const barCtx = barChartRef.current.getContext('2d');
            if (barCtx) {
              if (barChartInstance) {
                barChartInstance.destroy();
              }

              const newBarChart = new Chart(barCtx, {
                type: 'bar',
                data: {
                  labels: ['IDV', 'Estimate', 'Assessment'],
                  datasets: [{
                    data: [reportData.idvValue, reportData.estimateValue, reportData.assessmentValue],
                    backgroundColor: [
                      'rgba(54,162,235,0.85)',
                      'rgba(255,206,86,0.85)',
                      'rgba(75,192,192,0.85)'
                    ],
                    borderColor: [
                      'rgba(54,162,235,1)',
                      'rgba(255,206,86,1)',
                      'rgba(75,192,192,1)'
                    ],
                    borderWidth: 1
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true
                    }
                  },
                  plugins: {
                    legend: {
                      display: false
                    }
                  }
                }
              });

              setBarChartInstance(newBarChart);
            }
          }
        }
      }
    }
  };

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    executeCommand('fontName', e.target.value);
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    executeCommand('fontSize', e.target.value);
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    executeCommand('foreColor', e.target.value);
  };

  const clearFormatting = () => {
    if (editorRef.current) {
      document.execCommand('removeFormat', false, null);
      const text = editorRef.current.innerText;
      editorRef.current.innerText = text;
      editorRef.current.focus();
    }
  };

  const handleSave = () => {
    setSaveButtonStates(prev => ({ ...prev, saveRemarks: true }));
    setTimeout(() => setSaveButtonStates(prev => ({ ...prev, saveRemarks: false })), 2000);

    if (editorRef.current) {
      const updatedData = {
        ...reportData,
        remarksHtml: editorRef.current.innerHTML,
        remarks: editorRef.current.innerText,
        comments
      };
      setReportData(updatedData);
      showToast('Remarks and comments saved successfully!');
      console.log('Saved data:', updatedData);
    }
  };

  const handlePrint = () => {
    setSaveButtonStates(prev => ({ ...prev, print: true }));
    setTimeout(() => setSaveButtonStates(prev => ({ ...prev, print: false })), 2000);

    window.print();
  };

  const handleDownloadPDF = async () => {
    console.log('[RIReport] handleDownloadPDF called');
    setSaveButtonStates(prev => ({ ...prev, downloadPDF: true }));

    try {
      if (sheetRef.current) {
        console.log('[RIReport] Generating PDF from sheet element...');
        const prevBg = sheetRef.current.style.background;
        sheetRef.current.style.background = '#fff';

        const canvas = await html2canvas(sheetRef.current, {
          scale: 3,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          windowWidth: sheetRef.current.scrollWidth,
          windowHeight: sheetRef.current.scrollHeight,
          scrollX: 0,
          scrollY: -window.scrollY
        });

        console.log('[RIReport] Canvas generated, creating PDF...');
        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdf = new jsPDF({ unit: 'mm', format: 'a4' });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * pageWidth) / canvas.width;

        let heightLeft = imgHeight;
        let position = 0;

        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;

        // Add remaining pages if content overflows
        while (heightLeft > 0) {
          pdf.addPage();
          position = heightLeft - imgHeight;
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
          heightLeft -= pageHeight;
        }

        // Save PDF to local file system
        const fileName = (reportData.refNo || 'RI-REPORT').replace(/\s+/g, '_') + '.pdf';
        console.log('[RIReport] Saving PDF as:', fileName);
        pdf.save(fileName);

        // Upload PDF to DMS
        console.log('[RIReport] Converting PDF to blob for DMS upload...');
        const pdfBlob = pdf.output('blob');
        console.log('[RIReport] PDF Blob created, size:', pdfBlob.size, 'bytes');

        console.log('[RIReport] Uploading PDF to DMS...');
        const dmsResponse = await surveyWizardService.alfrescoDmsInsert(pdfBlob);
        console.log('[RIReport] ✅ PDF uploaded to DMS successfully!');
        console.log('[RIReport] 📄 Document UUID:', dmsResponse.docUUID);

        sheetRef.current.style.background = prevBg;
        showToast(`PDF downloaded and uploaded to DMS! UUID: ${dmsResponse.docUUID}`);
      }
    } catch (error) {
      console.error('[RIReport] ❌ PDF generation or DMS upload failed:', error);
      showToast('PDF generation or DMS upload failed. Please try again.');
    } finally {
      setTimeout(() => setSaveButtonStates(prev => ({ ...prev, downloadPDF: false })), 2000);
    }
  };

  return (
    <div
      className="ri-report-container"
      style={{
        fontFamily: '"Times New Roman", Times, serif',
        background: 'var(--page-bg, #f0f0f0)',
        color: 'var(--text-color, #0b1220)',
        minHeight: '100vh',
        padding: '14px'
      }}>
      <div style={{ maxWidth: '980px', margin: '0 auto', padding: '0 12px' }}>
        {/* Header Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700' }}>RI-REPORT Editor</div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '12px', color: 'var(--muted, #6b7280)' }}>
              <input
                type="checkbox"
                checked={showRichEditor}
                onChange={(e) => setShowRichEditor(e.target.checked)}
              /> Show Editor Tools (toggle)
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', justifyContent: 'center' }}>
          {/* A4 Sheet Container - Multiple Pages Supported */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <article
              ref={sheetRef}
              style={{
                width: '210mm',
                minHeight: '297mm',
                background: 'var(--content-bg, #fff)',
                padding: '6mm 12mm 14mm 12mm',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                position: 'relative',
                border: '1px solid rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                flexShrink: 0,
                pageBreakAfter: 'always'
              }}
              className="ri-report-pages"
            >
              {/* Header Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px', fontSize: '10pt', gap: '6mm' }}>
                <div style={{ width: '48%', display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                  <div style={{ color: 'var(--text-color, #0b1220)' }}>License No.: <strong style={{ color: 'var(--text-color, #0b1220)' }}>{reportData.licenseNo}</strong></div>
                  <div style={{ color: 'var(--text-color, #0b1220)' }}>Valid Upto: <strong style={{ color: 'var(--text-color, #0b1220)' }}>{reportData.validUpto}</strong></div>
                </div>

                <div style={{ width: '48%', display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'right' }}>
                  <div style={{ color: 'var(--text-color, #0b1220)' }}>Mob. No.: <strong style={{ color: 'var(--text-color, #0b1220)' }}>{reportData.mobile}</strong></div>
                  <div style={{ color: 'var(--text-color, #0b1220)' }}>Email: <strong style={{ color: 'var(--text-color, #0b1220)' }}>{reportData.email}</strong></div>
                </div>
              </div>

              {/* Letterhead */}
              <header style={{ textAlign: 'center', margin: '2px 0 4px 0', lineHeight: '1.02' }}>
                <div style={{ fontWeight: '700', fontSize: '15pt', letterSpacing: '0.2px' }}>
                  {reportData.companyName}
                </div>
                <div style={{ fontSize: '9pt', color: 'var(--text-color, #0b1220)', marginTop: '2px' }}>
                  {reportData.tagline}
                </div>
                <div style={{ fontSize: '8.75pt', color: 'var(--text-color, #0b1220)', marginTop: '2px' }}>
                  {reportData.address}
                </div>
              </header>

              <hr style={{ border: 'none', borderTop: '1px solid var(--rule-color, #111827)', margin: '4px 0' }} />

              {/* Meta */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10pt', marginBottom: '4px' }}>
                <div>Ref No. : <span>{reportData.refNo}</span></div>
                <div>Date : <span>{reportData.date}</span></div>
              </div>

              <h1 style={{ textAlign: 'center', fontWeight: '700', textDecoration: 'underline', fontSize: '13pt', marginBottom: '2mm' }}>
                RI-REPORT
              </h1>

              {/* Details Container */}
              <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8mm', marginBottom: '6mm', fontSize: '10.25pt' }}>
                <div>
                  <div style={{ marginBottom: '2mm' }}>
                    <h4 style={{ margin: '2mm 0', fontSize: '11pt', textDecoration: 'underline' }}>Policy Details:</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '28mm 1fr', gap: '6px 6px', alignItems: 'start' }}>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Insured</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.insured}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Policy No.</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.policyNo}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Claim No.</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.claimNo}</div>
                    </div>
                  </div>

                  <div>
                    <h4 style={{ margin: '2mm 0', fontSize: '11pt', textDecoration: 'underline' }}>Other Details:</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '28mm 1fr', gap: '6px 6px', alignItems: 'start' }}>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>DOA</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.accidentDate}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Place of RI</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.reinspectPlace}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Date of RI</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.reinspectDate}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <div>
                    <h4 style={{ margin: '2mm 0', fontSize: '11pt', textDecoration: 'underline' }}>Vehicle Details:</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '28mm 1fr', gap: '6px 6px', alignItems: 'start' }}>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Reg. No.</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.regNo}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Chassis</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.chassisNo}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Eng./Motor</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.engineNo}</div>
                      <div style={{ color: 'var(--text-color, #0b1220)', fontWeight: '600', fontSize: '10pt' }}>Make</div>
                      <div style={{ fontSize: '10pt', color: 'var(--text-color, #0b1220)' }}>{reportData.makeModel}</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Rich Editor Section */}
              <section
                style={{
                  marginTop: '4mm',
                  borderTop: '1px solid var(--border-color, #d1d5db)',
                  paddingTop: '6px',
                  display: showRichEditor ? 'block' : 'none'
                }}
              >
                <h4 style={{ margin: '2mm 0', fontSize: '11pt', textDecoration: 'underline' }}>
                  Inspector's Observations / Remarks:
                </h4>

                {/* Toolbar */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '6px' }}>
                  <select
                    onChange={handleFontChange}
                    defaultValue="Times New Roman"
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                  >
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                  </select>

                  <select
                    onChange={handleFontSizeChange}
                    defaultValue="3"
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                  >
                    <option value="1">8pt</option>
                    <option value="2">10pt</option>
                    <option value="3">12pt</option>
                    <option value="4">14pt</option>
                    <option value="5">18pt</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => executeCommand('bold')}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Bold"
                  >
                    <Bold size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => executeCommand('italic')}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Italic"
                  >
                    <Italic size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => executeCommand('underline')}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Underline"
                  >
                    <Underline size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => executeCommand('insertUnorderedList')}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Bullet List"
                  >
                    <List size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => executeCommand('insertOrderedList')}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Numbered List"
                  >
                    <ListOrdered size={14} />
                  </button>

                  <input
                    type="color"
                    onChange={handleColorChange}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', width: '40px', height: '32px' }}
                    title="Text Color"
                    defaultValue="#000000"
                  />
                  <button
                    type="button"
                    onClick={clearFormatting}
                    style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', padding: '6px', borderRadius: '6px', cursor: 'pointer', fontSize: '10pt' }}
                    title="Clear Formatting"
                  >
                    <Eraser size={14} />
                  </button>
                </div>

                {/* Editor */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning={true}
                  style={{
                    minHeight: '70mm',
                    border: '1px solid var(--border-color, #d1d5db)',
                    padding: '10px',
                    borderRadius: '6px',
                    overflow: 'auto',
                    fontSize: '10.25pt',
                    lineHeight: '1.35',
                    background: 'var(--content-bg, #fff)',
                    outline: 'none'
                  }}
                  onInput={() => {
                    // Handle content changes if needed
                  }}
                />
              </section>

              {/* Signature Section */}
              <section style={{ marginTop: '8mm', borderTop: '1px dashed var(--border-color, #d1d5db)', paddingTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '6px', fontSize: '10pt' }}>With Regards</div>
                    <div style={{ fontSize: '10pt', lineHeight: '1.4' }}>
                      <div>{reportData.inspectorName}</div>
                      <div>9837575722</div>
                      <div>SLA-72735</div>
                      <div style={{ color: 'var(--muted, #6b7280)', fontStyle: 'italic', marginTop: '4px', fontSize: '9pt' }}>
                        For ABC Insurance surveyors and loss assessor
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', minWidth: '50mm' }}>
                    <div style={{ height: '15mm', border: '1px solid var(--border-color, #d1d5db)', borderRadius: '4px', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--muted, #f8fafc)' }}>
                      <span style={{ color: 'var(--muted, #6b7280)', fontStyle: 'italic', fontSize: '9pt' }}>
                        Signature will be loaded from API
                      </span>
                    </div>
                    <div style={{ fontSize: '9pt', color: 'var(--text-color, #0b1220)' }}>Surveyor Signature</div>
                  </div>
                </div>
              </section>
            </article>
          </div>

          {/* Right Sidebar */}
          <aside style={{ width: '64mm', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Comments */}
            <Card style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', borderRadius: '6px', padding: '8px', boxShadow: '0 6px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ fontWeight: '700', textAlign: 'center', marginBottom: '6px', fontSize: '10.25pt' }}>
                Comments
              </div>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={5}
                style={{
                  width: '100%',
                  padding: '6px',
                  border: '1px solid var(--border-color, #d1d5db)',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-family, "Times New Roman", Times, serif)',
                  fontSize: '10pt',
                  resize: 'vertical',
                  background: 'var(--content-bg, #fff)',
                  height: '120px'
                }}
              />
            </Card>

            {/* Value Comparison Chart */}
            <Card style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', borderRadius: '6px', padding: '8px', boxShadow: '0 6px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ fontWeight: '700', textAlign: 'center', marginBottom: '6px', fontSize: '10.25pt' }}>
                Value Comparison (₹ in Thousands)
              </div>
              <div style={{ height: '140px' }}>
                <canvas ref={chartRef} style={{ width: '100%', height: '140px' }} />
              </div>

              <div style={{ marginTop: '8px', fontSize: '10pt', color: 'var(--text-color, #0b1220)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted var(--border-color, #d1d5db)', paddingBottom: '4px' }}>
                  <div>IDV</div><div>₹ {reportData.idvValue.toLocaleString()}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted var(--border-color, #d1d5db)', paddingBottom: '4px' }}>
                  <div>Estimate</div><div>₹ {reportData.estimateValue.toLocaleString()}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dotted var(--border-color, #d1d5db)', paddingBottom: '4px' }}>
                  <div>Assessment</div><div>₹ {reportData.assessmentValue.toLocaleString()}</div>
                </div>
              </div>
            </Card>

            {/* Bar Chart Section */}
            <Card style={{ background: 'var(--content-bg, #fff)', border: '1px solid var(--border-color, #d1d5db)', borderRadius: '6px', padding: '8px', boxShadow: '0 6px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ fontWeight: '700', textAlign: 'center', marginBottom: '6px', fontSize: '10.25pt' }}>
                Value Comparison (Bar Chart)
              </div>
              <div style={{ height: '140px' }}>
                <canvas ref={barChartRef} style={{ width: '100%', height: '140px' }} />
              </div>
            </Card>
          </aside>
        </div>

        {/* Pointer Area and Overflow Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '10px', maxWidth: '980px', marginLeft: 'auto', marginRight: 'auto' }}>
          <div style={{ fontSize: '13px', color: 'var(--muted, #6b7280)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent, #0b5ed7)', display: 'inline-block' }}></span>
            A4 — 8.27" × 11.69" (210 × 297 mm)
          </div>
        </div>

        {/* Controls */}
        <div style={{ maxWidth: '980px', margin: '16px auto 48px auto', padding: '12px', display: 'flex', justifyContent: 'center', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            onClick={handleSave}
            className={`transition-colors duration-200 ${saveButtonStates.saveRemarks
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px' }}
          >
            <Save size={16} /> {saveButtonStates.saveRemarks ? 'Saved!' : 'Save Remarks'}
          </Button>
          <Button
            onClick={handleDownloadPDF}
            className={`transition-colors duration-200 ${saveButtonStates.downloadPDF
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px' }}
          >
            <Download size={16} /> {saveButtonStates.downloadPDF ? 'Downloaded!' : 'Download PDF'}
          </Button>
          <Button
            onClick={handlePrint}
            className={`transition-colors duration-200 ${saveButtonStates.print
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px' }}
          >
            <Printer size={16} /> {saveButtonStates.print ? 'Printed!' : 'Print'}
          </Button>
        </div>
      </div>

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          /* Page break styling for overflow content */
          .ri-report-pages {
            page-break-inside: auto;
          }
          
          .ri-report-pages > * {
            page-break-inside: avoid;
          }
          
          /* Ensure content flows naturally */
          .ri-report-pages section {
            page-break-inside: avoid;
          }
          
          @media print {
            @page {
              size: A4;
              margin: 8mm;
            }
            
            html, body {
              background: #fff !important;
              margin: 0;
              padding: 0;
            }
            
            .ri-report-container {
              max-width: 210mm !important;
              margin: 0 !important;
            }
            
            .ri-report-pages {
              height: auto !important;
              min-height: auto !important;
              page-break-inside: auto !important;
              page-break-after: auto !important;
            }
            
            .controls,
            .pointer-area,
            .sidebar,
            aside {
              display: none !important;
            }
            
            .toolbar {
              display: none !important;
            }
            
            [contenteditable] {
              min-height: auto !important;
              border: 1px solid #000 !important;
            }
            
            /* Force page breaks when needed */
            .ri-report-pages section {
              page-break-inside: avoid;
            }
          }
        `
      }} />
    </div>
  );
}

// Extend window interface for external libraries
declare global {
  interface Window {
    Chart: any;
    html2canvas: any;
    jspdf: any;
  }
}