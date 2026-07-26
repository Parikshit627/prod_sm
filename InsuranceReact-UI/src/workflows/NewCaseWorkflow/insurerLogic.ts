/**
 * NewCaseWorkflow - Insurer Logic
 * Handles insurer abbreviation search and autocomplete
 */

import { apiService } from '../../services/api-service';
import { InsurerData } from './types';
import { formatInsurerAddress } from './formHelpers';

/**
 * Fetch insurers by abbreviation
 * Based on Angular code lines 432-452
 * 
 * Logic:
 * - Call API with abbreviation as search term
 * - Filter results client-side by abbreviation (case-insensitive)
 * - Return array of matching insurers
 */
export const fetchInsurersByAbbreviation = async (
  abbreviation: string
): Promise<InsurerData[]> => {
  console.log('[insurerLogic] fetchInsurersByAbbreviation called with:', abbreviation);

  if (!abbreviation) {
    console.log('[insurerLogic] Empty abbreviation, returning empty array');
    return [];
  }

  try {
    console.log('[insurerLogic] Calling API to fetch insurers');
    
    const response = await apiService.Basic_Abbreviation({
      abbreviation: abbreviation,
    });

    console.log('[insurerLogic] API response:', response);

    if (response.httpStatus === 'OK' && response.data?.length > 0) {
      // Filter results by abbreviation (case-insensitive)
      const filtered = response.data.filter((item: InsurerData) =>
        item.abbreviation.toLowerCase().includes(abbreviation.toLowerCase())
      );

      console.log('[insurerLogic] Filtered insurers:', filtered);
      return filtered;
    } else {
      console.log('[insurerLogic] No insurers found');
      return [];
    }
  } catch (error) {
    console.error('[insurerLogic] API error:', error);
    throw new Error('Failed to fetch insurer data');
  }
};

/**
 * Handle insurer selection
 * Based on Angular code lines 454-477
 * 
 * Logic:
 * - Find selected insurer from filtered list
 * - Auto-fill insurer name and formatted address
 * - Clear office fields (will be populated when offices are fetched)
 * - Return insurer details and formatted address for form updates
 */
export const handleInsurerSelection = (
  selectedAbbreviation: string,
  filteredInsurers: InsurerData[]
): {
  insurerName: string;
  formattedAddress: string;
  shouldFetchOffices: boolean;
} | null => {
  console.log('[insurerLogic] handleInsurerSelection called');
  console.log('[insurerLogic] Selected abbreviation:', selectedAbbreviation);
  console.log('[insurerLogic] Filtered insurers:', filteredInsurers);

  const selectedInsurer = filteredInsurers.find(
    (insurer) => insurer.abbreviation === selectedAbbreviation
  );

  if (!selectedInsurer) {
    console.log('[insurerLogic] Selected insurer not found');
    return null;
  }

  console.log('[insurerLogic] Selected insurer:', selectedInsurer);

  const insurerName = selectedInsurer.insurer;
  const formattedAddress = formatInsurerAddress(selectedInsurer);

  console.log('[insurerLogic] Insurer name:', insurerName);
  console.log('[insurerLogic] Formatted address:', formattedAddress);

  return {
    insurerName,
    formattedAddress,
    shouldFetchOffices: true, // Trigger office code fetches
  };
};

/**
 * Handle insurer abbreviation input change
 * Based on Angular code lines 409-430
 * 
 * Logic:
 * - If abbreviation is empty, clear all related fields
 * - If abbreviation has value, trigger API call to fetch insurers
 */
export const handleInsurerAbbreviationInput = async (
  abbreviation: string,
  onClear: () => void
): Promise<InsurerData[]> => {
  console.log('[insurerLogic] handleInsurerAbbreviationInput called with:', abbreviation);

  if (!abbreviation) {
    console.log('[insurerLogic] Empty abbreviation, clearing related fields');
    onClear();
    return [];
  }

  console.log('[insurerLogic] Fetching insurers for abbreviation:', abbreviation);
  return await fetchInsurersByAbbreviation(abbreviation);
};

console.log('[NewCaseWorkflow/insurerLogic] Insurer logic functions loaded');
