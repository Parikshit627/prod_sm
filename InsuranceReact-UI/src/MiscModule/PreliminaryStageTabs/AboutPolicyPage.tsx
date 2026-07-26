/**
 * About Policy Page Component
 * 
 * Second page of the survey report containing:
 * - Policy information with status dropdowns
 * - Insurance policy particulars with checkboxes
 * - Subject-matter details
 * - Coverage and clauses
 * - Location of property with map
 * 
 * TODO: When integrating with backend:
 * - Save checkbox states to database
 * - Upload map images to cloud storage
 * - Implement auto-save functionality
 */

import React, { useState, useRef } from 'react';
import { aboutPolicyFieldData, type AboutPolicyFieldData } from '../../MISC_DUMMY_DATA/AboutPolicyPageDummyData';

interface AboutPolicyPageProps {
  fieldData?: AboutPolicyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
}

type CheckboxState = 'tick' | 'cross' | 'blank';

const AboutPolicyPage: React.FC<AboutPolicyPageProps> = React.memo(({
  fieldData = aboutPolicyFieldData,
  onFocus,
  onFieldChange,
  onFormatUpdate
}) => {
  // Checkbox states
  const [checkboxStates, setCheckboxStates] = useState<Record<string, CheckboxState>>({
    'A': 'tick', 'B': 'tick', 'C': 'tick', 'D': 'tick', 'E': 'tick',
    'F': 'tick', 'G': 'tick', 'H': 'tick', '2.1A': 'tick', '2.1B': 'tick',
    '2.1C': 'tick', '2.1D': 'tick', '2.1E': 'tick', '2.1F': 'tick',
    '2.2A': 'tick', '2.2B': 'tick', '2.2C': 'tick'
  });

  // Map image state
  const [mapImage, setMapImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleCheckbox = (id: string) => {
    setCheckboxStates(prev => {
      const current = prev[id];
      let next: CheckboxState;
      if (current === 'tick') next = 'cross';
      else if (current === 'cross') next = 'blank';
      else next = 'tick';
      return { ...prev, [id]: next };
    });
  };

  const renderCheckbox = (id: string) => {
    const state = checkboxStates[id];
    return (
      <div
        className="inline-block w-4 h-4 text-center leading-[14px] border border-[#888] bg-white cursor-pointer hover:bg-gray-50 transition-colors"
        style={{ fontSize: '11px', fontWeight: 'bold' }}
        onClick={() => toggleCheckbox(id)}
      >
        {state === 'tick' && <span style={{ color: '#006400', fontWeight: '900' }}>✓</span>}
        {state === 'cross' && <span className="text-red-600" style={{ fontWeight: '900' }}>✗</span>}
        {state === 'blank' && <span className="text-[#888]"></span>}
      </div>
    );
  };

  // Drag and drop handlers for map
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setMapImage(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setMapImage(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleMapClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full h-full" data-tab="about-policy">
      <div className="w-full h-full flex flex-col bg-white relative overflow-hidden" style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif" }}>

        {/* Header */}
        <header className="mb-2" style={{ width: '176mm', padding: '4px 0' }}>
          <div className="flex items-center gap-2 flex-nowrap overflow-visible w-full" style={{ whiteSpace: 'nowrap' }}>
            {/* Policy */}
            <div className="flex items-center gap-[6px]" style={{ fontSize: '12px', fontWeight: '700', color: '#0b2740' }}>
              <label htmlFor="policyInput">Policy:</label>
              <input
                id="policyInput"
                type="text"
                value={fieldData['policy-number'] || ''}
                onChange={(e) => onFieldChange('policy-number', e.target.value)}
                className="border-0 bg-transparent outline-none focus:outline-none min-w-[170px] rounded-[10px] bg-white hover:shadow-md transition-shadow"
                style={{
                  padding: '4px 10px',
                  border: '2px solid #12314f',
                  boxShadow: '0 1px 0 rgba(0,0,0,0.02) inset',
                  fontWeight: '800',
                  fontSize: '12px',
                  fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                  letterSpacing: '0.2px',
                  color: '#0b54a0'
                }}
              />
            </div>

            {/* Active? Dropdown */}
            <div className="flex items-center gap-[6px]" style={{ fontSize: '12px', fontWeight: '700', color: '#0b2740' }}>
              <label htmlFor="activeSelect">Active?</label>
              <select
                id="activeSelect"
                value={fieldData['active-status'] || 'yes'}
                onChange={(e) => onFieldChange('active-status', e.target.value)}
                className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                style={{
                  padding: '3px 8px',
                  border: '2px solid #12314f',
                  fontWeight: '700',
                  fontSize: '12px',
                  appearance: 'none',
                  width: '80px'
                }}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="tocheck">To Check</option>
              </select>
            </div>

            {/* Close Proximity? Dropdown */}
            <div className="flex items-center gap-[6px]" style={{ fontSize: '12px', fontWeight: '700', color: '#0b2740' }}>
              <label htmlFor="proximitySelect">Close Proximity?</label>
              <select
                id="proximitySelect"
                value={fieldData['close-proximity'] || 'no'}
                onChange={(e) => onFieldChange('close-proximity', e.target.value)}
                className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                style={{
                  padding: '3px 8px',
                  border: '2px solid #12314f',
                  fontWeight: '700',
                  fontSize: '12px',
                  appearance: 'none',
                  width: '80px'
                }}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="tocheck">To Check</option>
              </select>
            </div>

            {/* 64 VB? Dropdown */}
            <div className="flex items-center gap-[6px]" style={{ fontSize: '12px', fontWeight: '700', color: '#0b2740' }}>
              <label htmlFor="vbSelect">64 VB?</label>
              <select
                id="vbSelect"
                value={fieldData['vb-64'] || 'tocheck'}
                onChange={(e) => onFieldChange('vb-64', e.target.value)}
                className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                style={{
                  padding: '3px 8px',
                  border: '2px solid #12314f',
                  fontWeight: '700',
                  fontSize: '12px',
                  appearance: 'none',
                  width: '80px'
                }}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="tocheck">To Check</option>
              </select>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="mt-[5px] border-0" style={{ width: '176mm' }}>
          {/* Section 2 */}
          <div style={{ fontWeight: 'bold', fontSize: '12pt', marginBottom: '5px' }}>
            2. INSURANCE POLICY PARTICULARS: (Checked)
          </div>

          <table className="w-full border-collapse mt-[5px] border border-[#888]" style={{ fontSize: '11pt' }}>
            <tbody>
              {/* Row A */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', width: '5%', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>A.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', width: '25%', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Name of Insurer</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', width: '65%', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['insurer-name'] || ''}
                    onChange={(e) => onFieldChange('insurer-name', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px', fontWeight: 'bold' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', width: '5%', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('A')}
                </td>
              </tr>

              {/* Row B */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>B.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Address</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['insurer-address'] || ''}
                    onChange={(e) => onFieldChange('insurer-address', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('B')}
                </td>
              </tr>

              {/* Row C */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>C.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Name of insured</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['insured-name-policy'] || ''}
                    onChange={(e) => onFieldChange('insured-name-policy', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none text-[#800000] focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px', fontWeight: 'bold' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('C')}
                </td>
              </tr>

              {/* Row D */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>D.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Address</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['insured-address-policy'] || ''}
                    onChange={(e) => onFieldChange('insured-address-policy', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('D')}
                </td>
              </tr>

              {/* Row E */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>E.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Type of policy</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['type-of-policy'] || ''}
                    onChange={(e) => onFieldChange('type-of-policy', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('E')}
                </td>
              </tr>

              {/* Row F */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>F.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Location (in policy)</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['location-in-policy'] || ''}
                    onChange={(e) => onFieldChange('location-in-policy', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('F')}
                </td>
              </tr>

              {/* Row G */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>G.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Type of policy</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['type-of-policy-g'] || ''}
                    onChange={(e) => onFieldChange('type-of-policy-g', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('G')}
                </td>
              </tr>

              {/* Row H */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>H.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Any Other Policy ?</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['any-other-policy'] || ''}
                    onChange={(e) => onFieldChange('any-other-policy', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('H')}
                </td>
              </tr>

              {/* Subsection 2.1 Header */}
              <tr className="border-b border-[#888] bg-[#f0f0f0]" style={{ height: '20px', fontWeight: 'bold' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px', color: '#003d82', fontWeight: 'bold' }}>2.1</td>
                <td colSpan={3} className="align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px', color: '#003d82', fontWeight: 'bold' }}>Details of 'Subject-Matter' Insured:</td>
              </tr>

              {/* Row A of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>A.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Asset (In Proposal)</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['asset-in-proposal'] || ''}
                    onChange={(e) => onFieldChange('asset-in-proposal', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1A')}
                </td>
              </tr>

              {/* Row B of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>B.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Identification</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['identification'] || ''}
                    onChange={(e) => onFieldChange('identification', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1B')}
                </td>
              </tr>

              {/* Row C of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>C.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Additional-Description</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['additional-description'] || ''}
                    onChange={(e) => onFieldChange('additional-description', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1C')}
                </td>
              </tr>

              {/* Row D of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>D.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Total sum insured</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['total-sum-insured'] || ''}
                    onChange={(e) => onFieldChange('total-sum-insured', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1D')}
                </td>
              </tr>

              {/* Row E of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>E.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Relevant (SI) of Asset.</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['relevant-si-asset'] || ''}
                    onChange={(e) => onFieldChange('relevant-si-asset', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none text-[#800000] focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px', fontWeight: 'bold' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1E')}
                </td>
              </tr>

              {/* Row F of 2.1 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>F.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Under insurance</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['under-insurance'] || ''}
                    onChange={(e) => onFieldChange('under-insurance', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.1F')}
                </td>
              </tr>

              {/* Subsection 2.2 Header */}
              <tr className="border-b border-[#888] bg-[#f0f0f0]" style={{ height: '20px', fontWeight: 'bold' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px', color: '#003d82', fontWeight: 'bold' }}>2.2</td>
                <td colSpan={3} className="align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px', color: '#003d82', fontWeight: 'bold' }}>Coverage, Add On's & Clauses:</td>
              </tr>

              {/* Row A of 2.2 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>A.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Policy coverage:</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['policy-coverage'] || ''}
                    onChange={(e) => onFieldChange('policy-coverage', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.2A')}
                </td>
              </tr>

              {/* Row B of 2.2 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>B.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Any express clause</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['express-clause'] || ''}
                    onChange={(e) => onFieldChange('express-clause', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.2B')}
                </td>
              </tr>

              {/* Row C of 2.2 */}
              <tr className="border-b border-[#888] hover:bg-gray-50 transition-colors" style={{ height: '20px' }}>
                <td className="border-r border-[#888] text-center align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>C.</td>
                <td className="border-r border-[#888] align-top" style={{ padding: '0 8px', fontWeight: 'bold', whiteSpace: 'nowrap', height: '20px', lineHeight: '20px' }}>Excess clause:</td>
                <td className="border-r border-[#888] align-top bg-[#f9f9f9]" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['excess-clause'] || ''}
                    onChange={(e) => onFieldChange('excess-clause', e.target.value)}
                    className="w-full border-0 bg-transparent outline-none text-[#800000] focus:bg-white"
                    style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '1px 3px', fontWeight: 'bold' }}
                  />
                </td>
                <td className="text-center align-top" style={{ padding: '0 8px', height: '20px', lineHeight: '20px' }}>
                  {renderCheckbox('2.2C')}
                </td>
              </tr>

              {/* Notes Row */}
              <tr className="bg-[#f9f9f9]" style={{ fontStyle: 'italic' }}>
                <td colSpan={4} style={{ padding: '0 8px' }}>
                  # Insurance policy document thoroughly checked by the undersigned.
                </td>
              </tr>
            </tbody>
          </table>

          {/* Section 3 - Location of Property */}
          <div className="mt-[15px]">
            <div style={{ fontWeight: 'bold', fontSize: '12pt', marginBottom: '5px' }}>
              3. LOCATION of PROPERTY: (Checked)
            </div>

            {/* Location Details Table */}
            <table className="w-full border-collapse my-[5px] border border-[#888]" style={{ fontSize: '11pt' }}>
              <tbody>
                <tr className="border-b border-[#888]">
                  <td className="border-r border-[#888] text-center bg-[#f0f0f0]" style={{ padding: '0', width: '12%', fontWeight: 'bold', whiteSpace: 'nowrap', height: '24px', lineHeight: '24px' }}>Lat:</td>
                  <td className="border-r border-[#888]" style={{ width: '18%', height: '24px', lineHeight: '24px', padding: '0' }}>
                    <input
                      type="text"
                      value={fieldData['latitude'] || ''}
                      onChange={(e) => onFieldChange('latitude', e.target.value)}
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '15pt', padding: '2px 4px', color: '#006400', fontWeight: 'bold' }}
                    />
                  </td>
                  <td className="border-r border-[#888] text-center bg-[#f0f0f0]" style={{ padding: '0', width: '12%', fontWeight: 'bold', whiteSpace: 'nowrap', height: '24px', lineHeight: '24px' }}>Long:</td>
                  <td className="border-r border-[#888]" style={{ width: '18%', height: '24px', lineHeight: '24px', padding: '0' }}>
                    <input
                      type="text"
                      value={fieldData['longitude'] || ''}
                      onChange={(e) => onFieldChange('longitude', e.target.value)}
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '15pt', padding: '2px 4px', color: '#006400', fontWeight: 'bold' }}
                    />
                  </td>
                  <td className="border-r border-[#888] text-center bg-[#f0f0f0]" style={{ padding: '0', width: '12%', fontWeight: 'bold', whiteSpace: 'nowrap', height: '24px', lineHeight: '24px' }}>Add:</td>
                  <td style={{ width: '40%', height: '24px', lineHeight: '24px', padding: '0' }}>
                    <input
                      type="text"
                      value={fieldData['property-address'] || ''}
                      onChange={(e) => onFieldChange('property-address', e.target.value)}
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{ fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt', padding: '2px 4px' }}
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Map Container */}
            <div className="w-full grid gap-[5px] mt-[5px]" style={{ gridTemplateColumns: '1fr 5fr 1fr', gridTemplateRows: '35px 1fr 35px' }}>
              {/* Top Box - North */}
              <div
                className="bg-[#f9f9f9] border border-[#888] flex items-center justify-center text-center hover:bg-gray-100 transition-colors"
                style={{ gridColumn: '1 / 4', height: '35px', fontSize: '11pt', padding: '2px 8px' }}
              >
                <input
                  type="text"
                  value={fieldData['north-description'] || ''}
                  onChange={(e) => onFieldChange('north-description', e.target.value)}
                  className="w-full text-center outline-none bg-transparent"
                  style={{ color: '#0b54a0', fontWeight: 'bold', fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt' }}
                />
              </div>

              {/* Left Box - West */}
              <div className="relative flex flex-col border border-[#888] bg-[#f9f9f9] hover:bg-gray-100 transition-colors" style={{ padding: '8px 6px' }}>
                <div className="flex-grow mb-2" style={{ minHeight: '0' }}>
                  <textarea
                    value={fieldData['west-description'] || ''}
                    onChange={(e) => onFieldChange('west-description', e.target.value)}
                    className="w-full h-full bg-transparent border-0 outline-none resize-none"
                    style={{
                      fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                      fontSize: '9pt',
                      color: '#0b54a0',
                      fontWeight: 'bold',
                      lineHeight: '1.3',
                      padding: '4px',
                      textAlign: 'center'
                    }}
                  />
                </div>
                <div className="flex justify-center items-center" style={{ fontSize: '40px', lineHeight: '1', height: '45px', flexShrink: 0 }}>🧭</div>
              </div>

              {/* Center Map Box with Drag & Drop */}
              <div
                className={`border border-[#888] bg-[#f9f9f9] relative w-full cursor-pointer hover:bg-gray-100 transition-all ${isDragging ? 'border-[#0b54a0] border-2 bg-blue-50' : ''}`}
                style={{ paddingBottom: '60%' }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleMapClick}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-[#666]" style={{ fontSize: '11pt' }}>
                  {mapImage ? (
                    <img src={mapImage} alt="Map Location" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center p-5">
                      {isDragging ? (
                        <div className="text-[#0b54a0]" style={{ fontWeight: 'bold' }}>📁 Drop image here</div>
                      ) : (
                        <>
                          <div>📍 Map of Location Will Be Imported Here</div>
                          <br />
                          <small>({fieldData['property-address'] || 'Address will appear here'})</small>
                          <br />
                          <br />
                          <small className="text-[#0b54a0]" style={{ fontWeight: 'bold' }}>Click or Drag & Drop image</small>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Box - East */}
              <div className="relative flex flex-col border border-[#888] bg-[#f9f9f9] hover:bg-gray-100 transition-colors" style={{ padding: '8px 6px' }}>
                <div className="flex-grow mb-2" style={{ minHeight: '0' }}>
                  <textarea
                    value={fieldData['east-description'] || ''}
                    onChange={(e) => onFieldChange('east-description', e.target.value)}
                    className="w-full h-full bg-transparent border-0 outline-none resize-none"
                    style={{
                      fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                      fontSize: '9pt',
                      color: '#0b54a0',
                      fontWeight: 'bold',
                      lineHeight: '1.3',
                      padding: '4px',
                      textAlign: 'center'
                    }}
                  />
                </div>
                <div className="flex justify-center items-center" style={{ fontSize: '40px', lineHeight: '1', height: '45px', flexShrink: 0 }}>🧭</div>
              </div>

              {/* Bottom Box - South */}
              <div
                className="bg-[#f9f9f9] border border-[#888] flex items-center justify-center text-center hover:bg-gray-100 transition-colors"
                style={{ gridColumn: '1 / 4', height: '35px', fontSize: '11pt', padding: '2px 8px' }}
              >
                <input
                  type="text"
                  value={fieldData['south-description'] || ''}
                  onChange={(e) => onFieldChange('south-description', e.target.value)}
                  className="w-full text-center outline-none bg-transparent"
                  style={{ color: '#0b54a0', fontWeight: 'bold', fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif", fontSize: '11pt' }}
                />
              </div>
            </div>

            {/* Remarks Box */}
            <div className="w-full border border-[#888] bg-[#f9f9f9] mt-[5px] hover:bg-gray-100 transition-colors" style={{ minHeight: '15mm', padding: '8px', fontSize: '11pt' }}>
              <ul style={{
                listStyleType: 'disc',
                paddingLeft: '20px',
                margin: '0',
                fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                fontSize: '11pt',
                lineHeight: '1.5'
              }}>
                <li>Security Arrangement: Satisfactory (Round the Clock Presence)</li>
                <li>Compound wall/Gate height: Satisfactory, Fencing/CCTV Camera (Ok)</li>
              </ul>
            </div>
          </div>
        </main>

        {/* Watermark - Bottom Left */}
        <div className="absolute bottom-1 left-0">
        </div>

        {/* Page Number - Bottom Right */}
        <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page-2</div>
      </div>
    </div>
  );
});

AboutPolicyPage.displayName = 'AboutPolicyPage';

export default AboutPolicyPage;