/**
 * NewCaseWorkflow - User Management Logic
 * Handles branch, surveyor, and assistant selection
 */

import { apiService } from '../../services/api-service';
import { BranchData, UserData } from './types';

/**
 * Fetch branch list by company ID
 * Based on Angular code lines 715-735
 * 
 * Logic:
 * - Fetch all branches for the company
 * - Return array of branches with branchGenId and branchName
 */
export const fetchBranchList = async (
  companyGenId: string
): Promise<BranchData[]> => {
  console.log('[userManagement] fetchBranchList called with companyGenId:', companyGenId);

  if (!companyGenId) {
    console.log('[userManagement] Empty companyGenId, returning empty array');
    return [];
  }

  try {
    console.log('[userManagement] Calling API to fetch branches');
    
    const response = await apiService.Get_Branch_Details({
      companyGenId: companyGenId,
      branchName: '',
    });

    console.log('[userManagement] API response:', response);

    if (response.httpStatus === 'OK') {
      const branches = response.data.map((item) => ({
        branchGenId: item.branchGenId,
        branchName: item.branchName,
      }));

      console.log('[userManagement] Fetched branches:', branches);
      return branches;
    } else if (response.httpStatus === 'NO_CONTENT') {
      console.log('[userManagement] No branches found for this company');
      return [];
    }

    return [];
  } catch (error) {
    console.error('[userManagement] API error:', error);
    throw new Error('Issue in branch API');
  }
};

/**
 * Fetch user list by branch, company, and professional type
 * Based on Angular code lines 761-780
 * 
 * Logic:
 * - Fetch users filtered by branchId, companyGenId, and professionalType
 * - professionalType can be 'Surveyor' or 'back-office'
 * - Return array of users with regId, fullName, professionalType, emailId
 */
export const fetchUserList = async (
  branchGenId: string,
  companyGenId: string,
  professionalType: 'Surveyor' | 'back-office'
): Promise<UserData[]> => {
  console.log('[userManagement] fetchUserList called');
  console.log('[userManagement] Branch ID:', branchGenId);
  console.log('[userManagement] Company ID:', companyGenId);
  console.log('[userManagement] Professional Type:', professionalType);

  if (!branchGenId || !companyGenId) {
    console.log('[userManagement] Missing required parameters, returning empty array');
    return [];
  }

  try {
    console.log('[userManagement] Calling API to fetch users');
    
    const response = await apiService.Get_Add_User_List({
      branchId: branchGenId,
      companyGenId: companyGenId,
      professionalType: professionalType,
    });

    console.log('[userManagement] API response:', response);

    if (response.httpStatus === 'OK') {
      const users = response.data.map((item) => ({
        regId: item.regId,
        fullName: item.fullName,
        professionalType: item.professionalType,
        emailId: item.emailId,
      }));

      console.log(`[userManagement] Fetched ${professionalType}s:`, users);
      return users;
    } else if (response.httpStatus === 'NO_CONTENT') {
      console.log(`[userManagement] No ${professionalType} data found`);
      return [];
    }

    return [];
  } catch (error) {
    console.error('[userManagement] API error:', error);
    return [];
  }
};

/**
 * Handle branch selection
 * Based on Angular code lines 737-759
 * 
 * Logic:
 * - Set branch name and branch ID in form
 * - Fetch surveyor list for the branch
 * - Fetch assistant (back-office) list for the branch
 * - Return both lists for state update
 */
export const handleBranchSelection = async (
  selectedBranch: BranchData,
  companyGenId: string
): Promise<{
  branchName: string;
  branchId: string;
  surveyors: UserData[];
  assistants: UserData[];
}> => {
  console.log('[userManagement] handleBranchSelection called');
  console.log('[userManagement] Selected branch:', selectedBranch);

  const branchName = selectedBranch.branchName;
  const branchId = selectedBranch.branchGenId;

  console.log('[userManagement] Branch name:', branchName);
  console.log('[userManagement] Branch ID:', branchId);

  // Fetch surveyors and assistants in parallel
  console.log('[userManagement] Fetching surveyors and assistants');
  
  const [surveyors, assistants] = await Promise.all([
    fetchUserList(branchId, companyGenId, 'Surveyor'),
    fetchUserList(branchId, companyGenId, 'back-office'),
  ]);

  console.log('[userManagement] Surveyors:', surveyors);
  console.log('[userManagement] Assistants:', assistants);

  return {
    branchName,
    branchId,
    surveyors,
    assistants,
  };
};

/**
 * Handle surveyor selection
 * Based on Angular code lines 782-792
 * 
 * Logic:
 * - Set surveyor full name, email, and regId in form
 * - Return values for form update
 */
export const handleSurveyorSelection = (
  selectedSurveyor: UserData
): {
  surveyorName: string;
  surveyorEmail: string;
  surveyorRegId: string;
} => {
  console.log('[userManagement] handleSurveyorSelection called');
  console.log('[userManagement] Selected surveyor:', selectedSurveyor);

  return {
    surveyorName: selectedSurveyor.fullName,
    surveyorEmail: selectedSurveyor.emailId,
    surveyorRegId: selectedSurveyor.regId,
  };
};

/**
 * Handle assistant selection
 * Based on Angular code lines 794-804
 * 
 * Logic:
 * - Set assistant (officer) full name, email, and regId in form
 * - Return values for form update
 */
export const handleAssistantSelection = (
  selectedAssistant: UserData
): {
  officerName: string;
  assistantEmail: string;
  officerRegId: string;
} => {
  console.log('[userManagement] handleAssistantSelection called');
  console.log('[userManagement] Selected assistant:', selectedAssistant);

  return {
    officerName: selectedAssistant.fullName,
    assistantEmail: selectedAssistant.emailId,
    officerRegId: selectedAssistant.regId,
  };
};

console.log('[NewCaseWorkflow/userManagement] User management functions loaded');
