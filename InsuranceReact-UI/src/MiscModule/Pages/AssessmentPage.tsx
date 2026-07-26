/**
 * Assessment Page Component
 * 
 * Cattle Loss Adjustment Form for insurance claim processing
 * Contains health certificate details, treatment history, postmortem details,
 * animal/carcass details, assessment calculations, and comments
 * 
 * TODO: Database Integration
 * - Save all field data to database
 * - Load assessment data from API
 * - Track changes for audit trail
 * - Add validation for currency fields
 */

import React from 'react';
import { AutoResizeTextarea } from '../../components/ui/auto-resize-textarea';
import { assessmentFieldData, type AssessmentFieldData } from '../../MISC_DUMMY_DATA/AssessmentPageDummyData';

interface AssessmentPageProps {
  fieldData?: AssessmentFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
}

const AssessmentPage: React.FC<AssessmentPageProps> = React.memo(({
  fieldData = assessmentFieldData,
  currentFocusedElement,
  onFocus,
  onFieldChange,
  onFormatUpdate
}) => {
  // Helper function for input styling
  const inputStyle = {
    width: '100%',
    padding: '3px 5px',
    border: '1px solid #d0d0d0',
    borderRadius: '1px',
    fontSize: '13px',
    fontFamily: 'Roboto, sans-serif',
    backgroundColor: '#fff'
  };

  const tableInputStyle = {
    border: 'none',
    width: '100%',
    background: 'transparent',
    padding: '0',
    fontSize: '13px',
    fontFamily: 'Roboto, sans-serif'
  };

  // Helper to determine if field has value or is default/dummy data
  const isFieldEmpty = (fieldId: string) => {
    const value = fieldData[fieldId as keyof AssessmentFieldData];
    const defaultValue = assessmentFieldData[fieldId as keyof AssessmentFieldData];
    return !value || value === defaultValue;
  };

  return (
    <div className="w-full relative" data-tab="assessment" style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.3', color: '#000' }}>

      {/* Page Header */}
      <div className="flex justify-between items-center mb-[8px]">
        <div></div>
        <div className="text-[18px]" style={{ fontFamily: 'Times New Roman, serif', fontWeight: 'bold', textAlign: 'right' }}>
          ASSESSMENT
        </div>
      </div>

      {/* Section I: Health Certificate Details */}
      <div className="mb-[12px] relative">
        <div
          className="text-[14px] mb-[3px]"
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontFamily: 'Times New Roman, serif'
          }}
        >
          I. DETAILS AS PER HEALTH CERTIFICATE
        </div>
        <div className="p-0">
          {/* Health Certificate Date */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              a. Health Certificate Date
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="date"
                value={fieldData['health-cert-date'] || '2024-05-20'}
                onChange={(e) => onFieldChange('health-cert-date', e.target.value)}
                className={isFieldEmpty('health-cert-date') ? 'opacity-50' : ''}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Health Certificate Number */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              b. Health Certificate (Number)
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="text"
                value={fieldData['health-cert-number'] || ''}
                onChange={(e) => onFieldChange('health-cert-number', e.target.value)}
                className={isFieldEmpty('health-cert-number') ? 'opacity-50' : ''}
                placeholder="Enter certificate number"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Value in Health Certificate */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              c. Value in Health Certificate
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="text"
                value={fieldData['health-cert-value'] || ''}
                onChange={(e) => onFieldChange('health-cert-value', e.target.value)}
                className={isFieldEmpty('health-cert-value') ? 'opacity-50' : ''}
                placeholder="Enter value"
                style={inputStyle}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section II: Treatment History */}
      <div className="mb-[12px] relative">
        <div
          className="text-[14px] mb-[3px]"
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontFamily: 'Times New Roman, serif'
          }}
        >
          II. TREATMENT HISTORY
        </div>
        <div className="p-0">
          {/* Doctor Name */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              a. Name of Doctor ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="text"
                value={fieldData['doctor-name'] || ''}
                onChange={(e) => onFieldChange('doctor-name', e.target.value)}
                className={isFieldEmpty('doctor-name') ? 'opacity-50' : ''}
                placeholder="Enter doctor's name"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Disease Start Date */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              b. Disease Start on ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="date"
                value={fieldData['disease-start-date'] || ''}
                onChange={(e) => onFieldChange('disease-start-date', e.target.value)}
                className={isFieldEmpty('disease-start-date') ? 'opacity-50' : ''}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Treatment Details */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              c. Treatment Details ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              {/* TODO: Integrate DB here - Treatment Details text field */}
              <AutoResizeTextarea
                rows={1}
                value={fieldData['treatment-details'] || ''}
                onChange={(e) => onFieldChange('treatment-details', e.target.value)}
                className={isFieldEmpty('treatment-details') ? 'opacity-50' : ''}
                placeholder="Enter treatment details"
                style={{ ...inputStyle, minHeight: '20px' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section III: Postmortem & Valuation Details */}
      <div className="mb-[12px] relative">
        <div
          className="text-[14px] mb-[3px]"
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontFamily: 'Times New Roman, serif'
          }}
        >
          III. POSTMORTEM & VALUATION DETAIL
        </div>
        <div className="p-0">
          {/* Post-Mortem held by */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              a. Post-Mortem held by ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="text"
                value={fieldData['postmortem-by'] || ''}
                onChange={(e) => onFieldChange('postmortem-by', e.target.value)}
                className={isFieldEmpty('postmortem-by') ? 'opacity-50' : ''}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Date & Time (Death) */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              b. Date & Time (Death) ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="datetime-local"
                value={fieldData['death-datetime'] || ''}
                onChange={(e) => onFieldChange('death-datetime', e.target.value)}
                className={isFieldEmpty('death-datetime') ? 'opacity-50' : ''}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Post-Mortem held */}
          <div className="flex min-h-[20px] mb-[2px]">
            <div className="flex-1 p-[2px_8px] flex items-center" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              c. Post-Mortem held ?
            </div>
            <div className="flex-[2] p-[1px_8px] flex items-center">
              <input
                type="datetime-local"
                value={fieldData['postmortem-datetime'] || ''}
                onChange={(e) => onFieldChange('postmortem-datetime', e.target.value)}
                className={isFieldEmpty('postmortem-datetime') ? 'opacity-50' : ''}
                style={inputStyle}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Animal Details Table */}
      <div className="mb-[12px] relative">
        <div
          className="text-[14px] mb-[3px]"
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontFamily: 'Times New Roman, serif'
          }}
        >
          ANIMAL DETAIL/CARCASS DETAILS
        </div>
        <div className="p-0">
          <table
            className="w-full border-collapse my-[4px]"
            style={{
              border: '1px solid #d0d0d0',
              fontSize: '14px'
            }}
          >
            <tbody>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', width: '18%', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  TAG NO ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', width: '32%', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['tag-no'] || ''}
                    onChange={(e) => onFieldChange('tag-no', e.target.value)}
                    className={isFieldEmpty('tag-no') ? 'opacity-50' : ''}
                    style={{ ...tableInputStyle, fontWeight: 'bold', color: '#0066cc' }}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', width: '18%', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  TAG INTACT ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', width: '32%', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['tag-intact'] || ''}
                    onChange={(e) => onFieldChange('tag-intact', e.target.value)}
                    className={isFieldEmpty('tag-intact') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  BREED ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['breed'] || ''}
                    onChange={(e) => onFieldChange('breed', e.target.value)}
                    className={isFieldEmpty('breed') ? 'opacity-50' : ''}
                    style={{ ...tableInputStyle, fontWeight: 'bold', color: '#228B22' }}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  Milk Status ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  At Start
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  AGE ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['age'] || ''}
                    onChange={(e) => onFieldChange('age', e.target.value)}
                    className={isFieldEmpty('age') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  *
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  2-Month Before
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  COLOUR ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['colour'] || ''}
                    onChange={(e) => onFieldChange('colour', e.target.value)}
                    className={isFieldEmpty('colour') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  *
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  At Death
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  HORNS ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['horns'] || ''}
                    onChange={(e) => onFieldChange('horns', e.target.value)}
                    className={isFieldEmpty('horns') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  CALVING ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['calving'] || ''}
                    onChange={(e) => onFieldChange('calving', e.target.value)}
                    className={isFieldEmpty('calving') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  MARKS ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['marks'] || ''}
                    onChange={(e) => onFieldChange('marks', e.target.value)}
                    className={isFieldEmpty('marks') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  PREGNANCY ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['pregnancy'] || ''}
                    onChange={(e) => onFieldChange('pregnancy', e.target.value)}
                    className={isFieldEmpty('pregnancy') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
              </tr>
              <tr>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  Condition ?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['condition'] || ''}
                    onChange={(e) => onFieldChange('condition', e.target.value)}
                    className={isFieldEmpty('condition') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f9f9f9', fontFamily: 'Roboto Condensed, sans-serif', height: '20px' }}>
                  Others?
                </td>
                <td className="p-[0_5px] align-middle" style={{ border: '1px solid #d0d0d0', height: '20px' }}>
                  <input
                    type="text"
                    value={fieldData['others'] || ''}
                    onChange={(e) => onFieldChange('others', e.target.value)}
                    className={isFieldEmpty('others') ? 'opacity-50' : ''}
                    style={tableInputStyle}
                  />
                </td>
              </tr>
            </tbody>
          </table>

          {/* Cause of Death */}
          <div style={{ fontWeight: 'bold', marginTop: '8px', marginBottom: '3px', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
            Cause of Death:
          </div>
          <div style={{ lineHeight: '1.3', textAlign: 'justify' }}>
            {/* TODO: Integrate DB here - Cause of Death text field */}
            <AutoResizeTextarea
              value={fieldData['cause-death-text'] || ''}
              onChange={(e) => onFieldChange('cause-death-text', e.target.value)}
              className={isFieldEmpty('cause-death-text') ? 'opacity-50' : ''}
              style={{
                border: '1px solid #d0d0d0',
                padding: '5px 8px',
                minHeight: '50px',
                textAlign: 'justify',
                fontFamily: 'Times New Roman, serif',
                fontSize: '12pt',
                width: '100%',
                backgroundColor: '#fff'
              }}
            />
          </div>

          {/* Valuation Row - Zero vertical padding */}
          <div className="flex mt-[8px] items-center" style={{ paddingTop: '0', paddingBottom: '0' }}>
            <div style={{ fontWeight: 'bold', padding: '0 5px', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              VALUATION AT DEATH :
            </div>
            <div style={{ padding: '0 5px' }}>
              <input
                type="text"
                value={fieldData['valuation-death'] || ''}
                onChange={(e) => onFieldChange('valuation-death', e.target.value)}
                className={isFieldEmpty('valuation-death') ? 'opacity-50' : ''}
                style={{
                  width: '120px',
                  padding: '2px 5px',
                  border: '1px solid #d0d0d0',
                  borderRadius: '1px',
                  fontSize: '13px',
                  fontFamily: 'Roboto, sans-serif',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  color: '#0066cc'
                }}
              />
            </div>
            <div style={{ fontWeight: 'bold', padding: '0 5px', marginLeft: '20px', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
              MARKET VALUE :
            </div>
            <div style={{ padding: '0 5px' }}>
              <input
                type="text"
                value={fieldData['market-value'] || ''}
                onChange={(e) => onFieldChange('market-value', e.target.value)}
                className={isFieldEmpty('market-value') ? 'opacity-50' : ''}
                style={{
                  width: '120px',
                  padding: '2px 5px',
                  border: '1px solid #d0d0d0',
                  borderRadius: '1px',
                  fontSize: '13px',
                  fontFamily: 'Roboto, sans-serif',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  color: '#800000'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Section */}
      <div className="mb-[12px] relative mt-[12px]">
        <div
          className="text-[14px] mb-[3px]"
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontFamily: 'Times New Roman, serif'
          }}
        >
          5. ASSESSMENT
        </div>

        <table
          className="w-full border-collapse mt-[5px]"
          style={{ border: '1px solid #d0d0d0' }}
        >
          <tbody>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', width: '35%', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                a. Value at Commencement
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', width: '20%', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['value-commencement'] || ''}
                  onChange={(e) => onFieldChange('value-commencement', e.target.value)}
                  className={isFieldEmpty('value-commencement') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', width: '45%', fontStyle: 'italic', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-commencement'] || ''}
                  onChange={(e) => onFieldChange('notes-commencement', e.target.value)}
                  className={isFieldEmpty('notes-commencement') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                b. Market Value (At Death)
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['market-value-death'] || ''}
                  onChange={(e) => onFieldChange('market-value-death', e.target.value)}
                  className={isFieldEmpty('market-value-death') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontStyle: 'italic', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-market-value'] || ''}
                  onChange={(e) => onFieldChange('notes-market-value', e.target.value)}
                  className={isFieldEmpty('notes-market-value') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                d. GROSS LOSS CONSIDERED
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['gross-loss'] || ''}
                  onChange={(e) => onFieldChange('gross-loss', e.target.value)}
                  className={isFieldEmpty('gross-loss') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    fontWeight: 'bold',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-gross-loss'] || ''}
                  onChange={(e) => onFieldChange('notes-gross-loss', e.target.value)}
                  className={isFieldEmpty('notes-gross-loss') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    fontWeight: 'bold',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                e. Deduction for PTD
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['deduction-ptd'] || ''}
                  onChange={(e) => onFieldChange('deduction-ptd', e.target.value)}
                  className={isFieldEmpty('deduction-ptd') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontStyle: 'italic', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-ptd'] || ''}
                  onChange={(e) => onFieldChange('notes-ptd', e.target.value)}
                  className={isFieldEmpty('notes-ptd') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                f. Less Excess
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['less-excess'] || ''}
                  onChange={(e) => onFieldChange('less-excess', e.target.value)}
                  className={isFieldEmpty('less-excess') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontStyle: 'italic', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-excess'] || ''}
                  onChange={(e) => onFieldChange('notes-excess', e.target.value)}
                  className={isFieldEmpty('notes-excess') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontWeight: 'bold', backgroundColor: '#f5f5f5', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px', height: '22px', padding: '0 6px' }}>
                g. NET LOSS (Assessed)
              </td>
              <td className="align-middle text-right" style={{ border: '1px solid #d0d0d0', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['net-loss'] || ''}
                  onChange={(e) => onFieldChange('net-loss', e.target.value)}
                  className={isFieldEmpty('net-loss') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'right',
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '13px',
                    padding: '0 6px',
                    fontWeight: 'bold',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
              <td className="align-middle" style={{ border: '1px solid #d0d0d0', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12px', height: '22px', padding: '0' }}>
                <input
                  type="text"
                  value={fieldData['notes-net-loss'] || ''}
                  onChange={(e) => onFieldChange('notes-net-loss', e.target.value)}
                  className={isFieldEmpty('notes-net-loss') ? 'opacity-50' : ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'transparent',
                    fontFamily: 'Roboto Condensed, sans-serif',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    padding: '0 6px',
                    fontWeight: 'bold',
                    boxSizing: 'border-box'
                  }}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Comment Section */}
      <div style={{ marginTop: '12px', lineHeight: '1.3' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '3px', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '13px' }}>
          Comment
        </div>
        {/* TODO: Integrate DB here - Assessment Comment text field */}
        <AutoResizeTextarea
          value={fieldData['assessment-comment'] || ''}
          onChange={(e) => onFieldChange('assessment-comment', e.target.value)}
          className={isFieldEmpty('assessment-comment') ? 'opacity-50' : ''}
          style={{
            border: '1px solid #d0d0d0',
            padding: '5px 8px',
            minHeight: '60px',
            textAlign: 'justify',
            width: '100%',
            fontFamily: 'Times New Roman, serif',
            fontSize: '12pt',
            backgroundColor: '#fff'
          }}
        />
      </div>

    </div>
  );
});

AssessmentPage.displayName = 'AssessmentPage';

export default AssessmentPage;