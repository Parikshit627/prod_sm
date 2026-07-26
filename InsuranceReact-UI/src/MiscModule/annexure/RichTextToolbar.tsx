/**
 * Rich Text Editor Toolbar Component
 * 
 * Provides comprehensive formatting options for content editing
 * 
 * Features:
 * - Text formatting (Bold, Italic, Underline)
 * - Alignment options
 * - List creation
 * - Link management
 * - Color selection
 * - Image upload
 * - Print functionality
 * - PDF generation
 * - Save functionality
 */

import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image,
  Printer,
  FileDown,
  Save
} from 'lucide-react';
import { Button } from '../../components/ui/button';

interface RichTextToolbarProps {
  currentFocusedElement: HTMLElement | null;
  activeFormats: Set<string>;
  onCommand: (command: string, value?: string) => void;
  onPrint: () => void;
  onImageUpload: () => void;
  onGeneratePdf: () => void;
  onSave?: () => void;
}

const RichTextToolbar: React.FC<RichTextToolbarProps> = React.memo(({
  currentFocusedElement,
  activeFormats,
  onCommand,
  onPrint,
  onImageUpload,
  onGeneratePdf,
  onSave
}) => {
  const isActive = (format: string) => activeFormats.has(format);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCommand('foreColor', e.target.value);
  };

  return (
    <div className="w-[210mm] mx-auto mb-4 bg-gray-100 border-2 border-gray-400 rounded-lg p-3 shadow-md print:hidden" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
      {/* Text Formatting */}
      <div style={{ display: 'flex', gap: '4px', borderRight: '2px solid #9ca3af', paddingRight: '8px' }}>
        <button
          onClick={() => onCommand('bold')}
          disabled={!currentFocusedElement}
          title="Bold (Ctrl+B)"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('bold') ? '#3b82f6' : '#ffffff',
            color: isActive('bold') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '16px'
          }}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCommand('italic')}
          disabled={!currentFocusedElement}
          title="Italic (Ctrl+I)"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('italic') ? '#3b82f6' : '#ffffff',
            color: isActive('italic') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontStyle: 'italic',
            fontSize: '16px'
          }}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCommand('underline')}
          disabled={!currentFocusedElement}
          title="Underline (Ctrl+U)"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('underline') ? '#3b82f6' : '#ffffff',
            color: isActive('underline') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'underline',
            fontSize: '16px'
          }}
        >
          <Underline className="w-4 h-4" />
        </button>
      </div>

      {/* Alignment */}
      <div style={{ display: 'flex', gap: '4px', borderRight: '2px solid #9ca3af', paddingRight: '8px' }}>
        <button
          onClick={() => onCommand('justifyLeft')}
          disabled={!currentFocusedElement}
          title="Align Left"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('justifyLeft') ? '#3b82f6' : '#ffffff',
            color: isActive('justifyLeft') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCommand('justifyCenter')}
          disabled={!currentFocusedElement}
          title="Align Center"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('justifyCenter') ? '#3b82f6' : '#ffffff',
            color: isActive('justifyCenter') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCommand('justifyRight')}
          disabled={!currentFocusedElement}
          title="Align Right"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('justifyRight') ? '#3b82f6' : '#ffffff',
            color: isActive('justifyRight') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <AlignRight className="w-4 h-4" />
        </button>
      </div>

      {/* Lists */}
      <div style={{ display: 'flex', gap: '4px', borderRight: '2px solid #9ca3af', paddingRight: '8px' }}>
        <button
          onClick={() => onCommand('insertUnorderedList')}
          disabled={!currentFocusedElement}
          title="Bullet List"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('insertUnorderedList') ? '#3b82f6' : '#ffffff',
            color: isActive('insertUnorderedList') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCommand('insertOrderedList')}
          disabled={!currentFocusedElement}
          title="Numbered List"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: isActive('insertOrderedList') ? '#3b82f6' : '#ffffff',
            color: isActive('insertOrderedList') ? '#ffffff' : '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
      </div>

      {/* Link & Image */}
      <div style={{ display: 'flex', gap: '4px', borderRight: '2px solid #9ca3af', paddingRight: '8px' }}>
        <button
          onClick={() => {
            const url = prompt('Enter URL:');
            if (url) onCommand('createLink', url);
          }}
          disabled={!currentFocusedElement}
          title="Insert Link"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: '#ffffff',
            color: '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          onClick={onImageUpload}
          disabled={!currentFocusedElement}
          title="Insert Image"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            backgroundColor: '#ffffff',
            color: '#000000',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Image className="w-4 h-4" />
        </button>
      </div>

      {/* Color Picker */}
      <div style={{ display: 'flex', gap: '4px', borderRight: '2px solid #9ca3af', paddingRight: '8px' }}>
        <input
          type="color"
          onChange={handleColorChange}
          disabled={!currentFocusedElement}
          title="Text Color"
          style={{
            width: '36px',
            height: '36px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: currentFocusedElement ? 'pointer' : 'not-allowed',
            opacity: currentFocusedElement ? '1' : '0.5',
            padding: '2px'
          }}
        />
      </div>

      {/* Save Button - Only visible when onSave is provided */}
      {onSave && (
        <button
          onClick={onSave}
          title="Save Checklist Data"
          style={{
            width: '36px',
            height: '36px',
            padding: '0',
            border: '1px solid #16a34a',
            borderRadius: '4px',
            backgroundColor: '#22c55e',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Save className="w-4 h-4" />
        </button>
      )}

      {/* Print */}
      <button
        onClick={onPrint}
        title="Print"
        style={{
          width: '36px',
          height: '36px',
          padding: '0',
          border: '1px solid #7c3aed',
          borderRadius: '4px',
          backgroundColor: '#9333ea',
          color: '#ffffff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Printer className="w-4 h-4" />
      </button>

      {/* PDF Generation */}
      {/* <button
        onClick={onGeneratePdf}
        title="Generate PDF"
        style={{
          width: '36px',
          height: '36px',
          padding: '0',
          border: '1px solid #7c3aed',
          borderRadius: '4px',
          backgroundColor: '#9333ea',
          color: '#ffffff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <FileDown className="w-4 h-4" />
      </button> */}
    </div>
  );
});

RichTextToolbar.displayName = 'RichTextToolbar';

export default RichTextToolbar;