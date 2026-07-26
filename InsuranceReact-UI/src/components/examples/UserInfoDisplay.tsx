import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import {
  selectUserLoginInfo,
  selectUserName,
  selectUserCredit,
  selectIsAuthenticated
} from '../../store/selectors/userSelectors';
import {
  setUserLoginInfo,
  updateUserCredit,
  updateUserTat,
  setUpdateDate,
  logout
} from '../../store/slices/userSlice';

/**
 * Example component demonstrating Redux usage in MOTOR Software
 * This component shows how to:
 * 1. Read data from Redux store using selectors
 * 2. Dispatch actions to update the store
 * 3. Display user information
 */
export function UserInfoDisplay() {
  console.log('[UserInfoDisplay] Component rendered');

  // Get data from Redux store using selectors
  const userInfo = useAppSelector(selectUserLoginInfo);
  const userName = useAppSelector(selectUserName);
  const creditInfo = useAppSelector(selectUserCredit);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  // Get dispatch function for updating store
  const dispatch = useAppDispatch();

  // Log current state on mount and when it changes
  useEffect(() => {
    console.log('[UserInfoDisplay] Current userLoginInfo:', userInfo);
    console.log('[UserInfoDisplay] Is authenticated:', isAuthenticated);
    console.log('[UserInfoDisplay] Credit info:', creditInfo);
  }, [userInfo, isAuthenticated, creditInfo]);

  // Example: Handle user login
  const handleLogin = () => {
    console.log('[UserInfoDisplay] Login button clicked');
    
    // Simulate API response
    const mockApiResponse = {
      efficiencyId: 65,
      userName: "admin@allied.co.in",
      usedCredit: 71,
      assignedCredit: 500,
      tat: 0,
      updateDate: null,
      createdDate: "2025-07-18T02:01:14.651+00:00",
      companyRegGenId: "admin@allied.co.in"
    };

    dispatch(setUserLoginInfo(mockApiResponse));
  };

  // Example: Update credit usage
  const handleUseCredit = (amount: number) => {
    console.log('[UserInfoDisplay] Using credit:', amount);
    
    const newUsedCredit = userInfo.usedCredit + amount;
    dispatch(updateUserCredit({
      usedCredit: newUsedCredit,
      assignedCredit: userInfo.assignedCredit
    }));
    dispatch(setUpdateDate());
  };

  // Example: Update TAT
  const handleUpdateTat = (newTat: number) => {
    console.log('[UserInfoDisplay] Updating TAT to:', newTat);
    dispatch(updateUserTat(newTat));
    dispatch(setUpdateDate());
  };

  // Example: Handle logout
  const handleLogout = () => {
    console.log('[UserInfoDisplay] Logout button clicked');
    dispatch(logout());
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">User Information (Redux Example)</h2>
      
      {/* User Info Display */}
      <div className="mb-6 space-y-3">
        <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
          <span className="font-semibold text-gray-700">Status:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            isAuthenticated 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">User Name:</span>
          <span className="text-gray-900">{userName}</span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">Efficiency ID:</span>
          <span className="text-gray-900">{userInfo.efficiencyId}</span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">Company Reg ID:</span>
          <span className="text-gray-900 font-mono text-sm">{userInfo.companyRegGenId}</span>
        </div>

        <div className="p-3 bg-yellow-50 rounded space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-700">Credit Usage:</span>
            <span className="text-gray-900">
              {creditInfo.usedCredit} / {creditInfo.assignedCredit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: `${(creditInfo.usedCredit / creditInfo.assignedCredit) * 100}%` 
              }}
            />
          </div>
          <div className="text-sm text-gray-600">
            Available: {creditInfo.availableCredit} credits
          </div>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">TAT:</span>
          <span className="text-gray-900">{userInfo.tat} days</span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">Created Date:</span>
          <span className="text-gray-900 text-sm">
            {new Date(userInfo.createdDate).toLocaleString()}
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
          <span className="font-semibold text-gray-700">Last Update:</span>
          <span className="text-gray-900 text-sm">
            {userInfo.updateDate 
              ? new Date(userInfo.updateDate).toLocaleString()
              : 'Never'
            }
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-700 mb-2">Redux Actions (Examples):</h3>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleLogin}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Login (Set User Info)
          </button>

          <button
            onClick={() => handleUseCredit(10)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            Use 10 Credits
          </button>

          <button
            onClick={() => handleUpdateTat(5)}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Set TAT to 5
          </button>

          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Logout (Reset State)
          </button>
        </div>

        <div className="mt-4 p-3 bg-gray-100 rounded text-sm text-gray-600">
          <strong>Note:</strong> Check browser console to see Redux action logs and state changes.
        </div>
      </div>
    </div>
  );
}
