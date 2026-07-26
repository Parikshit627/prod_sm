/**
 * Miscellaneous Photo Wizard API Routes
 * Contains all miscellaneous photo wizard API endpoint paths
 */

export const miscPhotoWizardRoutes = {
  /**
   * Upload Photo
   * Route: misc/uploadPhoto
   * Method: POST
   * Body: FormData with photo file
   * Purpose: Uploads a photo for a miscellaneous case
   */
  Upload_Photo: 'misc/uploadPhoto',

  /**
   * Get Photos
   * Route: misc/getPhotos
   * Method: GET
   * Params: referenceNo, insuranceClaimId, category
   * Purpose: Fetches all photos for a specific category
   */
  Get_Photos: 'misc/getPhotos',

  /**
   * Delete Photo
   * Route: misc/deletePhoto
   * Method: DELETE
   * Params: photoId
   * Purpose: Deletes a specific photo
   */
  Delete_Photo: 'misc/deletePhoto',

  /**
   * Update Photo Details
   * Route: misc/updatePhotoDetails
   * Method: PUT
   * Body: Photo metadata
   * Purpose: Updates photo caption, category, or other metadata
   */
  Update_Photo_Details: 'misc/updatePhotoDetails',

  /**
   * Get Photo Categories
   * Route: misc/getPhotoCategories
   * Method: GET
   * Purpose: Fetches available photo categories for miscellaneous cases
   */
  Get_Photo_Categories: 'misc/getPhotoCategories',

  /**
   * Save Cattle Coordinates
   * Route: cattle/saveCattleCoordinates
   * Method: POST
   * Body: Cattle coordinates data
   * Purpose: Saves GPS coordinates for cattle assets
   */
  Save_Cattle_Coordinates: 'cattle/saveCattleCoordinates',

  /**
   * Get Cattle Coordinates
   * Route: cattle/getCattleCoordinates
   * Method: GET
   * Params: cattleIntimationGenId
   * Purpose: Fetches GPS coordinates for a specific cattle intimation
   */
  Get_Cattle_Coordinates: 'cattle/getCattleCoordinates',
} as const;

console.log('[MiscPhotoWizardRoutes] Misc photo wizard routes loaded:', miscPhotoWizardRoutes);