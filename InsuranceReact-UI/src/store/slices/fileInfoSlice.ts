import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * Redux slice to manage generated PDF files information
 * Stores base64 strings of generated PDFs for each page/tab combination
 */

// ===== TYPE DEFINITIONS =====

/**
 * Represents a single file entry
 */
export interface FileEntry {
  page: string;          // e.g., "Preliminary Stage"
  tab: string;           // e.g., "About Claim"
  index: number;         // Tab ordering index
  fileBase64: string;    // Base64 data URI string of the PDF
  generatedAt?: string;  // ISO timestamp when PDF was generated
  fileSizeKB?: string;   // File size in KB
}

/**
 * State structure for fileInfo
 */
interface FileInfoState {
  files: FileEntry[];
}

// ===== INITIAL STATE =====

const initialState: FileInfoState = {
  files: [
    // Preliminary Stage - 4 tabs
    // Annexure - 2 tabs
    {
      page: 'Annexure',
      tab: 'Cover-Page',
      index: 0,
      fileBase64: '',
    },
    {
      page: 'Annexure',
      tab: 'Check-List',
      index: 1,
      fileBase64: '',
    },
    {
      page: 'Preliminary Stage',
      tab: 'About Claim',
      index: 2,
      fileBase64: '',
    },
    {
      page: 'Preliminary Stage',
      tab: 'About Policy',
      index: 3,
      fileBase64: '',
    },
    {
      page: 'Preliminary Stage',
      tab: 'About Loss',
      index: 4,
      fileBase64: '',
    },
    // {
    //   page: 'Preliminary Stage',
    //   tab: 'Communication',
    //   index: 3,
    //   fileBase64: '',
    // },
    // Assessment - 1 tab
    {
      page: 'Assessment',
      tab: 'Assessment',
      index: 5,
      fileBase64: '',
    },
    // Conclusion - 1 tab
    {
      page: 'Conclusion',
      tab: 'Conclusion',
      index: 6,
      fileBase64: '',
    },
    // Schedule - 2 tabs
    {
      page: 'Schedule',
      tab: 'Schedule',
      index: 7,
      fileBase64: '',
    },
    {
      page: 'Schedule',
      tab: 'Parameters',
      index: 8,
      fileBase64: '',
    },

    // Billing - 1 tab
    // {
    //   page: 'Billing',
    //   tab: 'Invoice',
    //   index: 10,
    //   fileBase64: '',
    // },
  ],
};

// ===== SLICE DEFINITION =====

