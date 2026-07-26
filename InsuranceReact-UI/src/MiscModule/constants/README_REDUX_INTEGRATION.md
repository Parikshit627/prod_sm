# Redux Integration for Incident Detail Form

## Overview
The Incident Detail form is now fully integrated with Redux for centralized state management. All form data is saved to the Redux store when the user clicks the Save/Edit button.

---

## Redux Structure

### 1. **Redux Slice** 
**Location:** `/store/slices/incidentDetailSlice.ts`

#### State Structure:
```typescript
interface IncidentDetailState {
  intimationData: IntimationData;     // Read-only fields (15 fields)
  formData: FormData;                 // Editable fields (39 fields)
  progress: ProgressTracking;         // Progress percentages
  isComplete: boolean;                // Form completion status
  lastSaved: string | null;           // Last save timestamp
  isDirty: boolean;                   // Has unsaved changes
}
```

#### Available Actions:
- `setIntimationData` - Set intimation data (read-only fields)
- `updateFormData` - Update form data (partial update)
- `setFormField` - Set single form field value
- `updateProgress` - Update progress tracking
- `saveIncidentDetail` - **Main save action** (saves complete form)
- `resetFormData` - Reset editable fields only
- `resetAll` - Reset all data including intimation
- `loadIncidentDetail` - Load saved data (for editing)
- `markAsClean` - Clear dirty flag

---

### 2. **Redux Selectors**
**Location:** `/store/selectors/incidentDetailSelectors.ts`

#### Available Selectors:
```typescript
selectIncidentDetail       // Get entire state
selectIntimationData       // Get intimation data only
selectFormData             // Get form data only
selectProgress             // Get progress tracking
selectIsComplete           // Get completion status
selectLastSaved            // Get last saved timestamp
selectIsDirty              // Get dirty flag
selectOverallProgress      // Get overall progress %
selectAdditionalProgress   // Get additional details %
selectLivestockProgress    // Get livestock details %
selectFormField(field)     // Get specific field value
selectApiPayload           // Get complete API-ready payload
```

---

### 3. **Store Configuration**
**Location:** `/store/store.ts`

The incident detail reducer is registered:
```typescript
export const store = configureStore({
  reducer: {
    user: userReducer,
    cases: casesReducer,
    incidentDetail: incidentDetailReducer,  // ← NEW
  },
  // ...
});
```

---

## Component Integration

### **IncidentDetailNew.tsx**

#### 1. **Imports:**
```typescript
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { 
  saveIncidentDetail, 
  updateProgress, 
  resetFormData as resetReduxFormData,
} from '../../store/slices/incidentDetailSlice';
```

#### 2. **Redux Hooks:**
```typescript
const dispatch = useAppDispatch();
const reduxIncidentDetail = useAppSelector((state) => state.incidentDetail);
```

#### 3. **Save Handler:**
When user clicks **Save/Edit** button:
```typescript
dispatch(saveIncidentDetail({
  intimationData: currentIntimationData,
  formData: formData,
  progress: {
    overall: overallProgress,
    additional: additionalProgress,
    livestock: livestockProgress,
  },
  isComplete,
}));
```

#### 4. **Reset Handler:**
When user clicks **Reset Form** button:
```typescript
dispatch(resetReduxFormData());
```

#### 5. **Progress Sync:**
Progress is automatically synced to Redux on every change:
```typescript
useEffect(() => {
  dispatch(updateProgress({
    overall: overallProgress,
    additional: additionalProgress,
    livestock: livestockProgress,
  }));
}, [formData, overallProgress, additionalProgress, livestockProgress]);
```

---

## Usage Examples

### **Accessing Data from Redux in Other Components:**

```typescript
import { useAppSelector } from '../../store/hooks';
import { selectIncidentDetail, selectApiPayload } from '../../store/selectors/incidentDetailSelectors';

function SomeOtherComponent() {
  // Get entire state
  const incidentDetail = useAppSelector(selectIncidentDetail);
  
  // Get API-ready payload
  const apiPayload = useAppSelector(selectApiPayload);
  
  // Get specific data
  const progress = useAppSelector(state => state.incidentDetail.progress);
  const isComplete = useAppSelector(state => state.incidentDetail.isComplete);
  const lastSaved = useAppSelector(state => state.incidentDetail.lastSaved);
  
  console.log('Form Progress:', progress.overall);
  console.log('Last Saved:', lastSaved);
  console.log('API Payload:', apiPayload);
}
```

### **Dispatching Actions from Other Components:**

```typescript
import { useAppDispatch } from '../../store/hooks';
import { loadIncidentDetail, resetAll } from '../../store/slices/incidentDetailSlice';

function AnotherComponent() {
  const dispatch = useAppDispatch();
  
  // Load existing incident data
  const handleLoadIncident = (savedData) => {
    dispatch(loadIncidentDetail(savedData));
  };
  
  // Reset everything
  const handleClearAll = () => {
    dispatch(resetAll());
  };
}
```

---

## Console Logging

All Redux actions include comprehensive console logging for debugging:

### **Slice Logs:**
- `[incidentDetailSlice] Setting intimation data`
- `[incidentDetailSlice] Updating form data`
- `[incidentDetailSlice] === SAVING INCIDENT DETAIL ===`
- `[incidentDetailSlice] Resetting form data`

### **Component Logs:**
- `[IncidentDetailNew] Component rendered`
- `[IncidentDetailNew] Redux state: {...}`
- `[IncidentDetailNew] Dispatching saveIncidentDetail action to Redux`
- `[IncidentDetailNew] Data saved to Redux store successfully`

### **Selector Logs:**
- `[incidentDetailSelectors] selectIncidentDetail called`
- `[incidentDetailSelectors] selectApiPayload called - creating API-ready payload`

---

## Data Flow

```
User fills form
    ↓
State updates locally (useState)
    ↓
Progress calculated
    ↓
Progress synced to Redux (useEffect)
    ↓
User clicks Save/Edit
    ↓
saveIncidentDetail action dispatched
    ↓
Data saved to Redux store
    ↓
lastSaved timestamp updated
    ↓
isDirty flag set to false
    ↓
Console logs confirm save
    ↓
Other components can access via selectors
```

---

## Benefits

✅ **Centralized State** - All form data in one place
✅ **Persistence** - Data persists across component unmounts
✅ **Accessibility** - Any component can access saved data
✅ **Time Tracking** - Know when data was last saved
✅ **Dirty Tracking** - Know if there are unsaved changes
✅ **Type Safety** - Full TypeScript support
✅ **Debugging** - Comprehensive console logging
✅ **Progress Tracking** - Real-time progress sync
✅ **API Ready** - Selector for API-ready payload

---

## Important Notes

1. **Local State + Redux:** The component still uses local state (useState) for real-time updates, and syncs to Redux only on save
2. **Progress Auto-Sync:** Progress is automatically synced to Redux on every change via useEffect
3. **Console Logging:** All actions are logged for easy debugging
4. **Type Safety:** All types are imported from the Redux slice
5. **isDirty Flag:** Tracks if form has unsaved changes

---

## Future Enhancements

- [ ] Add API integration to save to backend
- [ ] Add loading states for async operations
- [ ] Add error handling for failed saves
- [ ] Add undo/redo functionality
- [ ] Add auto-save functionality
- [ ] Add form validation in Redux
- [ ] Add optimistic updates
- [ ] Add Redux persist for localStorage sync

---

## Redux DevTools

To inspect the Redux state:
1. Open browser DevTools
2. Go to Redux tab
3. Navigate to `incidentDetail` state
4. See all saved form data, progress, and metadata

---

*Last Updated: 2025-01-01*
