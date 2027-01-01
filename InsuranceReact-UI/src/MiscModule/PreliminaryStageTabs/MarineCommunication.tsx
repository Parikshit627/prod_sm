/**
 * Marine Communication Page Component
 *
 * Contains:
 * - PRESERVATION OF RIGHT OF RECOVERY
 * - SEGREGATION & EFFORT OF LOSS MINIMISATION
 * - PROXIMATE CAUSE following "Utmost Good Faith"
 * - LOR (List of Requirements)
 * - Circumstances of the Loss
 * - Signature block
 */

import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { Plus, Minus } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../api-constants/baseUrls';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';

interface MarineCommunicationPageProps {
    fieldData: Record<string, string>;
    currentFocusedElement: HTMLElement | null;
    onFocus: (element: HTMLElement) => void;
    onFieldChange: (fieldId: string, value: string) => void;
    onFormatUpdate: () => void;
    surveyorName: string;
    signatureBase64?: string;
    readOnly?: boolean;
}

interface LorRequirement {
    left: string;
    right: string;
}

export interface MarineCommunicationFormData {
    lorRequirements: LorRequirement[];
    lorRemark: string;
    communicationInsurer: string;
    preservationContent: string;
    preservationRemark: string;
    segregationContent: string;
    segregationSteps: string;
    proximateCause: string;
}

export interface MarineCommunicationPageRef {
    getFormData: () => MarineCommunicationFormData;
    setFormData: (data: MarineCommunicationFormData) => void;
    clearFormData: () => void;
    generatePdfBase64: () => Promise<string>;
}

const defaultLorRequirements: LorRequirement[] = [
    { left: "Complete Policy with Annex.", right: "BOL/GR/CN Etc: Carrier details (All)" },
    { left: "Claim-form: Duly filled & signed", right: "Vehicle details: RC/Permit/Fitness Etc." },
    { left: "Declaration details. Risk commencement", right: "Driver details: D/L & Statement about loss" },
    { left: "Actual Invoice/Bill with packing details", right: "Probable cause of loss in written." },
    { left: "Claim Bill beyond the admissibility", right: "Other claim related documents. (PDI)" },
];


