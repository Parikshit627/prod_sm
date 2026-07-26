# Miscellaneous Module API Structure

## Overview
This document describes the API service structure for the Miscellaneous Module, following the same pattern as the main application's API architecture.

## Directory Structure

```
MiscModule/
├── api-constants/
│   ├── routes/
│   │   ├── miscDashboardRoutes.ts
│   │   ├── miscIntimationRoutes.ts
│   │   ├── miscSurveyWizardRoutes.ts
│   │   ├── miscReportRoutes.ts
│   │   ├── miscPhotoWizardRoutes.ts
│   │   └── index.ts
│   └── index.ts
├── services/
│   ├── misc-dashboard-service.ts
│   ├── misc-intimation-service.ts
│   ├── misc-survey-wizard-service.ts
│   ├── misc-report-service.ts
│   ├── misc-photo-wizard-service.ts
│   └── index.ts
└── index.ts
```

## API Routes

### 1. Miscellaneous Dashboard Routes
**File:** `api-constants/routes/miscDashboardRoutes.ts`

#### Endpoints:
- `Misc_Dashboard`: `misc/getMiscDashboard`
  - **Method:** GET
  - **Purpose:** Fetch dashboard data with case list
  - **Params:** userSurveyorLoginId, roleId, companyRegGenId, dashboardRange, dashboardType, branchId

- `Get_Misc_Case_Details`: `misc/getMiscCaseDetails`
  - **Method:** GET
  - **Purpose:** Fetch detailed case information
  - **Params:** referenceNo, insuranceClaimId

### 2. Miscellaneous Intimation Routes
**File:** `api-constants/routes/miscIntimationRoutes.ts`

#### Endpoints:
- `Get_Intimation_Data`: `misc/getIntimationData`
  - **Method:** GET
  - **Purpose:** Fetch intimation form data
  - **Params:** referenceNo, insuranceClaimId

- `Save_Intimation_Data`: `misc/saveIntimationData`
  - **Method:** POST
  - **Purpose:** Save/update intimation data
  - **Body:** IntimationData object

- `Update_Intimation_Status`: `misc/updateIntimationStatus`
  - **Method:** PUT
  - **Purpose:** Update tab completion status
  - **Body:** Status update object

### 3. Miscellaneous Survey Wizard Routes
**File:** `api-constants/routes/miscSurveyWizardRoutes.ts`

#### Endpoints:
- `Get_Survey_Wizard_Data`: `misc/getSurveyWizardData`
  - **Method:** GET
  - **Purpose:** Fetch data for specific wizard tab
  - **Params:** referenceNo, insuranceClaimId, tabName

- `Save_Survey_Wizard_Data`: `misc/saveSurveyWizardData`
  - **Method:** POST
  - **Purpose:** Save/update wizard tab data
  - **Body:** Tab-specific data object

- `Update_Tab_Status`: `misc/updateTabStatus`
  - **Method:** PUT
  - **Purpose:** Update tab completion status
  - **Body:** Status update object

- `Get_All_Tab_Statuses`: `misc/getAllTabStatuses`
  - **Method:** GET
  - **Purpose:** Fetch all tab completion statuses
  - **Params:** referenceNo, insuranceClaimId

### 4. Miscellaneous Report Routes
**File:** `api-constants/routes/miscReportRoutes.ts`

#### Endpoints:
- `Generate_Misc_Report`: `misc/generateReport`
  - **Method:** POST
  - **Purpose:** Generate PDF report
  - **Body:** Report generation parameters

- `Get_Report_Data`: `misc/getReportData`
  - **Method:** GET
  - **Purpose:** Fetch all data for report
  - **Params:** referenceNo, insuranceClaimId

- `Download_Report`: `misc/downloadReport`
  - **Method:** GET
  - **Purpose:** Download generated report
  - **Params:** referenceNo, reportId

- `Get_Report_List`: `misc/getReportList`
  - **Method:** GET
  - **Purpose:** Fetch list of generated reports
  - **Params:** referenceNo, insuranceClaimId

### 5. Miscellaneous Photo Wizard Routes
**File:** `api-constants/routes/miscPhotoWizardRoutes.ts`

#### Endpoints:
- `Upload_Photo`: `misc/uploadPhoto`
  - **Method:** POST
  - **Purpose:** Upload photo to case
  - **Body:** FormData with file

- `Get_Photos`: `misc/getPhotos`
  - **Method:** GET
  - **Purpose:** Fetch photos for case/category
  - **Params:** referenceNo, insuranceClaimId, category (optional)

- `Delete_Photo`: `misc/deletePhoto`
  - **Method:** DELETE
  - **Purpose:** Delete a photo
  - **Params:** photoId

- `Update_Photo_Details`: `misc/updatePhotoDetails`
  - **Method:** PUT
  - **Purpose:** Update photo metadata
  - **Body:** Photo details object

- `Get_Photo_Categories`: `misc/getPhotoCategories`
  - **Method:** GET
  - **Purpose:** Fetch available photo categories

## Services

### 1. Misc Dashboard Service
**File:** `services/misc-dashboard-service.ts`

#### Methods:
- `getMiscDashboard(params)`: Fetch dashboard data
- `getMiscCaseDetails(params)`: Fetch case details

#### TypeScript Interfaces:
- `MiscDashboardParams`
- `MiscDashboardCase`
- `MiscDashboardResponse`
- `MiscCaseDetailsParams`
- `MiscCaseDetailsResponse`

### 2. Misc Intimation Service
**File:** `services/misc-intimation-service.ts`

#### Methods:
- `getIntimationData(params)`: Fetch intimation data
- `saveIntimationData(request)`: Save intimation data
- `updateIntimationStatus(request)`: Update status

