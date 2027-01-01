
import { ApplicationInitStatus } from "@angular/core";
import { APP_CONFIG } from "src/app/config";
import { API_URL } from "src/url/api.url";

//parikshit don not change 
const api = window.location.hostname === 'localhost'
  ? API_URL.api
  : API_URL.api;
const dmsApi = window.location.hostname === 'localhost'
  ? API_URL.dmsApi
  : API_URL.dmsApi;

const apiFileSystem = window.location.hostname === 'localhost'
  ? API_URL.apiFileSystem
  : API_URL.apiFileSystem;

//const api1 ='http://localhost:4001';

export const API_PATH = {
  linkUrl: API_URL.linkUrl,
  Company_Regestration_Form_Save: `${api}/registration/saveCompanyRegistration`,
  View_Company_Admin_Details: `${api}/registration/findRegistrationDetails?userName=`,
  Regestration_Save: `${api}/registration/saveAnotherRegistration`,
  Login_User: `${api}/authenticate/authenticateCredential`,
  Email_duplicacy_Check: `${api}/registration/findDuplicateByEmail?emailId=`,
  Abbrevation_duplicacy_Check: `${api}/registration/checkDuplicateAbbrevation?abbrevation=`,
  Phone_duplicacy_Check: `${api}/registration/findDuplicateByPhone?phoneNo=`,
  Update_Basic_Details: `${api}/userSurveyor/updateBasicDetails`,
  Basic_save_Details: `${api}/userSurveyor/saveBasicDetails`,
  Dashboard_Details: `${api}/userSurveyor/getUserSurveyorDashboard?`,
  // Change -- Aman -- Start
  ToadyDashboardData: `${api}/userSurveyor/getToadyDashboardData?`,
  // Change -- Aman -- End
  Get_Credit_Details: `${api}/authenticate/getCreditUsed?userName=`,
  Get_Basic_Details: `${api}/userSurveyor/getBasicDetails?insuranceClaimId=`,
  Get_Registration_Details: `${api}/registration/findRegistrationDetails?userName=`,
  Upadate_Registration_Details: `${api}/registration/upadateRegistrationDetails`,
  alfresco_dms_insert: `${dmsApi}/apache/insertDocInDMS`,
  alfresco_dms_get: `${dmsApi}/apache/getDocFromDMS`,
  Basic_Abbreviation: `${api}/defineDataIntimation/getInsurerAllDetails?abbreviation=`,
  Basic_Office_Code: `${api}/defineDataIntimation/getAllClaimProcessingOffice?officeCode=`,
  Basic_Underwritting_Office_Code: `${api}/defineDataIntimation/getAllUnderWritingOffice?officeCode=`,
  Report_Search_Refrence_Subject_Matter: `${api}/userSurveyor/getBasicDetails?`,
  Table_Search_productcode: `${api}/account/getBillChargesDetails?`,
  Save_Master_Data: `${api}/saveDefineDataIntimation/saveDefineDataDetails`,
  Workshop_Details: `${api}/defineDataIntimation/getAllWorkshopDetails?workShopName=`,
  Motor_Dashboard: `${api}/motor/getMotorDashboard?userSurveyorLoginId=`,
  Update_Insurer_Data: `${api}/saveDefineDataIntimation/updateInsurerData`,
  Update_Underwritting_Office: `${api}/saveDefineDataIntimation/updateUnderWrittingOffice`,
  Update_Claim_Processing: `${api}/saveDefineDataIntimation/updateClaimProcessing`,
  Update_Workshop: `${api}/saveDefineDataIntimation/updateWorkshop`,
  Survey_Wizard_save_Details: `${api}/surveyWizad/saveSurveyWizadDetails`,
  View_Survey_Wizard_save_Details: `${api}/surveyWizad/getSurveyWizadDetails?companyGenId=`,
  finalDocumentView: `${api}/surveyWizad/finalDocumentView`,
  Get_All_Services: `${api}/registration/getAllService`,
  View_Vechile_Details: `${api}/defineDataIntimation/getVehicleMasterDetails?companyId=`,
  Exterior_Car_Parts: `${api}/defineDataIntimation/getAllExteriorCarParts?partName=`,
  View_Vehicle_Company_Details: `${api}/defineDataIntimation/getAllVehicleCompanyDetails?company=`,
  View_Vehicle_Type_Details: `${api}/defineDataIntimation/getAllVehicleTypeDetails?type=`,
  Save_Exterior_Car_Parts: `${api}/saveDefineDataIntimation/saveExteriorCarParts`,
  Part_List_Calculation: `${api}/calc/getDepreciation?metalCode=`,
  Get_Amount_Gst_calculation: `${api}/calc/getDepreciation`,
  Get_Labour_Calculation: `${api}/calc/getLabourCalculation`,
  Conclusion_Calcultaion_View: `${api}/calc/getpannelcalculation?companyGenId=`,
  Mobile_Apk_Image_View: `${api}/surveyWizad/finalDocumentView?`,
  //  Alfresci_Get_Api: `${api}/api/alfresco/getDocFromDMS`,
  Application_Status: `${api}/surveyWizad/getVehicleDetailsBeforeLogin?vehicleNo=`,
  Get_Documents: `${api}/defineDataIntimation/getFinalDocumentSubmission?companyGenId=`,
  Generate_Spot_Final_Report: `${api}/report/generatesSpotOrFinalReport?insurenceGenId=`,
  Generate_RI_Report: `${api}/report/generateRiReport?insurenceGenId=`,
  Generate_Scrutiny_Sheet_Report: `${api}/report/generateScrutinySheetReport?insurenceGenId=`,
  Generate_Com_Scrutiny_Sheet_Report: `${api}/report/generateComScrutinySheetReport?insurenceGenId=`,
  Generate_Bill_Report: `${api}/report/generateBillReport?insurenceGenId=`,
  Upload_Media_File: `${api}/surveyWizad/finalDocumentSubmission`,
  Delete_Media_file: `${api}/surveyWizad/deleteDocument/`,
  Metal_Calculation_save: `${api}/calc/saveMetalAllowDepGst`,
  Dasboard_Count_Data: `${api}/calc/dashboardRequestStatus`,
  //  Delete_Media_file:'http://192.168.1.13:4001/surveyWizad/deleteDocument/',
  Get_Branch_Details: `${api}/defineDataIntimation/getBranchMasterDetails?companyGenId=`,
  Get_Add_User_List: `${api}/registration/getUserByBranch?branchId=`,
  Bill_Format_Save: `${api}/invoice/save/Invoice`,
  Save_Branch_Details: `${api}/saveDefineDataIntimation/saveBranchMasterDetails`,
  Update_Branch_Details: `${api}/saveDefineDataIntimation/updateBranchMasterDetails`,
  Check_Duplicate_Insure_Details: `${api}/defineDataIntimation/checkDuplicateInsureDetails`,
  Delete_Labour_Part_list_Entery: `${api}/surveyWizad/deleteAssemblyAndLabour?`,
  Account_Dashboard_Details: `${api}/invoice/getAllInvoiceByCompanyGenIdAndReferenceNumberOrsubjectMatter?`,
  deleteItemByRefrenceIdAndCompanyGenIdAndSNo: `${api}/invoice/deleteItemByRefrenceIdAndCompanyGenIdAndSNo?`,
  deleteFileByReferenceNoAndUid: `${apiFileSystem}/restore/deleteFileByReferenceNoAndUid`,
  apache_dms_get: `${dmsApi}/apache/getDocFromDMS`,
  Get_Added_User_List: `${api}/registration/getUserByCompanyGenId?companyGenId=`,
  Update_User_Active_Status: `${api}/registration/updateUserActiveStatus?regId=`,
  Reset_Password: `${api}/resetPassword/forgotPass`,
  Generate__Report: `${api}/report/generateDetailedAssessmentReport?insurenceGenId=`,
  getFileByReferenceNoAndUid: `${api}/restore/getFileByReferenceNoAndUid`,
  fetchFileFromFileSystem: `${api}/restore/fetchFileFromFileSystem`,
  Check_Duplicate_Underwriting_Office: `${api}/defineDataIntimation/checkDuplicateUnderwritingOffice`,
  Check_Duplicate_Claim_Processing_Office: `${api}/defineDataIntimation/checkDuplicateClaimProcessingOffice`,
  Private_Cars: `${api}/saveDefineDataIntimation/getCarsByType?type=`,
  // Change -- Aman --Start
  assignForApproval: `${api}/userSurveyor/assignForApproval`,
  workflowBySurveyor: `${api}/surveyWizad/workflowBySurveyor`,
  // linkGeneratedForSurvey: `${api}/userSurveyor/linkGeneratedForSurvey?companyRegGenId=`
  // Change -- Aman -- End
  Vechile_Master_Save: `${api}/saveDefineDataIntimation/addCarsMaster`,

  //chnage --parikshit --start
  Get_Email_History: `${api}/email/getEmailHistoryByReferenceNo?referenceNo=`,
  send_Dirtect_Email: `${api}/email/sendDirectEmail`,
  Get_Docunment_template: `${api}/email/sendDocRequirementEmail`,
  Get_Final_Submit_template: `${api}/email/sendFinalSubSurveyWizardEmail`,
  Get_Assessment_Submit_template: `${api}/email/sendAssessmentEmail`,
  Get_Intimation_Submit_template: `${api}/email/sendIntimationEmail`,
  Duplicate_Check_DOL_VehicleNo: `${api}/defineDataIntimation/checkDuplicateDOLAndVehicleNo?`,
  Generate_Annexure_Commercial: `${api}/report/generateComDetailedAssesReport?insurenceGenId=`,
  Generate_Commercial_Report: `${api}/report/generateComFinalReport?insurenceGenId=`,
  checkDuplicateBasicDetails: `${api}/userSurveyor/checkDuplicateBasicDetailsByClaimNo?claimNo=`,

  // Get_File_System_Data: `http://localhost:4004/restore/fetchFileFromFileSystem?referenceNo=`,
  // Save_File_Syste_Data_RegAbbreviation: `http://localhost:4004/restore/uploadFileByRegAbbreviation`,
  // GET_File_Syste_Data_RegAbbreviation: `http://localhost:4004/restore/getFileByRegAbbreviationAndUid?uuid=`,
  // Get_File_System_Data_By_RefNo: `http://localhost:4004/restore/getFileByReferenceNoAndUid?uuid=`,
  // Save_File_Syste_Data_RefNo: `http://localhost:4004/restore/uploadFile`,

  Get_File_System_Data: `${apiFileSystem}/restore/fetchFileFromFileSystem?referenceNo=`,
  Save_File_Syste_Data_RegAbbreviation: `${apiFileSystem}/restore/uploadFileByRegAbbreviation`,
  GET_File_Syste_Data_RegAbbreviation: `${apiFileSystem}/restore/getFileByRegAbbreviationAndUid?uuid=`,
  Get_File_System_Data_By_RefNo: `${apiFileSystem}/restore/getFileByReferenceNoAndUid?uuid=`,
  Save_File_Syste_Data_RefNo: `${apiFileSystem}/restore/uploadFile`,
  orientalCLaimSave: `${api}/insurenceCompany/saveOrientalClaimRequest?`,




  //chnage --parikshit --end

  // Change -- Aman -- Start 28-08-2025
  getAllDashboardDataBySearch: `${api}/userSurveyor/getAllDashboardDataBySearch?`,
  // Change -- Aman -- End 28-08-2025
  Saved_Status_PhotoWizard: `${api}/surveyWizad/save/StatusPhotoWizard`,
  Asesment_Pro_Parts_Save: `${api}/surveyWizad/save/PartAssessmentPro`,
  Asesment_Pro_Parts_View: `${api}/surveyWizad/view/ViewPartsAssessmentPro`,
  Assesment_Pro_Parts_Delete: `${api}/surveyWizad/delete/PartAndLabour/AssessmentPro`,
  Assesment_Pro_Labour_Delete: `${api}/surveyWizad/delete/PartAndLabour/LabourAssessmentPro`,
  Assesment_Pro_Labour_Save: `${api}/surveyWizad/save/LabourAssessmentPro`,
  Asesment_Pro_Labour_View: `${api}/surveyWizad/view/ViewLabourAssessmentPro`,
  Assesment_Pro_Parts_Pannel_Calculation: `${api}/calc/Find/FindCalculationTotalAssessmentPro`,
  Assesent_Pro_Labour_Pannel_Calculation: `${api}/calc/Find/CalculationLabourTotalAssessmentPro`,
  CalculationLabourTotalAssessmentPro: `${api}/calc/Find/CalculationLabourTotalAssessmentPro`,
  FindCalculationTotalAssessmentPro: `${api}/calc/Find/FindCalculationTotalAssessmentPro`,
  Assesment_Conclusion_Save: `${api}/surveyWizad/save/conclusionAssessmentPro`,
  Assesement_Conclusion_View: `${api}/surveyWizad/view/conclusionAssessment`,
  AI_Wizard_link: `${API_URL.linkUrl}/ai-wizard/`,

  // Change -- Aman -- Start 03-11-2025
  getAiProcessedDetails: `${api}/aiData/getComponentDetails?insuranceGenId=`,
  getFileRestore: `${api}/restore/getFileByReferenceNoAndUid?uuid=`,
  // Change -- Aman -- End 03-11-2025

  reactApplicationLink: `${window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:3000' : API_URL.reactLinkUrl || (API_URL as any).reactAppUrl || API_URL.linkUrl}/misc/`,
  miscUrl: `${(API_URL as any).reactAppUrl || API_URL.linkUrl}`,
  Contact_Us_API: `${api}/ticket/ContactUs`,
  Save_Survey_Links: `${api}/userSurveyor/saveSurveyLinks`,

  analyticsApplicationLink: `${API_URL.linkUrl}/analytic/`,



  //Claimsync
  View_Claim_Details: `${api}/insurenceCompany/viewClaim?`,
  Create_Claim_Request: `${api}/insurenceCompany/createClaimRequest?`,

  //preview api

  View_OIC_Response: `${api}/insurenceCompany/viewInsurenceCompanyResponse?`,

  Get_Licence_Types: `${api}/defineDataIntimation/getLicenceTypes?`,

  Save_Oriental_Final_Submission: `${api}/insurenceCompany/saveOrientalFinalSubmission?`,

  Cancel_Request: `${api}/userSurveyor/cancelRequest`,
  analytics_Html: `${API_URL.apiFileSystem}/restore/analyticsHtml`,
  Get_State_Master: `${api}/defineDataIntimation/getStates`,
  Get_Policy_Master: `${api}/defineDataIntimation/getPolicyTypes`,

  //ocr to excel
  PDF_TO_EXCEL: `${api}/restore/pdfToExcel`,
  GET_PRICING_DETAILS: `${api}/defineDataIntimation/getPricing`,

  Fetch_Metal_Dep: `${api}/calc/fetchMaterialType?companyGenId=`,

  Asesment_Pro_Pannel_Parts_Save: `${api}/surveyWizad/save/saveAssesmentPannelPro`,
  Save_Labour_Assessment_Pannel_Pro: `${api}/surveyWizad/save/saveLabourAssessmentPannelPro`,

  Get_Credit_History: `${api}/authenticate/getCreditHistory?userName=`,


  //vahan api
  verify_rc: `${api}/api/v1/transport/verify-rc`,
  verify_dl: `${api}/api/v1/transport/verify-dl`,
  verify_fitness: `${api}/api/v1/transport/verify-fitness`,

  //kishore change for ai history
  Ai_Analysis_History_Save: `${api}/aiAnalysisHistory/save`,


  getAnalyticDashboardData: `${api}/defineDataIntimation/getAnalyticDashboardData?companyGenId=`,
  GetAllknowledgeContent: `${api}/knowledge/fetchAllknowledgeContent`,
  GetContentHtmlByGenId: `${api}/knowledge/fetchContentHtmlByGenId`,


  Search_Invoice: `${api}/invoice/searchInvoice?`,
  Update_Invoice_Payment: `${api}/invoice/updatePaymentFields`,
  Get_Insurence_Company_Issued_Code: `${api}/registration/getInsurenceCompanyIssuedCode`,


  Save_Total_Loss: `${api}/calc/saveTotalLoss`,
Get_Total_Loss: `${api}/calc/getTotalLoss?referenceNo=`,
Delete_Total_Loss: `${api}/calc/deleteTotalLoss?referenceNo=`,


Save_RI_Report: `${api}/surveyWizad/saveRIReport`,
Get_RI_Report: `${api}/surveyWizad/getRIReport?referenceNo=`,
Save_ILA: `${api}/surveyWizad/saveILA`,
Get_ILA: `${api}/surveyWizad/getILA?companyGenId=`,


Insurer_Dashboard_Details: `${api}/userSurveyor/getInsurerSurveyorDashboard?`,
 Insurer_Dasboard_Count_Data: `${api}/calc/insurerDashboardRequestStatus`,
  getInsurerAllDashboardDataBySearch: `${api}/userSurveyor/getInsurerAllDashboardDataBySearch?`,
  Insurer_Company_Mapping: `${api}/userSurveyor/getInsurerCompanyMapping`,
Get_Users_By_Multiple_Company_Gen_Ids:`${api}/registration/getUsersByMultipleCompanyGenIds`,
Get_Branch_Master_Details_By_Multiple_Company_Gen_Ids:
  `${api}/defineDataIntimation/getBranchMasterDetailsByMultipleCompanyGenIds`,

  getAnalyticDashboardDataByInsurer: `${api}/defineDataIntimation/getAnalyticDashboardDataByInsurer`,
  searchInsurerAnalytics: `${api}/defineDataIntimation/searchInsurerAnalytics`,
  Save_Workshop_Parts: `${api}/surveyWizad/saveWorkshopParts`,

Get_Workshop_Parts:  `${api}/surveyWizad/getWorkshopParts?`,
Generate_Request_Letter: `${api}/report/generateRequestLetter?insurenceGenId=`,

Delete_ILA: `${api}/surveyWizad/deleteILA`,
Delete_Workshop_Parts: `${api}/surveyWizad/deleteWorkshopParts`,

Send_First_Login_Email: `${api}/email/sendFirstLoginEmail`,
Get_All_Surveyor_Companies: `${api}/userSurveyor/getAllSurveyorCompanies`,
Get_Total_Loss_Recommendation_Template: `${api}/calc/getTotalLossRecommendationTemplate`,
Save_Total_Loss_Custom_Fields: `${api}/calc/saveTotalLossCustomFields`,
Get_Total_Loss_Custom_Fields: `${api}/calc/getTotalLossCustomFields?referenceNo=`,
Delete_All_Total_Loss_Custom_Fields:
  `${api}/calc/deleteTotalLossCustomFields?referenceNo=`,

Delete_Single_Total_Loss_Custom_Field:
  `${api}/calc/deleteTotalLossCustomField?customFieldId=`,

  //today admin dashboard
  AdminTodayDashboardData: `${api}/userSurveyor/getAdminTodayDashboardData?`,

  Live_Verification_Sessions: `${api}/cattle/live/sessions`,

  
}


/////////////




