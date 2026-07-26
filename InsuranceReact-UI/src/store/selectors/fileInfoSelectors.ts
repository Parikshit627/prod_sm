import { RootState } from '../store';
import { FileEntry } from '../slices/fileInfoSlice';

/**
 * Selectors for fileInfo state
 * Provides convenient access to generated PDF file information
 */

/**
 * Get all file entries
 */
export const selectAllFiles = (state: RootState): FileEntry[] => {
  return state.fileInfo.files;
};

/**
 * Get all files for a specific page
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 */
export const selectFilesByPage = (state: RootState, page: string): FileEntry[] => {
  return state.fileInfo.files.filter((file) => file.page === page);
};

/**
 * Get a specific file entry by page and tab
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param tab - Tab name (e.g., "About Claim")
 */
export const selectFileByPageAndTab = (
  state: RootState,
  page: string,
  tab: string
): FileEntry | undefined => {
  return state.fileInfo.files.find((file) => file.page === page && file.tab === tab);
};

/**
 * Get a specific file entry by page and index
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param index - Tab index
 */
export const selectFileByPageAndIndex = (
  state: RootState,
  page: string,
  index: number
): FileEntry | undefined => {
  return state.fileInfo.files.find((file) => file.page === page && file.index === index);
};

/**
 * Get the base64 string for a specific file
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param tab - Tab name (e.g., "About Claim")
 */
export const selectFileBase64 = (
  state: RootState,
  page: string,
  tab: string
): string => {
  const file = selectFileByPageAndTab(state, page, tab);
  return file?.fileBase64 || '';
};

/**
 * Check if a specific file has been generated (has base64 data)
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param tab - Tab name (e.g., "About Claim")
 */
export const selectIsFileGenerated = (
  state: RootState,
  page: string,
  tab: string
): boolean => {
  const file = selectFileByPageAndTab(state, page, tab);
  return !!file?.fileBase64 && file.fileBase64.length > 0;
};

/**
 * Get all files for Preliminary Stage
 * Convenience selector for the most commonly used page
 */
export const selectPreliminaryStageFiles = (state: RootState): FileEntry[] => {
  return selectFilesByPage(state, 'Preliminary Stage');
};

/**
 * Get count of generated files for a specific page
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 */
export const selectGeneratedFilesCount = (state: RootState, page: string): number => {
  const pageFiles = selectFilesByPage(state, page);
  return pageFiles.filter((file) => file.fileBase64 && file.fileBase64.length > 0).length;
};

/**
 * Get count of total files for a specific page
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 */
export const selectTotalFilesCount = (state: RootState, page: string): number => {
  return selectFilesByPage(state, page).length;
};

/**
 * Check if all files for a page have been generated
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 */
export const selectAreAllFilesGenerated = (state: RootState, page: string): boolean => {
  const pageFiles = selectFilesByPage(state, page);
  if (pageFiles.length === 0) return false;
  return pageFiles.every((file) => file.fileBase64 && file.fileBase64.length > 0);
};

/**
 * Get generation timestamp for a specific file
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param tab - Tab name (e.g., "About Claim")
 */
export const selectFileGeneratedAt = (
  state: RootState,
  page: string,
  tab: string
): string | undefined => {
  const file = selectFileByPageAndTab(state, page, tab);
  return file?.generatedAt;
};

/**
 * Get file size for a specific file
 * @param state - Redux state
 * @param page - Page name (e.g., "Preliminary Stage")
 * @param tab - Tab name (e.g., "About Claim")
 */
export const selectFileSize = (
  state: RootState,
  page: string,
  tab: string
): string | undefined => {
  const file = selectFileByPageAndTab(state, page, tab);
  return file?.fileSizeKB;
};
