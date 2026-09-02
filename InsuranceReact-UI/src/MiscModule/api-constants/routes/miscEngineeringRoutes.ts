/**
 * Miscellaneous Engineering Survey Report (ESR) & Assessment API Routes
 * Contains all endpoints related to the Engineering ESR and Assessment workflow module
 */
export const miscEngineeringRoutes = {
  /**
   * Get Engineering ESR Details
   * Route: engineering/getEsrDetails
   */
  Get_Engineering_Esr_Details: 'engineering/getEsrDetails',

  /**
   * Save Engineering ESR Details
   * Route: engineering/saveEsrDetails
   */
  Save_Engineering_Esr_Details: 'engineering/saveEsrDetails',

  /**
   * Get Engineering Assessment Panel Calculator Details
   * Route: engineering/getEngineeringAssessmentDetails
   */
  Get_Engineering_Assessment_Details: 'engineering/getEngineeringAssessmentDetails',

  /**
   * Save Engineering Assessment Panel Calculator Details
   * Route: engineering/saveEngineeringAssessmentDetails
   */
  Save_Engineering_Assessment_Details: 'engineering/saveEngineeringAssessmentDetails',

  /**
   * Get Engineering Assessment Sheet (Spreadsheet Canvas + Nested Panel)
   * Route: engineering/getEngineeringAssessmentSheet
   */
  Get_Engineering_Assessment_Sheet: 'engineering/getEngineeringAssessmentSheet',

  /**
   * Save Engineering Assessment Sheet (Spreadsheet Canvas + Nested Panel)
   * Route: engineering/saveEngineeringAssessmentSheet
   */
  Save_Engineering_Assessment_Sheet: 'engineering/saveEngineeringAssessmentSheet',
  
  /**
   * Get Engineering Field Survey Details (Basic + Advanced)
   * Route: engineering/getFieldSurveyDetails
   */
  Get_Engineering_Field_Survey_Details: 'engineering/getFieldSurveyDetails',

  /**
   * Save Engineering Field Survey Details (Basic + Advanced)
   * Route: engineering/saveFieldSurveyDetails
   */
  Save_Engineering_Field_Survey_Details: 'engineering/saveFieldSurveyDetails',
} as const;

console.log('[MiscEngineeringRoutes] Engineering Assessment routes initialized completely:', miscEngineeringRoutes);