#### TypeScript Interfaces:
- `GetIntimationDataParams`
- `IntimationData`
- `GetIntimationDataResponse`
- `SaveIntimationDataRequest`
- `SaveIntimationDataResponse`
- `UpdateIntimationStatusRequest`
- `UpdateIntimationStatusResponse`

### 3. Misc Survey Wizard Service
**File:** `services/misc-survey-wizard-service.ts`

#### Methods:
- `getSurveyWizardData(params)`: Fetch wizard tab data
- `saveSurveyWizardData(request)`: Save wizard tab data
- `updateTabStatus(request)`: Update tab status
- `getAllTabStatuses(params)`: Fetch all tab statuses

#### TypeScript Interfaces:
- `GetSurveyWizardDataParams`
- `GetSurveyWizardDataResponse`
- `SaveSurveyWizardDataRequest`
- `SaveSurveyWizardDataResponse`
- `UpdateTabStatusRequest`
- `UpdateTabStatusResponse`
- `TabStatus`
- `GetAllTabStatusesParams`
- `GetAllTabStatusesResponse`

### 4. Misc Report Service
**File:** `services/misc-report-service.ts`

#### Methods:
- `generateReport(request)`: Generate PDF report
- `getReportData(params)`: Fetch report data
- `downloadReport(params)`: Download report file
- `getReportList(params)`: Fetch report list

#### TypeScript Interfaces:
- `GenerateMiscReportRequest`
- `GenerateMiscReportResponse`
- `GetReportDataParams`
- `GetReportDataResponse`
- `DownloadReportParams`
- `ReportListItem`
- `GetReportListParams`
- `GetReportListResponse`

### 5. Misc Photo Wizard Service
**File:** `services/misc-photo-wizard-service.ts`

#### Methods:
- `uploadPhoto(request)`: Upload photo
- `getPhotos(params)`: Fetch photos
- `deletePhoto(params)`: Delete photo
- `updatePhotoDetails(request)`: Update photo metadata
- `getPhotoCategories()`: Fetch photo categories

#### TypeScript Interfaces:
- `UploadPhotoRequest`
- `UploadPhotoResponse`
- `GetPhotosParams`
- `PhotoItem`
- `GetPhotosResponse`
- `DeletePhotoParams`
- `DeletePhotoResponse`
- `UpdatePhotoDetailsRequest`
- `UpdatePhotoDetailsResponse`
- `PhotoCategory`
- `GetPhotoCategoriesResponse`

## Usage Examples

### Example 1: Fetching Dashboard Data

```typescript
import { miscDashboardService, MiscDashboardParams } from '../MiscModule';

const params: MiscDashboardParams = {
  userSurveyorLoginId: '123',
  roleId: '1',
  companyRegGenId: '456',
  dashboardRange: '0,50',
  dashboardType: 'all',
  branchId: '789'
};

const response = await miscDashboardService.getMiscDashboard(params);
console.log('Dashboard data:', response.data);
```

### Example 2: Saving Intimation Data

```typescript
import { miscIntimationService, SaveIntimationDataRequest } from '../MiscModule';

const request: SaveIntimationDataRequest = {
  referenceNo: 'REF-001',
  insuranceClaimId: 12345,
  intimationData: {
    claimantName: 'John Doe',
    claimantMobile: '1234567890',
    policyNo: 'POL-12345',
    // ... other fields
  }
};

const response = await miscIntimationService.saveIntimationData(request);
console.log('Save response:', response.message);
```

### Example 3: Uploading a Photo

```typescript
import { miscPhotoWizardService, UploadPhotoRequest } from '../MiscModule';

const request: UploadPhotoRequest = {
  referenceNo: 'REF-001',
  insuranceClaimId: 12345,
  category: 'ASSET_PHOTOS',
  caption: 'Front view of damaged item',
  file: selectedFile // File object from input
};

const response = await miscPhotoWizardService.uploadPhoto(request);
console.log('Photo uploaded:', response.data.photoUrl);
```

### Example 4: Generating a Report

```typescript
import { miscReportService, GenerateMiscReportRequest } from '../MiscModule';

const request: GenerateMiscReportRequest = {
  referenceNo: 'REF-001',
  insuranceClaimId: 12345,
  reportType: 'final',
  includePhotos: true,
  includeAppendices: true
};

const response = await miscReportService.generateReport(request);
console.log('Report generated:', response.data.reportUrl);
```

## Console Logging

All services include comprehensive console logging for debugging:

- Component initialization logs
- API request logs with full URLs and parameters
- Response data logs
- Error logs (when errors occur)

Example console output:
```
[MiscDashboardService] Initializing misc dashboard service
[MiscDashboardService] Misc dashboard service initialized
[MiscDashboardService] Getting misc dashboard data: {...params}
[MiscDashboardService] Full URL: https://api.example.com/misc/getMiscDashboard?...
[MiscDashboardService] Misc dashboard response: {...data}
```

## Notes

1. All services use Axios for HTTP requests
2. Services share the same base URL configuration from `/api-constants/baseUrls.ts`
3. Route constants use the `buildMainApiUrl()` helper for URL construction
4. All TypeScript interfaces are exported for type safety
5. Console logging follows the guideline: "add console statements for each step so it's easier to debug the workflow"
6. Photo upload service uses longer timeout (60s) for file transfers
7. Report generation uses longer timeout (60s) for PDF processing

## Integration with Existing Code

To integrate these services into your components:

```typescript
// Import from MiscModule
import { 
  miscDashboardService,
  miscIntimationService,
  type MiscDashboardParams,
  type IntimationData
} from '../MiscModule';

// Use in your component
const fetchData = async () => {
  try {
    const response = await miscDashboardService.getMiscDashboard(params);
    // Handle response
  } catch (error) {
    console.error('Error fetching data:', error);
  }
};
```