const fileInfoSlice = createSlice({
  name: 'fileInfo',
  initialState,
  reducers: {
    /**
     * Update the fileBase64 for a specific page and tab
     * @param state - Current state
     * @param action - Payload containing page, tab, and base64 string
     */
    updateFileBase64: (
      state,
      action: PayloadAction<{
        page: string;
        tab: string;
        fileBase64: string;
        fileSizeKB?: string;
      }>
    ) => {
      console.log('[fileInfoSlice] === UPDATE FILE BASE64 ===');
      console.log('[fileInfoSlice] Page:', action.payload.page);
      console.log('[fileInfoSlice] Tab:', action.payload.tab);
      console.log('[fileInfoSlice] Base64 length:', action.payload.fileBase64.length);
      console.log('[fileInfoSlice] File size:', action.payload.fileSizeKB || 'Not provided');

      const fileEntry = state.files.find(
        (f) => f.page === action.payload.page && f.tab === action.payload.tab
      );

      if (fileEntry) {
        fileEntry.fileBase64 = action.payload.fileBase64;
        fileEntry.generatedAt = new Date().toISOString();
        fileEntry.fileSizeKB = action.payload.fileSizeKB;
        console.log('[fileInfoSlice] ✓ File entry updated successfully');
        console.log('[fileInfoSlice] Generated at:', fileEntry.generatedAt);

        // Log the entire state with truncated base64 strings
        console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
        const stateSnapshot = state.files.map(file => ({
          ...file,
          fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
        }));
        console.log(JSON.stringify(stateSnapshot, null, 2));
        console.log('[fileInfoSlice] =====================================================');
      } else {
        console.error('[fileInfoSlice] ✗ File entry not found for:', {
          page: action.payload.page,
          tab: action.payload.tab,
        });
      }
    },

    /**
     * Update file info by index
     * Useful when you have the index from tab configuration
     * @param state - Current state
     * @param action - Payload containing index and base64 string
     */
    updateFileByIndex: (
      state,
      action: PayloadAction<{
        page: string;
        index: number;
        fileBase64: string;
        fileSizeKB?: string;
      }>
    ) => {
      console.log('[fileInfoSlice] === UPDATE FILE BY INDEX ===');
      console.log('[fileInfoSlice] Page:', action.payload.page);
      console.log('[fileInfoSlice] Index:', action.payload.index);
      console.log('[fileInfoSlice] Base64 length:', action.payload.fileBase64.length);

      const fileEntry = state.files.find(
        (f) => f.page === action.payload.page && f.index === action.payload.index
      );

      if (fileEntry) {
        fileEntry.fileBase64 = action.payload.fileBase64;
        fileEntry.generatedAt = new Date().toISOString();
        fileEntry.fileSizeKB = action.payload.fileSizeKB;
        console.log('[fileInfoSlice] ✓ File entry updated successfully');
        console.log('[fileInfoSlice] Tab:', fileEntry.tab);
        console.log('[fileInfoSlice] Generated at:', fileEntry.generatedAt);

        // Log the entire state with truncated base64 strings
        console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
        const stateSnapshot = state.files.map(file => ({
          ...file,
          fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
        }));
        console.log(JSON.stringify(stateSnapshot, null, 2));
        console.log('[fileInfoSlice] =====================================================');
      } else {
        console.error('[fileInfoSlice] ✗ File entry not found for index:', action.payload.index);
      }
    },

    /**
     * Clear the fileBase64 for a specific page and tab
     * @param state - Current state
     * @param action - Payload containing page and tab
     */
    clearFileBase64: (
      state,
      action: PayloadAction<{
        page: string;
        tab: string;
      }>
    ) => {
      console.log('[fileInfoSlice] === CLEAR FILE BASE64 ===');
      console.log('[fileInfoSlice] Page:', action.payload.page);
      console.log('[fileInfoSlice] Tab:', action.payload.tab);

      const fileEntry = state.files.find(
        (f) => f.page === action.payload.page && f.tab === action.payload.tab
      );

      if (fileEntry) {
        fileEntry.fileBase64 = '';
        fileEntry.generatedAt = undefined;
        fileEntry.fileSizeKB = undefined;
        console.log('[fileInfoSlice] ✓ File base64 cleared successfully');

        // Log the entire state with truncated base64 strings
        console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
        const stateSnapshot = state.files.map(file => ({
          ...file,
          fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
        }));
        console.log(JSON.stringify(stateSnapshot, null, 2));
        console.log('[fileInfoSlice] =====================================================');
      } else {
        console.error('[fileInfoSlice] ✗ File entry not found');
      }
    },

    /**
     * Clear all fileBase64 strings for a specific page
     * @param state - Current state
     * @param action - Payload containing page name
     */
    clearPageFiles: (state, action: PayloadAction<string>) => {
      console.log('[fileInfoSlice] === CLEAR PAGE FILES ===');
      console.log('[fileInfoSlice] Page:', action.payload);

      const pageFiles = state.files.filter((f) => f.page === action.payload);

      pageFiles.forEach((file) => {
        file.fileBase64 = '';
        file.generatedAt = undefined;
        file.fileSizeKB = undefined;
      });

      console.log('[fileInfoSlice] ✓ Cleared', pageFiles.length, 'file entries');

      // Log the entire state with truncated base64 strings
      console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
      const stateSnapshot = state.files.map(file => ({
        ...file,
        fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
      }));
      console.log(JSON.stringify(stateSnapshot, null, 2));
      console.log('[fileInfoSlice] =====================================================');
    },

    /**
     * Clear all fileBase64 strings (reset all files)
     * @param state - Current state
     */
    clearAllFiles: (state) => {
      console.log('[fileInfoSlice] === CLEAR ALL FILES ===');

      state.files.forEach((file) => {
        file.fileBase64 = '';
        file.generatedAt = undefined;
        file.fileSizeKB = undefined;
      });

      console.log('[fileInfoSlice] ✓ All file entries cleared');

      // Log the entire state with truncated base64 strings
      console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
      const stateSnapshot = state.files.map(file => ({
        ...file,
        fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
      }));
      console.log(JSON.stringify(stateSnapshot, null, 2));
      console.log('[fileInfoSlice] =====================================================');
    },

    /**
     * Add a new file entry (for dynamic pages/tabs)
     * @param state - Current state
     * @param action - Payload containing new file entry
     */
    addFileEntry: (
      state,
      action: PayloadAction<{
        page: string;
        tab: string;
        index: number;
      }>
    ) => {
      console.log('[fileInfoSlice] === ADD FILE ENTRY ===');
      console.log('[fileInfoSlice] Page:', action.payload.page);
      console.log('[fileInfoSlice] Tab:', action.payload.tab);
      console.log('[fileInfoSlice] Index:', action.payload.index);

      // Check if entry already exists
      const exists = state.files.some(
        (f) =>
          f.page === action.payload.page &&
          f.tab === action.payload.tab &&
          f.index === action.payload.index
      );

      if (!exists) {
        state.files.push({
          page: action.payload.page,
          tab: action.payload.tab,
          index: action.payload.index,
          fileBase64: '',
        });
        console.log('[fileInfoSlice] ✓ New file entry added');

        // Log the entire state with truncated base64 strings
        console.log('[fileInfoSlice] ========== CURRENT REDUX STATE (fileInfo) ==========');
        const stateSnapshot = state.files.map(file => ({
          ...file,
          fileBase64: file.fileBase64 ? file.fileBase64.substring(0, 10) + '...' : ''
        }));
        console.log(JSON.stringify(stateSnapshot, null, 2));
        console.log('[fileInfoSlice] =====================================================');
      } else {
        console.log('[fileInfoSlice] ⚠ File entry already exists, skipping');
      }
    },
  },
});

// ===== EXPORTS =====

export const {
  updateFileBase64,
  updateFileByIndex,
  clearFileBase64,
  clearPageFiles,
  clearAllFiles,
  addFileEntry,
} = fileInfoSlice.actions;

export default fileInfoSlice.reducer;