/**
 * Auto-Save Hook
 * 
 * Provides auto-save functionality with debouncing
 * Features:
 * - Automatic saving after period of inactivity
 * - Manual save trigger
 * - Save status tracking
 * - LocalStorage persistence (temporary, before DB integration)
 * 
 * TODO: Database Integration
 * - Replace localStorage with API calls
 * - Implement optimistic updates
 * - Add conflict resolution
 * - Implement save queue for offline support
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { SurveyFieldData } from '../data/surveyData';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface AutoSaveOptions {
  enabled?: boolean;
  debounceDelay?: number;
}

const STORAGE_PREFIX = 'survey-report-';

/**
 * Load saved data from localStorage
 * TODO: Replace with API call to fetch from database
 */
export function loadSavedData(reportId: string): SurveyFieldData | null {
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + reportId);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Error loading saved data:', error);
    return null;
  }
}

/**
 * Save data to localStorage
 * TODO: Replace with API call to save to database
 */
function saveData(reportId: string, data: SurveyFieldData): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      localStorage.setItem(STORAGE_PREFIX + reportId, JSON.stringify(data));
      // Simulate network delay
      setTimeout(resolve, 300);
    } catch (error) {
      reject(error);
    }
  });
}

export function useAutoSave(
  data: SurveyFieldData,
  reportId: string,
  options: AutoSaveOptions = {}
) {
  const { enabled = true, debounceDelay = 2000 } = options;

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const debounceTimerRef = useRef<NodeJS.Timeout>();
  const lastDataRef = useRef<string>(JSON.stringify(data));

  /**
   * Perform save operation
   */
  const performSave = useCallback(async () => {
    setSaveStatus('saving');
    setHasUnsavedChanges(false);

    try {
      await saveData(reportId, data);
      setSaveStatus('saved');
      setLastSaved(new Date());
      lastDataRef.current = JSON.stringify(data);
      
      // Reset to idle after 3 seconds
      setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);
    } catch (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
      setHasUnsavedChanges(true);
    }
  }, [data, reportId]);

  /**
   * Trigger immediate save (bypass debounce)
   */
  const triggerSave = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    performSave();
  }, [performSave]);

  /**
   * Auto-save effect with debouncing
   */
  useEffect(() => {
    if (!enabled) return;

    const currentData = JSON.stringify(data);
    if (currentData === lastDataRef.current) return;

    setHasUnsavedChanges(true);

    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer
    debounceTimerRef.current = setTimeout(() => {
      performSave();
    }, debounceDelay);

    // Cleanup
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [data, enabled, debounceDelay, performSave]);

  return {
    saveStatus,
    lastSaved,
    hasUnsavedChanges,
    triggerSave,
  };
}