const MarineCommunication = forwardRef<MarineCommunicationPageRef, MarineCommunicationPageProps>(({
    fieldData,
    onFocus,
    onFieldChange,
    onFormatUpdate,
    surveyorName,
    signatureBase64,
    readOnly = false,
}, ref) => {

    const [lorRequirements, setLorRequirements] = useState<LorRequirement[]>(defaultLorRequirements);

    const lorRemarkRef = useRef<HTMLSpanElement>(null);
    const circumstancesRef = useRef<HTMLDivElement>(null);
    const preservationContentRef = useRef<HTMLParagraphElement>(null);
    const preservationRemarkRef = useRef<HTMLParagraphElement>(null);
    const segregationContentRef = useRef<HTMLParagraphElement>(null);
    const segregationStepsRef = useRef<HTMLDivElement>(null);
    const proximateCauseRef = useRef<HTMLParagraphElement>(null);
    const nonMotorType = useSelector(
        (state: any) => state.miscIntimation.nonMotorType
    );
    const fullName = localStorage.getItem('fullName') || '';
    const getSection = (
        html: string,
        startMarker: string,
        endMarker?: string
    ) => {
        const start = html.indexOf(startMarker);

        if (start === -1) return '';

        const contentStart = start + startMarker.length;

        const end = endMarker
            ? html.indexOf(endMarker, contentStart)
            : html.length;

        return html.substring(contentStart, end).trim();
    };

    useImperativeHandle(ref, () => ({
        generatePdfBase64: async () => {
            console.log('[MarineCommunication] === PDF GENERATION START (Safe Clone) ===');

            const container = document.querySelector('[data-tab="marine-communication"]');
            if (!container) {
                throw new Error("Marine Communication container not found");
            }

            // Create A4 wrapper with 17mm margins for the content
            const wrapper = document.createElement("div");
            wrapper.style.position = "fixed";
            wrapper.style.top = "-10000px";
            wrapper.style.left = "-10000px";
            wrapper.style.width = "210mm";
            wrapper.style.height = "297mm";
            wrapper.style.backgroundColor = "#ffffff";
            wrapper.style.display = "flex";
            wrapper.style.justifyContent = "center";
            wrapper.style.alignItems = "flex-start";
            wrapper.style.boxSizing = "border-box";
            wrapper.style.overflow = "hidden";

            // Clone container off-screen
            const clone = container.cloneNode(true) as HTMLElement;
            clone.style.position = "static";
            clone.style.width = "176mm";
            clone.style.height = "100%";
            clone.style.backgroundColor = "transparent";

            wrapper.appendChild(clone);
            document.body.appendChild(wrapper);

            try {
                const result = await generatePdfFromElement({
                    element: wrapper,
                    scale: 2,
                    quality: 0.95,
                    margins: { top: 0, right: 0, bottom: 0, left: 0 },
                    orientation: 'p',
                    format: 'a4',
                    enableLogging: true,
                    logPrefix: '[MarineCommunication]',
                    fitToWidth: true
                });

                console.log('[MarineCommunication] Result:', {
                    fileSizeKB: result.fileSizeKB,
                    fileSizeMB: result.fileSizeMB,
                    pageCount: result.pageCount
                });

                return result.base64;
            } finally {
                document.body.removeChild(wrapper);
            }
        },
        getFormData: () => ({
            lorRequirements,
            lorRemark: lorRemarkRef.current?.innerHTML || '',
            communicationInsurer: circumstancesRef.current?.innerHTML || '',
            preservationContent: preservationContentRef.current?.innerHTML || '',
            preservationRemark: preservationRemarkRef.current?.innerHTML || '',
            segregationContent: segregationContentRef.current?.innerHTML || '',
            segregationSteps: segregationStepsRef.current?.innerHTML || '',
            proximateCause: proximateCauseRef.current?.innerHTML || '',
        }),
        //kishore start 17-12-2026\
        setFormData: (data: MarineCommunicationFormData) => {
            if (data.lorRequirements?.length) {
                setLorRequirements(data.lorRequirements);
            }
            if (lorRemarkRef.current && data.lorRemark?.trim()) {
                lorRemarkRef.current.innerHTML = data.lorRemark;
                onFieldChange('lor-remark', data.lorRemark);
            }
            if (circumstancesRef.current && data.communicationInsurer?.trim()) {
                circumstancesRef.current.innerHTML = data.communicationInsurer;
                onFieldChange('communication-insurer', data.communicationInsurer);
            }
            if (preservationContentRef.current && data.preservationContent?.trim()) {
                preservationContentRef.current.innerHTML = data.preservationContent;
                onFieldChange('preservation-content', data.preservationContent);
            }
            if (preservationRemarkRef.current && data.preservationRemark?.trim()) {
                preservationRemarkRef.current.innerHTML = data.preservationRemark;
                onFieldChange('preservation-remark', data.preservationRemark);
            }
            if (segregationContentRef.current && data.segregationContent?.trim()) {
                segregationContentRef.current.innerHTML = data.segregationContent;
                onFieldChange('segregation-content', data.segregationContent);
            }
            if (segregationStepsRef.current && data.segregationSteps?.trim()) {
                segregationStepsRef.current.innerHTML = data.segregationSteps;
                onFieldChange('segregation-steps', data.segregationSteps);
            }
            if (proximateCauseRef.current && data.proximateCause?.trim()) {
                proximateCauseRef.current.innerHTML = data.proximateCause;
                onFieldChange('proximate-cause', data.proximateCause);
            }
        },
        //kishore end 17-12-2026
        clearFormData: () => {
            setLorRequirements(defaultLorRequirements);
            if (lorRemarkRef.current) { lorRemarkRef.current.innerHTML = defaultLorRemark; onFieldChange('lor-remark', defaultLorRemark); }
            if (circumstancesRef.current) { circumstancesRef.current.innerHTML = defaultCircumstancesOfLoss; onFieldChange('circumstances-of-loss', defaultCircumstancesOfLoss); }
            if (preservationContentRef.current) { preservationContentRef.current.innerHTML = defaultPreservationContent; onFieldChange('preservation-content', defaultPreservationContent); }
            if (preservationRemarkRef.current) { preservationRemarkRef.current.innerHTML = defaultPreservationRemark; onFieldChange('preservation-remark', defaultPreservationRemark); }
            if (segregationContentRef.current) { segregationContentRef.current.innerHTML = defaultSegregationContent; onFieldChange('segregation-content', defaultSegregationContent); }
            if (segregationStepsRef.current) { segregationStepsRef.current.innerHTML = defaultSegregationSteps; onFieldChange('segregation-steps', defaultSegregationSteps); }
            if (proximateCauseRef.current) { proximateCauseRef.current.innerHTML = defaultProximateCause; onFieldChange('proximate-cause', defaultProximateCause); }
        }
    }), [lorRequirements, onFieldChange]);

    const fetchCommunicationByType = async () => {
        console.log("🔥 fetchCommunicationByType called");

        try {

            const response = await axios.get(
                `${API_BASE_URL}/cattle/getCommunicationByType`,
                {
                    params: { nonMotorType }
                }
            );

            const html =
                response.data?.data?.htmlBody;

            if (!html) return;
            console.log("HTML BODY:", html);
            const preservationContent = getSection(
                html,
                '<strong>PRESERVATION-CONTENT:</strong>',
                '<strong>PRESERVATION-REMARK:</strong>'
            );

            onFieldChange('preservation-content', preservationContent);
            console.log("preservationContent:", preservationContent);
            if (preservationContentRef.current) {
                preservationContentRef.current.innerHTML = preservationContent;
            }

            const preservationRemark = getSection(
                html,
                '<strong>PRESERVATION-REMARK:</strong>',
                '<strong>SEGREGATION-CONTENT:</strong>'
            );

            onFieldChange('preservation-remark', preservationRemark);

            if (preservationRemarkRef.current) {
                preservationRemarkRef.current.innerHTML = preservationRemark;
            }

            const segregationContent = getSection(
                html,
                '<strong>SEGREGATION-CONTENT:</strong>',
                '<strong>SEGREGATION-STEPS:</strong>'
            );

            onFieldChange('segregation-content', segregationContent);

            if (segregationContentRef.current) {
                segregationContentRef.current.innerHTML = segregationContent;
            }

            const segregationSteps = getSection(
                html,
                '<strong>SEGREGATION-STEPS:</strong>',
                '<strong>PROXIMATE-CAUSE:</strong>'
            );

            onFieldChange('segregation-steps', segregationSteps);

            if (segregationStepsRef.current) {
                segregationStepsRef.current.innerHTML = segregationSteps;
            }

            const proximateCause = getSection(
                html,
                '<strong>PROXIMATE-CAUSE:</strong>',
                '<strong>LOR-REQUIREMENTS:</strong>'
            );

            onFieldChange('proximate-cause', proximateCause);

            if (proximateCauseRef.current) {
                proximateCauseRef.current.innerHTML = proximateCause;
            }

            const lorRemark = getSection(
                html,
                '<strong>LOR-REMARK:</strong>',
                '<strong>COMMUNICATION-INSURER:</strong>'
            );

            onFieldChange('lor-remark', lorRemark);

            if (lorRemarkRef.current) {
                lorRemarkRef.current.innerHTML = lorRemark;
            }

            const communicationInsurer = getSection(
                html,
                '<strong>COMMUNICATION-INSURER:</strong>'
            );

            onFieldChange('circumstances-of-loss', communicationInsurer);

            if (circumstancesRef.current) {
                circumstancesRef.current.innerHTML = communicationInsurer;
            }

        } catch (error) {
            console.error(error);
        }
    };
    const addLorRow = () => {
        setLorRequirements([...lorRequirements, { left: "", right: "" }]);
    };

    const removeLorRow = () => {
        if (lorRequirements.length > 1) {
            setLorRequirements(lorRequirements.slice(0, -1));
        }
    };

    const updateLorCell = (index: number, field: 'left' | 'right', value: string) => {
        const updated = [...lorRequirements];
        updated[index][field] = value;
        setLorRequirements(updated);
    };

    const editableClass = "outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]";
    const baseFont: React.CSSProperties = { fontFamily: 'Times New Roman, serif', fontSize: '11pt' };

    useEffect(() => {
        console.log("🔥 nonMotorType =", nonMotorType);
        if (!nonMotorType) return;

        fetchCommunicationByType();

    }, [nonMotorType]);
    return (
        <div className="w-full h-full" data-tab="marine-communication">
            <div className="w-full h-full flex flex-col bg-white relative overflow-hidden" style={baseFont}>

                {/* ── PRESERVATION OF RIGHT OF RECOVERY ── */}
                <div className="border border-black mt-2">
                    {/* Header row */}
                    <div className="px-2 py-0.5" style={{ borderBottom: '1px solid black' }}>
                        <span style={{ fontWeight: 'bold', fontFamily: 'Times New Roman, serif', fontSize: '11pt',color:'#1F3A5F' }}>
                          5.  PRESERVATION OF RIGHT OF RECOVERY:
                        </span>{' '}
                        <i>(Suggested)</i>
                    </div>
                    {/* Body */}
                    <div className="px-1 py-1" style={{ textAlign: 'justify', lineHeight: '1.25' }}>
                        <p
                            contentEditable={!readOnly}
                            suppressContentEditableWarning
                            ref={preservationContentRef}
                            onFocus={(e) => onFocus(e.target as HTMLElement)}
                            onBlur={(e) => onFieldChange('preservation-content', e.currentTarget.innerHTML || '')}
                            onInput={onFormatUpdate}
                            className={editableClass}
                            style={{ margin: 0, ...baseFont }}
                            dangerouslySetInnerHTML={{ __html: fieldData['preservation-content'] || '' }}

                        />
                    </div>
                    {/* Remark row */}
                    <div className="px-2 py-0.5" style={{ borderTop: '1px solid black', backgroundColor: '#f5f5f5' }}>
                        <p
                            contentEditable={!readOnly}
                            suppressContentEditableWarning
                            ref={preservationRemarkRef}
                            onFocus={(e) => onFocus(e.target as HTMLElement)}
                            onBlur={(e) => onFieldChange('preservation-remark', e.currentTarget.innerHTML || '')}
                            onInput={onFormatUpdate}
                            className={editableClass}
                            style={{ margin: 0, ...baseFont, fontSize: '10pt' }}
                            dangerouslySetInnerHTML={{ __html: fieldData['preservation-remark'] || '' }}
                        />
                    </div>
                </div>

                {/* ── SEGREGATION & EFFORT OF LOSS MINIMISATION ── */}
                <div className="border border-black mt-1">
                    {/* Header row */}
                    <div className="px-2 py-0.5" style={{ borderBottom: '1px solid black' }}>
                        <span style={{ fontWeight: 'bold', fontFamily: 'Times New Roman, serif', fontSize: '11pt', color: '#1F3A5F' }}>
                          6.  SEGREGATION &amp; EFFORT OF LOSS MINIMISATION:
                        </span>{' '}
                        <i>(Executed)</i>
                    </div>
                    {/* Body */}
                    <div className="px-1 py-1" style={{ textAlign: 'justify', lineHeight: '1.2' }}>
                        <p
                            contentEditable={!readOnly}
                            suppressContentEditableWarning
                            ref={segregationContentRef}
                            onFocus={(e) => onFocus(e.target as HTMLElement)}
                            onBlur={(e) => onFieldChange('segregation-content', e.currentTarget.innerHTML || '')}
                            onInput={onFormatUpdate}
                            className={editableClass}
                            style={{ margin: '0 0 6px 0', ...baseFont }}
                            dangerouslySetInnerHTML={{ __html: fieldData['segregation-content'] || '' }}
                        />
                        {/* STEPS table */}
                        <table className="w-full" style={{ fontSize: '10pt', fontFamily: 'Times New Roman, serif' }}>
                            <tbody>
                                <tr>
                                    <td
                                        className=" align-top"
                                        style={{ width: '60px', fontWeight: 'bold', padding: '0px 0px', textDecoration: 'underline', whiteSpace: 'nowrap' }}
                                    >
                                        STEPS:
                                    </td>
                                    <td className="align-top" style={{ padding: '0px 0px' }}>
                                        <div
                                            contentEditable={!readOnly}
                                            suppressContentEditableWarning
                                            ref={segregationStepsRef}
                                            onFocus={(e) => onFocus(e.target as HTMLElement)}
                                            onBlur={(e) => onFieldChange('segregation-steps', e.currentTarget.innerHTML || '')}
                                            onInput={onFormatUpdate}
                                            className={editableClass}
                                            style={{ fontFamily: 'Times New Roman, serif', fontSize: '10pt' }}
                                            dangerouslySetInnerHTML={{ __html: fieldData['segregation-steps'] || '' }}
                                        />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ── PROXIMATE CAUSE ── */}
                <div className="border border-black mt-1">
                    <div className="px-2 py-0.5" style={{ borderBottom: '1px solid black' }}>
                        <span style={{ fontWeight: 'bold', fontFamily: 'Times New Roman, serif', fontSize: '11pt', color: '#1F3A5F' }}>
                            7. PROXIMATE CAUSE following &quot;Utmost Good Faith&quot;:
                        </span>{' '}
                    </div>
                    <div className="px-1 py-1" style={{ textAlign: 'justify', lineHeight: '1.2' }}>
                        <p
                            contentEditable={!readOnly}
                            suppressContentEditableWarning
                            ref={proximateCauseRef}
                            onFocus={(e) => onFocus(e.target as HTMLElement)}
                            onBlur={(e) => onFieldChange('proximate-cause', e.currentTarget.innerHTML || '')}
                            onInput={onFormatUpdate}
                            className={editableClass}
                            style={{ margin: '0px 3px 0px 2px', textAlign: 'justify', ...baseFont }}
                            dangerouslySetInnerHTML={{ __html: fieldData['proximate-cause'] || '' }}
                        />

                    </div>
                </div>
                {/* ── 1. LOR LIST OF REQUIREMENTS ── */}
                <div className="flex justify-between items-center mt-1 mb-1">
                    <h2 style={{ fontFamily: 'Times New Roman, serif', fontWeight: 'bold', fontSize: '11pt', lineHeight: '1.2', margin: 0, color: '#1F3A5F' }}>
                    8. (LOR) LIST OF REQUIREMENTS: <i>(Requested)</i>
                    </h2>
                    <div className="flex gap-1 print:hidden">
                        <button
                            disabled={readOnly}
                            onClick={addLorRow}
                            className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                            title="Add row"
                        >
                            <Plus className="w-3 h-3" />
                        </button>
                        <button
                            disabled={readOnly}
                            onClick={removeLorRow}
                            className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                            title="Remove row"
                        >
                            <Minus className="w-3 h-3" />
                        </button>
                    </div>
                </div>

                {/* LOR Table — compact numbered list style matching screenshot */}
                <table  data-pdf-lor="true" className="w-full border-collapse"  style={{
    width: '100%',
    tableLayout: 'fixed',
    fontFamily: 'Times New Roman, serif',
    fontSize: '10pt',
    backgroundColor: '#f5f5f5'
  }}>
                    <tbody>
    {lorRequirements.map((req, index) => {
        const leftNumber = index * 2 + 1;
        const rightNumber = index * 2 + 2;

        return (
            <tr key={index}>
                <td
                    className="border border-black align-top"
                    style={{
                        width: '22px',
                        fontWeight: 'bold',
                        padding: '1px 4px',
                        whiteSpace: 'nowrap',
                        textAlign: 'right'
                    }}
                >
                    {leftNumber}.
                </td>

                <td
                    className="border border-black align-top"
                    style={{
                        width: '47%',
                        padding: '1px 5px',
                        overflow: 'hidden'
                    }}
                >
                    <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onFocus={(e) => onFocus(e.target as HTMLElement)}
                        onBlur={(e) =>
                            updateLorCell(index, 'left', e.currentTarget.innerHTML || '')
                        }
                        onInput={onFormatUpdate}
                        className={editableClass}
                        style={{
                            fontFamily: 'Times New Roman, serif',
                            padding: 0,
                            width: '100%',
                            minWidth: 0,
                            overflowWrap: 'break-word',
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                            overflow: 'hidden'
                        }}
                        dangerouslySetInnerHTML={{ __html: req.left }}
                    />
                </td>

                <td
                    className="border border-black align-top"
                    style={{
                        width: '22px',
                        fontWeight: 'bold',
                        padding: '1px 4px',
                        whiteSpace: 'nowrap',
                        textAlign: 'right'
                    }}
                >
                    {rightNumber}.
                </td>

                <td
                    className="border border-black align-top"
                    style={{
                        width: '47%',
                        padding: '1px 5px',
                        overflow: 'hidden'
                    }}
                >
                    <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onFocus={(e) => onFocus(e.target as HTMLElement)}
                        onBlur={(e) =>
                            updateLorCell(index, 'right', e.currentTarget.innerHTML || '')
                        }
                        onInput={onFormatUpdate}
                        className={editableClass}
                        style={{
                            fontFamily: 'Times New Roman, serif',
                            padding: 0,
                            width: '100%',
                            minWidth: 0,
                            overflowWrap: 'break-word',
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                            overflow: 'hidden'
                        }}
                        dangerouslySetInnerHTML={{ __html: req.right }}
                    />
                </td>
            </tr>
        );
    })}
</tbody>
                </table>

                {/* LOR Remark */}
                <p
                    contentEditable={!readOnly}
                    suppressContentEditableWarning
                    onFocus={(e) => onFocus(e.target as HTMLElement)}
                    onBlur={(e) => onFieldChange('lor-remark', e.currentTarget.innerHTML || '')}
                    onInput={onFormatUpdate}
                    className={`mt-0.5 ${editableClass}`}
                    style={{ fontFamily: 'Times New Roman, serif', fontSize: '10pt', margin: '3px 0 2px 0', fontStyle: 'italic', lineHeight: '1.2' }}
                    ref={lorRemarkRef as React.RefObject<HTMLParagraphElement>}
                    dangerouslySetInnerHTML={{
                        __html: fieldData['lor-remark'] || ''
                    }}
                />
                {/* ── (I) COMMUNICATION WITH THE INSURED: ── */}
                <div className="border border-black mt-1" style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt' }}>
                    <div className="px-2 py-0.5" style={{ borderBottom: '1px solid black' }}>
                        <span style={{ fontWeight: 'bold', fontFamily: 'Times New Roman, serif', fontSize: '11pt', color: '#1F3A5F' }}>
                            9.  COMMUNICATION WITH THE INSURED: <i>Claimant&apos;s point of view</i>
                        </span>{' '}
                    </div>

                    <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onFocus={(e) => onFocus(e.target as HTMLElement)}
                        onBlur={(e) => onFieldChange('circumstances-of-loss', e.currentTarget.innerHTML || '')}
                        onInput={onFormatUpdate}
                        className={editableClass}
                        ref={circumstancesRef}
                        dangerouslySetInnerHTML={{
                            __html: fieldData['circumstances-of-loss'] || ''
                        }}
                    />
                </div>

                {/* ── Signature block ── */}
                {/* ── Signature block ── */}
<div
  className="mt-4"
  style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    fontFamily: 'Times New Roman, serif',
    fontSize: '11pt'
  }}
