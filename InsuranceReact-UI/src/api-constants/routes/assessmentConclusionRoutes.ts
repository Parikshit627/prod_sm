/**
 * Assessment Conclusion API Routes
 * Contains all assessment conclusion API endpoint paths
 */

export const ASSESSMENT_CONCLUSION_ROUTES = {
  /**
   * Calculation Labour Total Assessment Pro
   * Route: calc/Find/CalculationLabourTotalAssessmentPro
   * Method: GET
   * Params: companyGenId, insurenceGenId
   * Purpose: Fetches calculated labour assessment totals including paint material splits, accidental labour, and paint labour with GST breakdowns
   */
  Calculation_Labour_Total: 'calc/Find/CalculationLabourTotalAssessmentPro',

  /**
   * Find Calculation Total Assessment Pro
   * Route: calc/Find/FindCalculationTotalAssessmentPro
   * Method: GET
   * Params: companyGenId, insurenceGenId
   * Purpose: Fetches total parts assessment calculations including gross allowed, depreciation, actual allowed, GST, and assessed amounts
   */
  Find_Calculation_Total: 'calc/Find/FindCalculationTotalAssessmentPro',

  /**
   * Assessment Conclusion View
   * Route: surveyWizad/view/conclusionAssessment
   * Method: GET
   * Params: companyGenId, insurenceGenId
   * Purpose: Fetches saved assessment conclusion data including text fields, rates, charges, and excess amounts
   */
  Conclusion_View: 'surveyWizad/view/conclusionAssessment',

  /**
   * Assessment Conclusion Save
   * Route: surveyWizad/save/conclusionAssessmentPro
   * Method: POST
   * Body: Complete assessment conclusion payload
   * Purpose: Saves complete assessment conclusion data including all calculations, text fields, and final net loss assessed
   */
  Conclusion_Save: 'surveyWizad/save/conclusionAssessmentPro',
} as const;

console.log('[AssessmentConclusionRoutes] Assessment conclusion routes loaded:', ASSESSMENT_CONCLUSION_ROUTES);