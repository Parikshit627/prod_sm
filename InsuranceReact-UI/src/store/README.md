# Redux State Management - MOTOR Software

This directory contains the Redux state management implementation for the MOTOR Software application.

## Structure

```
/store
├── store.ts                    # Redux store configuration
├── hooks.ts                    # Typed Redux hooks
├── slices/
│   └── userSlice.ts           # User state slice
└── selectors/
    └── userSelectors.ts       # User state selectors
```

## Usage

### 1. Accessing State (Reading Data)

Use the custom hooks and selectors to access state:

```tsx
import { useAppSelector } from '../store/hooks';
import { selectUserLoginInfo, selectUserName, selectUserCredit } from '../store/selectors/userSelectors';

function MyComponent() {
  // Get entire userLoginInfo object
  const userInfo = useAppSelector(selectUserLoginInfo);
  
  // Get specific fields
  const userName = useAppSelector(selectUserName);
  const creditInfo = useAppSelector(selectUserCredit);
  
  return (
    <div>
      <h1>Welcome, {userName}</h1>
      <p>Available Credit: {creditInfo.availableCredit}</p>
      <p>Used: {creditInfo.usedCredit} / Assigned: {creditInfo.assignedCredit}</p>
    </div>
  );
}
```

### 2. Updating State (Dispatching Actions)

Use the dispatch hook to update state:

```tsx
import { useAppDispatch } from '../store/hooks';
import { setUserLoginInfo, updateUserCredit, logout } from '../store/slices/userSlice';

function LoginComponent() {
  const dispatch = useAppDispatch();
  
  const handleLogin = async () => {
    // Update entire userLoginInfo
    dispatch(setUserLoginInfo({
      efficiencyId: 65,
      userName: "admin@allied.co.in",
      usedCredit: 71,
      assignedCredit: 500,
      tat: 0,
      updateDate: null,
      createdDate: "2025-07-18T02:01:14.651+00:00",
      companyRegGenId: "admin@allied.co.in"
    }));
  };
  
  const handleUpdateCredit = () => {
    // Update specific credit fields
    dispatch(updateUserCredit({
      usedCredit: 100,
      assignedCredit: 500
    }));
  };
  
  const handleLogout = () => {
    dispatch(logout());
  };
  
  return (
    <div>
      <button onClick={handleLogin}>Login</button>
      <button onClick={handleUpdateCredit}>Update Credit</button>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
```

## Available Actions

### userSlice Actions

1. **setUserLoginInfo(payload)** - Set complete user login information
2. **updateUserCredit({ usedCredit, assignedCredit })** - Update credit values
3. **updateUserTat(tat)** - Update TAT value
4. **setUpdateDate()** - Set current timestamp to updateDate
5. **logout()** - Reset user state to initial values
6. **setAuthenticated(boolean)** - Set authentication status

## Available Selectors

### userSelectors

1. **selectUserLoginInfo** - Get complete userLoginInfo object
2. **selectIsAuthenticated** - Get authentication status
3. **selectUserName** - Get user name
4. **selectUserCredit** - Get credit info with calculated available credit
5. **selectUserTat** - Get TAT value
6. **selectEfficiencyId** - Get efficiency ID
7. **selectCompanyRegGenId** - Get company registration ID

## Default State

```json
{
  "userLoginInfo": {
    "efficiencyId": 65,
    "userName": "admin@allied.co.in",
    "usedCredit": 71,
    "assignedCredit": 500,
    "tat": 0,
    "updateDate": null,
    "createdDate": "2025-07-18T02:01:14.651+00:00",
    "companyRegGenId": "admin@allied.co.in"
  },
  "isAuthenticated": false
}
```

## Console Logging

All Redux actions and selectors include console logging for debugging purposes, as per project guidelines. You can track:

- Action dispatches with payloads
- State updates
- Selector calls

Check browser console for detailed Redux operation logs prefixed with `[Redux - ...]`.

## Integration with API

When integrating with the API constants from `/api-constants/`:

```tsx
import { useAppDispatch } from '../store/hooks';
import { setUserLoginInfo } from '../store/slices/userSlice';
import { apiClient } from '../api-constants';

async function loginUser(credentials) {
  const dispatch = useAppDispatch();
  
  try {
    console.log('[Login] Calling API for user login');
    const response = await apiClient.post('/auth/login', credentials);
    
    console.log('[Login] API response:', response.data);
    dispatch(setUserLoginInfo(response.data.userLoginInfo));
    
  } catch (error) {
    console.error('[Login] API error:', error);
  }
}
```

## Best Practices

1. **Always use typed hooks** (`useAppDispatch`, `useAppSelector`) instead of plain Redux hooks
2. **Use selectors** for accessing state - they're memoized and efficient
3. **Check console logs** during development to track state changes
4. **Keep actions small** - dispatch multiple actions if needed rather than one complex action
5. **Use the store for global state only** - local component state should use `useState`

## Redux DevTools

Redux DevTools are enabled in development mode. Install the [Redux DevTools Extension](https://github.com/reduxjs/redux-devtools) to inspect:
- Current state
- Action history
- State diffs
- Time-travel debugging