>
  {/* Left Side */}
  <div>
    <p style={{ margin: 0 }}>[Warm & Kind Regards]</p>

    <p
      style={{
        margin: '2px 0 0 0',
        fontFamily: 'cursive',
        fontSize: '15pt',
        fontWeight: 'bold'
      }}
    >
      {surveyorName}
    </p>

    <p
      style={{
        margin: 0,
        fontWeight: 'bold',
        letterSpacing: '2px',
        fontSize: '12pt'
      }}
    >
      {fullName}
    </p>

    <p style={{ margin: 0, fontSize: '10pt' }}>
      Surveyors &amp; Loss Assessors
    </p>
  </div>

  {/* Right Side Signature */}
  <div style={{ width: '35%', textAlign: 'center' }}>
    <div
      style={{
        border: '1px solid #cccccc',
        height: '100px',
        marginBottom: '5px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#888',
        fontSize: '10pt',
        fontStyle: 'italic'
      }}
    >
      {signatureBase64 ? (
        <img
          src={signatureBase64}
          alt="Digital Signature"
          style={{
            maxHeight: '100%',
            maxWidth: '100%',
            objectFit: 'contain'
          }}
        />
      ) : (
        '[Digital Signature]'
      )}
    </div>

    <div style={{ fontSize: '10pt', fontWeight: 'bold' }}>
      (Signature)
    </div>
  </div>
</div>

                <div className="absolute bottom-1 left-0"></div>
            </div>
        </div>
    );
});

MarineCommunication.displayName = 'MarineCommunication';
export default MarineCommunication; 