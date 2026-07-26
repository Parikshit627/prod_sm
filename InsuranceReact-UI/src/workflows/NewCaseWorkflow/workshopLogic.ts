/**
 * NewCaseWorkflow - Workshop Logic
 * Handles workshop search and autocomplete
 */

import { apiService } from '../../services/api-service';
import { WorkshopData } from './types';
import { formatWorkshopAddress } from './formHelpers';

/**
 * Fetch workshops by name
 * Based on Angular code lines 597-622
 * 
 * Logic:
 * - Call API with workshop name search term
 * - Filter results client-side by workshop_name (case-insensitive)
 * - Return array of matching workshops
 */
export const fetchWorkshops = async (
  searchText: string
): Promise<WorkshopData[]> => {
  console.log('[workshopLogic] fetchWorkshops called with search:', searchText);

  try {
    console.log('[workshopLogic] Calling API to fetch workshops');
    
    const response = await apiService.Workshop_Details({
      workShopName: searchText,
    });

    console.log('[workshopLogic] API response:', response);

    if (response.httpStatus === 'OK' && response.data) {
      // Filter results by workshop name (case-insensitive)
      const filtered = response.data.filter((item: WorkshopData) =>
        item.workshop_name.toLowerCase().includes(searchText.toLowerCase())
      );

      console.log('[workshopLogic] Filtered workshops:', filtered);
      return filtered;
    } else {
      console.log('[workshopLogic] No workshops found');
      return [];
    }
  } catch (error) {
    console.error('[workshopLogic] API error:', error);
    throw new Error('Failed to fetch workshop data');
  }
};

/**
 * Handle workshop selection
 * Based on Angular code lines 624-640
 * 
 * Logic:
 * - Find selected workshop from filtered list
 * - Auto-fill all location fields: name, address, mobile, email
 * - Format address as: "address, District: city, State: state, pincode"
 */
export const handleWorkshopSelection = (
  selectedWorkshopName: string,
  filteredWorkshops: WorkshopData[]
): {
  locationName: string;
  locationAddress: string;
  locationMobile: string;
  locationEmail: string;
} | null => {
  console.log('[workshopLogic] handleWorkshopSelection called');
  console.log('[workshopLogic] Selected workshop name:', selectedWorkshopName);
  console.log('[workshopLogic] Filtered workshops:', filteredWorkshops);

  const selectedWorkshop = filteredWorkshops.find(
    (item) => item.workshop_name === selectedWorkshopName
  );

  if (!selectedWorkshop) {
    console.log('[workshopLogic] Selected workshop not found');
    return null;
  }

  console.log('[workshopLogic] Selected workshop:', selectedWorkshop);

  const formattedAddress = formatWorkshopAddress(selectedWorkshop);

  return {
    locationName: selectedWorkshop.workshop_name,
    locationAddress: formattedAddress,
    locationMobile: selectedWorkshop.phnNo || '',
    locationEmail: selectedWorkshop.email || '',
  };
};

/**
 * Handle workshop input focus
 * Based on Angular code lines 577-583
 * 
 * Logic:
 * - On first focus, fetch all workshops (empty search)
 * - Use flag to prevent fetching multiple times
 */
export const handleWorkshopFocus = async (
  hasFetchedWorkshops: boolean
): Promise<{ workshops: WorkshopData[]; shouldSetFlag: boolean }> => {
  console.log('[workshopLogic] handleWorkshopFocus called');
  console.log('[workshopLogic] Has fetched workshops:', hasFetchedWorkshops);

  if (!hasFetchedWorkshops) {
    console.log('[workshopLogic] First focus, fetching all workshops');
    const workshops = await fetchWorkshops('');
    return { workshops, shouldSetFlag: true };
  }

  console.log('[workshopLogic] Already fetched workshops, skipping');
  return { workshops: [], shouldSetFlag: false };
};

/**
 * Handle workshop input change
 * Based on Angular code lines 585-593
 * 
 * Logic:
 * - If input has value, fetch workshops matching the input
 * - If input is empty, fetch all workshops
 */
export const handleWorkshopInput = async (
  inputValue: string
): Promise<WorkshopData[]> => {
  console.log('[workshopLogic] handleWorkshopInput called with:', inputValue);

  if (inputValue) {
    console.log('[workshopLogic] Fetching workshops matching input');
    return await fetchWorkshops(inputValue);
  } else {
    console.log('[workshopLogic] Empty input, fetching all workshops');
    return await fetchWorkshops('');
  }
};

console.log('[NewCaseWorkflow/workshopLogic] Workshop logic functions loaded');
