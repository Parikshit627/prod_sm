/**
 * Miscellaneous Survey Wizard API Routes
 * Contains all miscellaneous survey wizard API endpoint paths
 */

export const miscSurveyWizardRoutes = {
  /**
   * Get Survey Wizard Data
   * Route: misc/getSurveyWizardData
   * Method: GET
   * Params: referenceNo, insuranceClaimId, tabName
   * Purpose: Fetches data for a specific tab in the survey wizard
   */
  Get_Survey_Wizard_Data: 'misc/getSurveyWizardData',

  /**
   * Save Survey Wizard Data
   * Route: misc/saveSurveyWizardData
   * Method: POST
   * Body: Survey wizard form data
   * Purpose: Saves or updates data for a specific tab in the survey wizard
   */
  Save_Survey_Wizard_Data: 'misc/saveSurveyWizardData',

  /**
   * Update Tab Status
   * Route: misc/updateTabStatus
   * Method: PUT
   * Body: Tab status update data
   * Purpose: Updates the completion status of a survey wizard tab
   */
  Update_Tab_Status: 'misc/updateTabStatus',

  /**
   * Get All Tab Statuses
   * Route: misc/getAllTabStatuses
   * Method: GET
   * Params: referenceNo, insuranceClaimId
   * Purpose: Fetches completion status for all tabs in the survey wizard
   */
  Get_All_Tab_Statuses: 'misc/getAllTabStatuses',

  /**
   * Save Incident Details
   * Route: cattle/saveIncidentDetails
   * Method: POST
   * Body: Incident details including additional details, livestock/cattle details, and metadata
   * Purpose: Saves incident details for cattle insurance survey
   */
  Save_Incident_Details: 'cattle/saveIncidentDetails',

  /**
   * Get Incident Details
   * Route: cattle/getIncidentDetails
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches incident details for cattle insurance survey
   */
  Get_Incident_Details: 'cattle/getIncidentDetails',

  /**
   * Save Conclusion
   * Route: cattle/saveConclusion
   * Method: POST
   * Body: Conclusion data including observations, proximate cause, disclaimers, signature, and account details
   * Purpose: Saves conclusion details for cattle insurance survey
   */
  Save_Conclusion: 'cattle/saveConclusion',

  /**
   * Get Conclusion
   * Route: cattle/getConclusion
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches conclusion details for cattle insurance survey
   */
  Get_Conclusion: 'cattle/getConclusion',

  /**
   * Save About Loss
   * Route: cattle/saveAboutLoss
   * Method: POST
   * Body: About loss data including initial information HTML, asset description HTML, and LOR requirements
   * Purpose: Saves about loss details for cattle insurance survey
   */
  Save_About_Loss: 'cattle/saveAboutLoss',

  /**
   * Get About Loss Details
   * Route: cattle/getAboutLossDetails
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches about loss details for cattle insurance survey
   */
  Get_About_Loss_Details: 'cattle/getAboutLossDetails',

  /**
   * Save About Claim
   * Route: cattle/saveAboutClaim
   * Method: POST
   * Body: About claim data including report header, policy information, insurance details, loss and survey details, notes, and metadata
   * Purpose: Saves about claim details for cattle insurance survey
   */
  Save_About_Claim: 'cattle/saveAboutClaim',

  /**
   * Get About Claim
   * Route: cattle/getAboutClaim
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches about claim details for cattle insurance survey
   */
  Get_About_Claim: 'cattle/getAboutClaim',

  /**
   * Save Cattle Assessment
   * Route: cattle/saveCattleAssessment
   * Method: POST
   * Body: Cattle assessment data including health certificate, treatment history, postmortem details, animal details, cause of death, valuation, assessment, and comments
   * Purpose: Saves cattle assessment details for cattle insurance survey
   */
  Save_Cattle_Assessment: 'cattle/saveCattleAssessment',

  /**
   * Get Cattle Assessment
   * Route: cattle/getCattleAssessment
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches cattle assessment details for cattle insurance survey
   */
  Get_Cattle_Assessment: 'cattle/getCattleAssessment',

  /**
   * Save Schedule
   * Route: cattle/saveSchedule
   * Method: POST
   * Body: Schedule data including recipient authority, company name, company address, schedule content, and metadata
   * Purpose: Saves schedule details for cattle insurance survey
   */
  Save_Schedule: 'cattle/saveSchedule',

  /**
   * Get Schedule
   * Route: cattle/getSchedule
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches schedule details for cattle insurance survey
   */
  Get_Schedule: 'cattle/getSchedule',

  /**
   * Get Cattle Parameters
   * Route: cattle/getCattleParameters
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches cattle parameters (schedule) details for cattle insurance survey
   */
  Get_Cattle_Parameters: 'cattle/getCattleParameters',

  /**
   * Save Cattle Parameters
   * Route: cattle/saveCattleParameters
   * Method: POST
   * Body: Parameters data including parametersContent, preValuationContent, and metadata
   * Purpose: Saves cattle parameters (scope of indemnity and valuation) for cattle insurance survey
   */
  Save_Cattle_Parameters: 'cattle/saveCattleParameters',

  //kishore start
  Save_Marine_Incident_Details: '/marine/saveIncidentDetails',
  Get_Marine_Incident_Details: '/marine/getIncidentDetails',
  Save_Marine_Assessment_Details: '/marine/saveMarineAssessmentDetails',
  Get_Marine_Assessment_Details: '/marine/getMarineAssessmentDetails',
  Save_Marine_Assessment_Sheet: 'marine/saveMarineAssessmentSheet',
  Get_Marine_Assessment_Sheet: 'marine/getMarineAssessmentSheet',

  Replicate_Marine_Request: "/marine/replicateRequest",
  Replicate_Engineering_Request: "/engineering/replicateEngineeringRequest",
   Replicate_Fire_Request: "/fire/replica/replicateFireRequest",

  // Create Temporary Reference
  Create_Temp_Marine_Replica: "/marine/createTempReplica",

  // Get All Temporary References
  Get_Temp_Marine_Replicas: "/marine/getTempReplicas", 
  //kishore end

  // Engineering Temporary Reference APIs
Create_Temp_Engineering_Replica: "/engineering/createTempReplica",

Get_Temp_Engineering_Replicas: "/engineering/getTempReplicas",
//
// Cattle Temporary Reference APIs
Create_Temp_Cattle_Replica: "/cattle/createTempReplica",

Get_Temp_Cattle_Replicas: "/cattle/getTempReplicas",

Replicate_Cattle_Request: "/cattle/replicateCattleRequest",
//
  Save_Marine_Communication: 'cattle/saveMarineCommunication',

Get_Marine_Communication: 'cattle/getMarineCommunication',

} as const;

console.log('[MiscSurveyWizardRoutes] Misc survey wizard routes loaded:', miscSurveyWizardRoutes);