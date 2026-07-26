/**
 * ANNEXURE Module - Rich Text Editor Hook
 * 
 * Manages rich text editing state and commands for contentEditable fields
 * Provides formatting controls (bold, italic, underline, alignment, etc.)
 * 
 * TODO: Enhancement Ideas
 * - Add command history for undo/redo
 * - Implement collaborative editing with WebSockets
 * - Add custom keyboard shortcuts
 * - Support markdown import/export
 */

import { useState, useCallback } from 'react';

interface UseAnnexureRichTextReturn {
  currentFocusedElement: HTMLElement | null;
  activeFormats: Set<string>;
  setCurrentFocusedElement: (element: HTMLElement | null) => void;
  execCommand: (command: string, value?: string) => void;
  updateFormatStates: () => void;
}

export const useAnnexureRichText = (): UseAnnexureRichTextReturn => {
  const [currentFocusedElement, setCurrentFocusedElement] = useState<HTMLElement | null>(null);
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  /**
   * Update active format states based on current cursor position
   */
  const updateFormatStates = useCallback(() => {
    if (currentFocusedElement) {
      const formats = new Set<string>();
      
      // Check standard text formatting
      if (document.queryCommandState('bold')) formats.add('bold');
      if (document.queryCommandState('italic')) formats.add('italic');
      if (document.queryCommandState('underline')) formats.add('underline');
      
      // Check alignment (these may not work in all browsers)
      if (document.queryCommandState('justifyLeft')) formats.add('justifyLeft');
      if (document.queryCommandState('justifyCenter')) formats.add('justifyCenter');
      if (document.queryCommandState('justifyRight')) formats.add('justifyRight');
      
      // Check lists
      if (document.queryCommandState('insertUnorderedList')) formats.add('insertUnorderedList');
      if (document.queryCommandState('insertOrderedList')) formats.add('insertOrderedList');
      
      setActiveFormats(formats);
    }
  }, [currentFocusedElement]);

  /**
   * Execute formatting command on focused element
   */
  const execCommand = useCallback((command: string, value?: string) => {
    if (currentFocusedElement) {
      document.execCommand(command, false, value);
      currentFocusedElement.focus();
      updateFormatStates();
    }
  }, [currentFocusedElement, updateFormatStates]);

  return {
    currentFocusedElement,
    activeFormats,
    setCurrentFocusedElement,
    execCommand,
    updateFormatStates
  };
};
