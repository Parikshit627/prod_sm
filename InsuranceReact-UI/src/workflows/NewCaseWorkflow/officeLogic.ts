/**
 * NewCaseWorkflow - Office Logic
 * Handles deputing office and underwriting office autocomplete
 */

import { apiService } from '../../services/api-service';
import { OfficeData } from './types';

/**
 * Fetch deputing offices by abbreviation
 * Based on Angular code lines 486-511
 * 
 * Logic:
 * - Call API with insurer abbreviation (not office code itself)
 * - Store all offices for client-side filtering
 * - Return all offices
 */
export const fetchDeputingOffices = async (
  insurerAbbreviation: string
): Promise<OfficeData[]> => {
  console.log('[officeLogic] fetchDeputingOffices called with abbreviation:', insurerAbbreviation);

  if (!insurerAbbreviation) {
    console.log('[officeLogic] Empty abbreviation, returning empty array');
    return [];
  }

  try {
    console.log('[officeLogic] Calling API to fetch deputing offices');
    
    const response = await apiService.Basic_Office_Code({
      officeCode: insurerAbbreviation,
    });

    console.log('[officeLogic] API response:', response);

    if (response.httpStatus === 'OK' && response.data?.length > 0) {
      console.log('[officeLogic] Fetched offices:', response.data);
      return response.data;
    } else {
      console.log('[officeLogic] No offices found');
      return [];
    }
  } catch (error) {
    console.error('[officeLogic] API error:', error);
    throw new Error('Failed to fetch office data');
  }
};

/**
 * Fetch underwriting offices by abbreviation
 * Based on Angular code lines 535-560
 * 
 * Logic: Same as deputing offices but different API endpoint
 */
export const fetchUnderwritingOffices = async (
  insurerAbbreviation: string
): Promise<OfficeData[]> => {
  console.log('[officeLogic] fetchUnderwritingOffices called with abbreviation:', insurerAbbreviation);

  if (!insurerAbbreviation) {
    console.log('[officeLogic] Empty abbreviation, returning empty array');
    return [];
  }

  try {
    console.log('[officeLogic] Calling API to fetch underwriting offices');
    
    const response = await apiService.Basic_Underwritting_Office_Code({
      officeCode: insurerAbbreviation,
    });

    console.log('[officeLogic] API response:', response);

    if (response.httpStatus === 'OK' && response.data?.length > 0) {
      console.log('[officeLogic] Fetched underwriting offices:', response.data);
      return response.data;
    } else {
      console.log('[officeLogic] No underwriting offices found');
      return [];
    }
  } catch (error) {
    console.error('[officeLogic] API error:', error);
    throw new Error('Failed to fetch underwriting office data');
  }
};

/**
 * Filter offices by search term (client-side)
 * Based on Angular code lines 278-284
 * 
 * Logic:
 * - Filter by office_code OR office_name (case-insensitive)
 */
export const filterOffices = (
  allOffices: OfficeData[],
  searchTerm: string
): OfficeData[] => {
  console.log('[officeLogic] filterOffices called');
  console.log('[officeLogic] All offices count:', allOffices.length);
  console.log('[officeLogic] Search term:', searchTerm);

  if (!searchTerm) {
    console.log('[officeLogic] Empty search term, returning all offices');
    return allOffices;
  }

  const filterValue = searchTerm.toLowerCase();
  const filtered = allOffices.filter(office =>
    office.office_code.toLowerCase().includes(filterValue) ||
    office.office_name.toLowerCase().includes(filterValue)
  );

  console.log('[officeLogic] Filtered offices count:', filtered.length);
  return filtered;
};

/**
 * Handle deputing office selection
 * Based on Angular code lines 513-526
 * 
 * Logic:
 * - Find selected office by office_code
 * - Return office name and address for form update
 */
export const handleDeputingOfficeSelection = (
  selectedOfficeCode: string,
  allOffices: OfficeData[]
): {
  officeName: string;
  officeAddress: string;
} | null => {
  console.log('[officeLogic] handleDeputingOfficeSelection called');
  console.log('[officeLogic] Selected office code:', selectedOfficeCode);

  const selectedOffice = allOffices.find(
    (office) => office.office_code === selectedOfficeCode
  );

  if (!selectedOffice) {
    console.log('[officeLogic] Selected office not found');
    return null;
  }

  console.log('[officeLogic] Selected office:', selectedOffice);

  return {
    officeName: selectedOffice.office_name,
    officeAddress: selectedOffice.address,
  };
};

/**
 * Handle underwriting office selection
 * Based on Angular code lines 562-575
 * 
 * Logic: Same as deputing office selection
 */
export const handleUnderwritingOfficeSelection = (
  selectedOfficeCode: string,
  allOffices: OfficeData[]
): {
  officeName: string;
  officeAddress: string;
} | null => {
  console.log('[officeLogic] handleUnderwritingOfficeSelection called');
  console.log('[officeLogic] Selected office code:', selectedOfficeCode);

  const selectedOffice = allOffices.find(
    (office) => office.office_code === selectedOfficeCode
  );

  if (!selectedOffice) {
    console.log('[officeLogic] Selected underwriting office not found');
    return null;
  }

  console.log('[officeLogic] Selected underwriting office:', selectedOffice);

  return {
    officeName: selectedOffice.office_name,
    officeAddress: selectedOffice.address,
  };
};

/**
 * Should fetch offices on input click
 * Based on Angular code lines 479-484
 * 
 * Logic:
 * - Only fetch if insurer abbreviation is set AND offices not already loaded
 */
export const shouldFetchOfficesOnClick = (
  insurerAbbreviation: string,
  officesAlreadyLoaded: boolean
): boolean => {
  console.log('[officeLogic] shouldFetchOfficesOnClick called');
  console.log('[officeLogic] Insurer abbreviation:', insurerAbbreviation);
  console.log('[officeLogic] Offices already loaded:', officesAlreadyLoaded);

  const shouldFetch = !!insurerAbbreviation && !officesAlreadyLoaded;
  console.log('[officeLogic] Should fetch:', shouldFetch);

  return shouldFetch;
};

console.log('[NewCaseWorkflow/officeLogic] Office logic functions loaded');
