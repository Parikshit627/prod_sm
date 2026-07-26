# All API Endpoints List

**Purpose:** Reference for all API endpoints to prevent duplicates

**Total Endpoints:** 90

---

## authRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| AUTHENTICATE_CREDENTIAL | `authenticate/authenticateCredential` |
| LOGOUT | `authenticate/logout` |
| REFRESH_TOKEN | `authenticate/refresh` |
| VERIFY_TOKEN | `authenticate/verify` |

---

## dashboardRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| getAllDashboardDataBySearch | `userSurveyor/getAllDashboardDataBySearch` |
| Dashboard_Details | `userSurveyor/getUserSurveyorDashboard` |
| Dasboard_Count_Data | `calc/dashboardRequestStatus` |
| Get_Branch_Details | `defineDataIntimation/getBranchMasterDetails` ⚠️ |
| ToadyDashboardData | `userSurveyor/getToadyDashboardData` |

---

## forgotPasswordRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Reset_Password | `/resetPassword/forgotPass` |

---

## registrationRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Login_User | `authenticate/authenticateCredential` ⚠️ |
| Email_duplicacy_Check | `registration/findDuplicateByEmail` |
| Abbrevation_duplicacy_Check | `registration/checkDuplicateAbbrevation` |
| Phone_duplicacy_Check | `registration/findDuplicateByPhone` |
| Get_All_Services | `registration/getAllService` |
| Company_Regestration_Form_Save | `registration/saveCompanyRegistration` |
| Regestration_Save | `registration/saveAnotherRegistration` |
| Save_File_Syste_Data_RegAbbreviation | `restore/uploadFileByRegAbbreviation` |

---

## intimationRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Duplicate_Check_DOL_VehicleNo | `defineDataIntimation/checkDuplicateDOLAndVehicleNo` |
| Basic_Abbreviation | `defineDataIntimation/getInsurerAllDetails` |
| Basic_Office_Code | `defineDataIntimation/getAllClaimProcessingOffice` |
| Basic_Underwritting_Office_Code | `defineDataIntimation/getAllUnderWritingOffice` |
| Workshop_Details | `defineDataIntimation/getAllWorkshopDetails` |
| Basic_save_Details | `userSurveyor/saveBasicDetails` |
| Get_Add_User_List | `registration/getUserByBranch` |
| checkDuplicateBasicDetails | `userSurveyor/checkDuplicateBasicDetailsByClaimNo` |
| Get_Basic_Details | `userSurveyor/getBasicDetails` |
| Update_Basic_Details | `userSurveyor/updateBasicDetails` |
| Get_Branch_Details | `defineDataIntimation/getBranchMasterDetails` ⚠️ |

---

## surveyWizardRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| View_Survey_Wizard_save_Details | `surveyWizad/getSurveyWizadDetails` |
| Survey_Wizard_save_Details | `surveyWizad/saveSurveyWizadDetails` |
| Alfresco_DMS_Insert | `apache/insertDocInDMS` |

---

## partsAndLabourRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Get_Amount_GST_Calculation | `calc/getDepreciation` ⚠️ |
| Get_Labour_Calculation | `calc/getLabourCalculation` |
| Get_AI_Processed_Details | `aiData/getComponentDetails` |

---

## assessmentConclusionRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Calculation_Labour_Total | `calc/Find/CalculationLabourTotalAssessmentPro` |
| Find_Calculation_Total | `calc/Find/FindCalculationTotalAssessmentPro` |
| Conclusion_View | `surveyWizad/view/conclusionAssessment` |
| Conclusion_Save | `surveyWizad/save/conclusionAssessmentPro` |

---

## reportRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Get_Documents | `defineDataIntimation/getFinalDocumentSubmission` |
| Generate_Spot_Final_Report | `report/generatesSpotOrFinalReport` |
| Generate_Commercial_Report | `report/generateComFinalReport` |
| Generate_RI_Report | `report/generateRiReport` |
| Generate_Scrutiny_Sheet_Report | `report/generateScrutinySheetReport` |
| Generate_Bill_Report | `report/generateBillReport` |
| Generate_Detailed_Assessment_Report | `report/generateDetailedAssessmentReport` |
| Generate_Annexure_Commercial | `report/generateComDetailedAssesReport` |
| Get_File_By_Reference_And_Uuid | `restore/getFileByReferenceNoAndUid` |
| Alfresco_DMS_Get | `apache/getDocFromDMS` |

---

## userSettingsRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Get_Registration_Details | `registration/findRegistrationDetails` |
| Upadate_Registration_Details | `registration/upadateRegistrationDetails` |
| Get_Vehicle_Details | `master/getAllVehicleValues` |
| Save_Vehicle_Master | `saveDefineDataIntimation/addCarsMaster` |

---

## masterDataRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Update_Insurer_Data | `saveDefineDataIntimation/updateInsurerData` |
| Update_Workshop | `saveDefineDataIntimation/updateWorkshop` |
| Update_Claim_Processing | `saveDefineDataIntimation/updateClaimProcessing` |
| Update_Underwritting_Office | `saveDefineDataIntimation/updateUnderWrittingOffice` |
| Update_Branch_Details | `saveDefineDataIntimation/updateBranchMasterDetails` |
| Save_Master_Data | `saveDefineDataIntimation/saveDefineDataDetails` |
| Save_Branch_Details | `saveDefineDataIntimation/saveBranchMasterDetails` |
| Check_Duplicate_Insure_Details | `defineDataIntimation/checkDuplicateInsureDetails` |
| Check_Duplicate_Claim_Processing_Office | `defineDataIntimation/checkDuplicateClaimProcessingOffice` |
| Check_Duplicate_Underwriting_Office | `defineDataIntimation/checkDuplicateUnderwritingOffice` |

---

## shareWizardRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Get_Intimation_Submit_template | `email/sendIntimationEmail` |
| Get_Docunment_template | `email/sendDocRequirementEmail` |
| Get_Final_Submit_template | `email/sendFinalSubSurveyWizardEmail` |
| Get_Assessment_Submit_template | `email/sendAssessmentEmail` |
| Get_Email_History | `email/getEmailHistoryByReferenceNo` |
| send_Dirtect_Email | `email/sendDirectEmail` |

---

## fileSystemRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| UPLOAD_MEDIA_FILE | `surveyWizad/finalDocumentSubmission` |
| SAVE_FILE_SYSTEM_DATA | `restore/uploadFile` |
| GET_FILE_SYSTEM_DATA | `restore/fetchFileFromFileSystem` |
| MOBILE_APK_IMAGE_VIEW | `surveyWizad/finalDocumentView` |
| GET_AI_PROCESSED_DETAILS | `aiData/getComponentDetails` ⚠️ |
| GET_FILE_RESTORE | `restore/getFileByReferenceNoAndUid` ⚠️ |
| DELETE_MEDIA_FILE | `surveyWizad/deleteDocument/` |
| SAVE_PHOTO_WIZARD_STATUS | `surveyWizad/save/StatusPhotoWizard` |

---

## billInvoiceRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| SEARCH_REPORT_BY_REFERENCE | `/userSurveyor/getBasicDetails` |
| ACCOUNT_DASHBOARD_DETAILS | `/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter` |
| SAVE_INVOICE | `/invoice/save/Invoice` |
| DELETE_ITEM_BY_REFERENCE | `/invoice/deleteItemByRefrenceIdAndCompanyGenIdAndSNo` |

---

## accountRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| ACCOUNT_DASHBOARD_DETAILS | `/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter` ⚠️ |

---

## commercialSummaryRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Part_List_Calculation | `calc/getDepreciation` ⚠️ |
| Asesment_Pro_Parts_View | `surveyWizad/view/ViewPartsAssessmentPro` |
| Asesment_Pro_Labour_View | `surveyWizad/view/ViewLabourAssessmentPro` |
| Asesment_Pro_Parts_Save | `surveyWizad/save/PartAssessmentPro` |
| Asesment_Pro_Labour_Save | `surveyWizad/save/LabourAssessmentPro` |
| Assesment_Pro_Parts_Delete | `surveyWizad/delete/PartAndLabour/AssessmentPro` |

---

## motorDashboardRoutes.ts

| Route Name | Endpoint |
|------------|----------|
| Motor_Dashboard | `motor/getMotorDashboard` |

---

## ⚠️ Known Duplicates

1. **`authenticate/authenticateCredential`**
   - authRoutes.ts: `AUTHENTICATE_CREDENTIAL`
   - registrationRoutes.ts: `Login_User`

2. **`defineDataIntimation/getBranchMasterDetails`**
   - dashboardRoutes.ts: `Get_Branch_Details`
   - intimationRoutes.ts: `Get_Branch_Details`

3. **`aiData/getComponentDetails`**
   - partsAndLabourRoutes.ts: `Get_AI_Processed_Details`
   - fileSystemRoutes.ts: `GET_AI_PROCESSED_DETAILS`

4. **`restore/getFileByReferenceNoAndUid`**
   - reportRoutes.ts: `Get_File_By_Reference_And_Uuid`
   - fileSystemRoutes.ts: `GET_FILE_RESTORE`

5. **`/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter`**
   - billInvoiceRoutes.ts: `ACCOUNT_DASHBOARD_DETAILS`
   - accountRoutes.ts: `ACCOUNT_DASHBOARD_DETAILS`

6. **`calc/getDepreciation`**
   - partsAndLabourRoutes.ts: `Get_Amount_GST_Calculation`
   - commercialSummaryRoutes.ts: `Part_List_Calculation`