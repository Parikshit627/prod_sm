/**
 * Parts and Labour API Routes
 * Contains all parts and labour calculation API endpoint paths
 */

export const PARTS_AND_LABOUR_ROUTES = {
  /**
   * Get Amount GST Calculation
   * Route: calc/getDepreciation
   * Method: GET
   * Params: amount, gst, depreciationPercent
   * Purpose: Calculates withTax, depreciation, and assessed amounts for parts
   */
  Get_Amount_GST_Calculation: 'calc/getDepreciation',

  /**
   * Get Labour Calculation
   * Route: calc/getLabourCalculation
   * Method: GET
   * Params: replaceAmount, repairAmount, labourPercent OR paintEstmate, lessPaintPercent
   * Purpose: Calculates labour GST and remarks OR allowed paint amount
   */
  Get_Labour_Calculation: 'calc/getLabourCalculation',

  /**
   * Get AI Processed Details
   * Route: aiData/getComponentDetails
   * Method: GET
   * Params: insuranceGenId
   * Purpose: Fetches AI-processed parts and labour data
   */
  Get_AI_Processed_Details: 'aiData/getComponentDetails',
} as const;

console.log('[PartsAndLabourRoutes] Parts and labour routes loaded:', PARTS_AND_LABOUR_ROUTES);
