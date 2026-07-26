/**
 * Commercial Summary API Routes
 * Contains all commercial assessment (Assessment Pro) API endpoint paths
 */

export const commercialSummaryRoutes = {
  /**
   * Part List Calculation (Depreciation)
   * Route: calc/getDepreciation
   * Method: GET
   * Params: metalCode, companyGenId, insurenceGenId
   * Purpose: Fetches depreciation percentage for a specific part type (Metal, Plastic, Glass, etc.)
   * Note: This endpoint is shared with partsAndLabourRoutes.ts
   */
  Part_List_Calculation: 'calc/getDepreciation',

  /**
   * Assessment Pro Parts View
   * Route: surveyWizad/view/ViewPartsAssessmentPro
   * Method: GET
   * Params: companyGenId, insurenceGenId
   * Purpose: Fetches saved parts assessment data, including invoice details, policy type, and parts list
   */
  Asesment_Pro_Parts_View: 'surveyWizad/view/ViewPartsAssessmentPro',

  /**
   * Assessment Pro Labour View
   * Route: surveyWizad/view/ViewLabourAssessmentPro
   * Method: GET
   * Params: companyGenId, insurenceGenId
   * Purpose: Fetches saved labour assessment data, including accidental/paint labour toggles and labour list
   */
  Asesment_Pro_Labour_View: 'surveyWizad/view/ViewLabourAssessmentPro',

  /**
   * Assessment Pro Parts Save
   * Route: surveyWizad/save/PartAssessmentPro
   * Method: POST
   * Purpose: Saves parts assessment data, including invoice details and calculated totals
   */
  Asesment_Pro_Parts_Save: 'surveyWizad/save/PartAssessmentPro',

  /**
   * Assessment Pro Labour Save
   * Route: surveyWizad/save/LabourAssessmentPro
   * Method: POST
   * Purpose: Saves labour assessment data and calculated totals
   */
  Asesment_Pro_Labour_Save: 'surveyWizad/save/LabourAssessmentPro',

  /**
   * Assessment Pro Parts Delete
   * Route: surveyWizad/delete/PartAndLabour/AssessmentPro
   * Method: DELETE
   * Params: id, insurenceGenId
   * Purpose: Deletes a specific part row from the assessment
   */
  Assesment_Pro_Parts_Delete: 'surveyWizad/delete/PartAndLabour/AssessmentPro',
} as const;

console.log('[CommercialSummaryRoutes] Commercial summary routes loaded:', commercialSummaryRoutes);
