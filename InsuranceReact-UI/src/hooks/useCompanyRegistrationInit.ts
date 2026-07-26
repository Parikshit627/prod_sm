import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setCompanyRegistrationLoading,
  setCompanyRegistrationError,
  setCompanyRegistrationData,
} from '../store/slices/companyRegistrationSlice';
import { accountService } from '../services/account-service';

/**
 * Custom hook to initialize company registration data on app load
 * - Checks localStorage for companyGenId
 * - If companyGenId exists, calls the API to fetch company registration details
 * - Filters out null values and stores only non-null data in Redux
 * - Only runs once when the app loads or when user logs in
 */
export const useCompanyRegistrationInit = () => {
  const dispatch = useAppDispatch();
  const { isFetched, isLoading } = useAppSelector((state) => state.companyRegistration);

  useEffect(() => {
    console.log('[useCompanyRegistrationInit] Hook initialized');
    console.log('[useCompanyRegistrationInit] isFetched:', isFetched);
    console.log('[useCompanyRegistrationInit] isLoading:', isLoading);

    // Don't fetch if already fetched or currently loading
    if (isFetched || isLoading) {
      console.log('[useCompanyRegistrationInit] Already fetched or loading, skipping...');
      return;
    }

    const fetchCompanyRegistration = async () => {
      console.log('[useCompanyRegistrationInit] Checking localStorage for companyGenId...');
      
      // Get companyGenId from localStorage
      const companyGenId = localStorage.getItem('companyGenId');
      console.log('[useCompanyRegistrationInit] companyGenId from localStorage:', companyGenId);

      // If no companyGenId, user needs to login first
      if (!companyGenId) {
        console.log('[useCompanyRegistrationInit] No companyGenId found in localStorage');
        console.log('[useCompanyRegistrationInit] User needs to login first - skipping API call');
        return;
      }

      console.log('[useCompanyRegistrationInit] companyGenId found:', companyGenId);
      console.log('[useCompanyRegistrationInit] Fetching company registration details...');

      try {
        // Set loading state
        dispatch(setCompanyRegistrationLoading(true));

        // Call API
        const response = await accountService.getCompanyRegistration({
          companyRegGenId: companyGenId,
        });

        console.log('[useCompanyRegistrationInit] API response received:', response);
        console.log('[useCompanyRegistrationInit] Response status:', response.httpStatus);
        console.log('[useCompanyRegistrationInit] Response message:', response.message);

        if (response.httpStatus === 'OK' && response.data) {
          console.log('[useCompanyRegistrationInit] API call successful');
          console.log('[useCompanyRegistrationInit] Raw data from API:', response.data);

          // Filter out null, undefined, and empty string values
          const filteredData: any = {};
          
          Object.keys(response.data).forEach((key) => {
            const value = response.data[key as keyof typeof response.data];
            
            // Only include non-null, non-undefined values
            // For strings, also exclude empty strings
            // For numbers, include 0 (but the API response shows aadharNumber: 0, so we might want to exclude 0 too)
            // For arrays, include non-empty arrays
            if (value !== null && value !== undefined) {
              if (typeof value === 'string') {
                // Include non-empty strings
                if (value.trim() !== '') {
                  filteredData[key] = value;
                }
              } else if (Array.isArray(value)) {
                // Include non-empty arrays
                if (value.length > 0) {
                  filteredData[key] = value;
                }
              } else if (typeof value === 'number') {
                // Include non-zero numbers (excluding 0 as it's often a default/empty value)
                if (value !== 0) {
                  filteredData[key] = value;
                }
              } else {
                // Include other types (booleans, objects, etc.)
                filteredData[key] = value;
              }
            }
          });

          console.log('[useCompanyRegistrationInit] Filtered data (non-null values only):', filteredData);
          console.log('[useCompanyRegistrationInit] Number of fields with data:', Object.keys(filteredData).length);

          // Dispatch filtered data to Redux
          dispatch(setCompanyRegistrationData(filteredData));
          
          console.log('[useCompanyRegistrationInit] Company registration data stored in Redux successfully');

          // ============================================================================
          // Fetch Company Logo if logoUUID and regAbbreviation are available
          // ============================================================================
          console.log('[useCompanyRegistrationInit] Checking if logo data is available...');
          
          const logoUUID = response.data.logoUUID;
          const regAbbreviation = response.data.regAbbreviation;
          
          console.log('[useCompanyRegistrationInit] logoUUID:', logoUUID);
          console.log('[useCompanyRegistrationInit] regAbbreviation:', regAbbreviation);

          if (logoUUID && regAbbreviation) {
            console.log('[useCompanyRegistrationInit] Logo data available - fetching company logo...');
            
            try {
              // Construct uuid parameter - append .png extension if not already present
              const uuid = logoUUID.endsWith('.png') ? logoUUID : `${logoUUID}.png`;
              console.log('[useCompanyRegistrationInit] Constructed UUID for logo API:', uuid);

              // Call logo API
              const logoResponse = await accountService.getCompanyLogo({
                uuid: uuid,
                regAbbreviation: regAbbreviation,
                uploadType: 'logo',
              });

              console.log('[useCompanyRegistrationInit] Logo API response received:', logoResponse);
              console.log('[useCompanyRegistrationInit] Logo response status:', logoResponse.httpStatus);

              if (logoResponse.httpStatus === 'OK' && logoResponse.base64Data) {
                console.log('[useCompanyRegistrationInit] Logo fetched successfully');
                console.log('[useCompanyRegistrationInit] Logo base64 data length:', logoResponse.base64Data.length);

                // Update Redux state with logo base64 data
                dispatch(setCompanyRegistrationData({
                  logoBase64: logoResponse.base64Data,
                }));

                console.log('[useCompanyRegistrationInit] Company logo saved to Redux state');
              } else {
                console.warn('[useCompanyRegistrationInit] Logo API returned non-OK status or no base64 data:', logoResponse);
              }
            } catch (logoError: any) {
              console.error('[useCompanyRegistrationInit] Error fetching company logo:', logoError);
              console.error('[useCompanyRegistrationInit] Logo error details:', {
                message: logoError.message,
                stack: logoError.stack,
              });
              // Don't fail the entire registration fetch if logo fetch fails
              console.log('[useCompanyRegistrationInit] Continuing without logo - company registration data is still available');
            }
          } else {
            console.log('[useCompanyRegistrationInit] Logo data not available (logoUUID or regAbbreviation missing) - skipping logo fetch');
          }
        } else {
          console.error('[useCompanyRegistrationInit] API returned non-OK status:', response.httpStatus);
          dispatch(setCompanyRegistrationError(`Failed to fetch company registration: ${response.message}`));
        }
      } catch (error: any) {
        console.error('[useCompanyRegistrationInit] Error fetching company registration:', error);
        console.error('[useCompanyRegistrationInit] Error details:', {
          message: error.message,
          stack: error.stack,
        });
        dispatch(setCompanyRegistrationError(error.message || 'Failed to fetch company registration'));
      }
    };

    // Call the fetch function
    fetchCompanyRegistration();
  }, [dispatch, isFetched, isLoading]);
};