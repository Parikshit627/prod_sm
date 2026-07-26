/**
 * About Loss Page Component
 * 
 * Third page of the survey report containing:
 * - Initial information of loss occurrence
 * - Affected asset description with image upload
 * - LOR (List of Requirements) raised
 * 
 * TODO: When integrating with backend:
 * - Save image to cloud storage
 * - Implement auto-save for contentEditable fields
 * - Save LOR table data structure
 */

import React, { useState, useRef } from 'react';
import { Plus, Minus } from 'lucide-react';
import { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';

interface AboutLossPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
}

interface LorRequirement {
  left: string;
  right: string;
}

const AboutLossPage: React.FC<AboutLossPageProps> = React.memo(({
  fieldData,
  onFocus,
  onFieldChange,
  onFormatUpdate
}) => {
  // LOR Table State
  const [lorRequirements, setLorRequirements] = useState<LorRequirement[]>([
    { left: "Policy with the list of the Insured Items.", right: "Health-Certificate at policy commencement." },
    { left: "Pre-Inspection if any?", right: "Claim-form mentioning brief details of loss." },
    { left: "Post Mortem Report by the qualified doctor.", right: "Valuation Report by the qualified doctor." },
    { left: "Witness (5) for Panchama", right: "Any other documents relevant" }
  ]);

  // Image Upload State
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // LOR Table Functions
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

  // Image Upload Functions
  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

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

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full h-full" data-tab="about-loss">
      <div className="w-full h-full flex flex-col bg-white relative overflow-hidden">

        {/* Section 4: Initial Information */}
        <h2 className="text-[13pt] mt-2 mb-1" style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2' }}>
          4. INITIAL INFORMATION OF LOSS OCCURANCE:
        </h2>

        <div
          contentEditable
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('initial-info', e.target.innerHTML || '')}
          onInput={onFormatUpdate}
          className="w-full min-h-[200px] p-2 outline-none border border-[#ddd] bg-white my-1 focus:border-[#0066cc] focus:bg-[#f9fbff]"
          style={{ lineHeight: '1.3', fontFamily: 'Roboto Condensed, sans-serif', fontSize: '12pt' }}
          dangerouslySetInnerHTML={{ __html: fieldData['initial-info'] || '' }}
        />

        {/* Section 4.1: Affected Asset Description */}
        <h2 className="text-[13pt] mt-2 mb-0" style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2' }}>
          4.1) AFFECTED ASSET-DESCRIPTION
        </h2>

        <div className="flex gap-3 mt-0 mb-2">
          <div className="flex-1">
            <div
              contentEditable
              suppressContentEditableWarning
              onFocus={(e) => onFocus(e.target as HTMLElement)}
              onBlur={(e) => onFieldChange('asset-description', e.target.innerHTML || '')}
              onInput={onFormatUpdate}
              className="w-full min-h-[200px] p-2 outline-none border border-[#ddd] bg-white my-1 focus:border-[#0066cc] focus:bg-[#f9fbff] text-justify"
              style={{ lineHeight: '1.3', fontFamily: 'Times New Roman, serif', fontSize: '13pt', color: '#0f1c5a' }}
              dangerouslySetInnerHTML={{ __html: fieldData['asset-description'] || '' }}
            />
          </div>

          <div className="flex-1">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={handleImageClick}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`w-full h-full min-h-[200px] ${isDragging ? 'bg-[#e6f2ff] border-[#0066cc]' : 'bg-[#f5f5f5] border-[#999]'} border border-dashed flex flex-col items-center justify-center cursor-pointer relative overflow-hidden`}
              style={{ color: '#666', fontSize: '10pt' }}
            >
              {uploadedImage ? (
                <img src={uploadedImage} alt="Uploaded" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div style={{ fontSize: '16pt', fontWeight: 'bold', marginBottom: '10px', color: '#888' }}>
                    PHOTO NOT AVAILABLE
                  </div>
                  <div style={{ color: '#0066cc', fontWeight: 'bold' }}>[Drag and drop image here]</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Section 5: LOR Table */}
        <div className="flex justify-between items-center mt-2 mb-1">
          <h2 className="text-[13pt]" style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2' }}>
            5. LOR (List of Requirements) RAISED: [E-mail of LOR Attached]
          </h2>
          <div className="flex gap-1">
            <button
              onClick={addLorRow}
              className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
              style={{ fontSize: '12px' }}
              title="Add row"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              onClick={removeLorRow}
              className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
              style={{ fontSize: '12px' }}
              title="Remove row"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>
        </div>

        <table className="w-full border-collapse my-1.5" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '10pt', color: '#5a0f1c' }}>
          <tbody>
            {lorRequirements.map((req, index) => (
              <tr key={index}>
                <td className="border border-black align-top text-center" style={{ width: '25px', fontWeight: 'bold', backgroundColor: '#f0f0f0', padding: '0 6px' }}>
                  {index * 2 + 1}.
                </td>
                <td className="border border-black align-top" style={{ padding: '0 6px' }}>
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => updateLorCell(index, 'left', e.currentTarget.textContent || '')}
                    className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                    style={{ fontFamily: 'Roboto Condensed, sans-serif', padding: 0 }}
                  >
                    {req.left}
                  </div>
                </td>
                <td className="border border-black align-top text-center" style={{ width: '25px', fontWeight: 'bold', backgroundColor: '#f0f0f0', padding: '0 6px' }}>
                  {index * 2 + 2}.
                </td>
                <td className="border border-black align-top" style={{ padding: '0 6px' }}>
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => updateLorCell(index, 'right', e.currentTarget.textContent || '')}
                    className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                    style={{ fontFamily: 'Roboto Condensed, sans-serif', padding: 0 }}
                  >
                    {req.right}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-0" style={{ fontFamily: 'Times New Roman, serif', fontSize: '12pt', fontStyle: 'italic' }}>
          Remark: Final findings will be released upon submission of the LOR.
        </p>

        {/* Watermark - Bottom Left */}
        <div className="absolute bottom-1 left-0">
        </div>

        {/* Page Number - Bottom Right */}
        <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page-3</div>
      </div>
    </div>
  );
});

AboutLossPage.displayName = 'AboutLossPage';

export default AboutLossPage;
