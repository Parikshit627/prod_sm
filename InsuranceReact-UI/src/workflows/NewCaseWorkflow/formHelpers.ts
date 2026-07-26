/**
 * NewCaseWorkflow - Form Helper Functions
 * Utility functions for form handling
 */

/**
 * Transform value to uppercase
 */
export const toUpperCase = (value: string): string => {
  console.log('[formHelpers] toUpperCase called with value:', value);
  return value?.toUpperCase() || '';
};

/**
 * Format date to YYYY-M-D format for API
 * Angular: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
 */
export const formatDateForAPI = (date: Date): string => {
  console.log('[formHelpers] formatDateForAPI called with date:', date);
  const formatted = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  console.log('[formHelpers] Formatted date:', formatted);
  return formatted;
};

/**
 * Format date to DD/MM/YYYY for display
 */
export const formatDateForDisplay = (date: Date): string => {
  console.log('[formHelpers] formatDateForDisplay called with date:', date);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const formatted = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  console.log('[formHelpers] Formatted display date:', formatted);
  return formatted;
};

/**
 * Format date with time to YYYY-MM-DD HH:mm:ss
 * Angular: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
 */
export const formatDateTime = (date: Date): string => {
  console.log('[formHelpers] formatDateTime called with date:', date);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const formatted = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  console.log('[formHelpers] Formatted datetime:', formatted);
  return formatted;
};

/**
 * Clean vehicle number (remove dashes and trim)
 * Angular: vehicleNo.replace(/-/g, '').trim()
 */
export const cleanVehicleNumber = (vehicleNo: string): string => {
  console.log('[formHelpers] cleanVehicleNumber called with value:', vehicleNo);
  const cleaned = vehicleNo.replace(/-/g, '').trim();
  console.log('[formHelpers] Cleaned vehicle number:', cleaned);
  return cleaned;
};

/**
 * Check if vehicle number is valid for duplicate check
 * Angular: vehicleNo.replace(/-/g, '').trim().length >= 8
 */
export const isVehicleNumberValid = (vehicleNo: string): boolean => {
  console.log('[formHelpers] isVehicleNumberValid called with value:', vehicleNo);
  const isValid = cleanVehicleNumber(vehicleNo).length >= 8;
  console.log('[formHelpers] Vehicle number valid:', isValid);
  return isValid;
};

/**
 * Calculate policy end date from start date
 * Angular: endDate.setFullYear(endDate.getFullYear() + 1); endDate.setDate(endDate.getDate() - 1)
 */
export const calculatePolicyEndDate = (startDate: Date): Date => {
  console.log('[formHelpers] calculatePolicyEndDate called with startDate:', startDate);
  const endDate = new Date(startDate);
  endDate.setFullYear(endDate.getFullYear() + 1);
  endDate.setDate(endDate.getDate() - 1);
  endDate.setHours(23, 59, 59, 999);
  console.log('[formHelpers] Calculated end date:', endDate);
  return endDate;
};

/**
 * Format formatted address from insurer data
 * Angular: `${selectedInsurer.address} District:${selectedInsurer.city} State:${selectedInsurer.state} ${selectedInsurer.pincode}`
 */
export const formatInsurerAddress = (insurer: any): string => {
  console.log('[formHelpers] formatInsurerAddress called with insurer:', insurer);
  const formatted = `${insurer.address} District:${insurer.city} State:${insurer.state} ${insurer.pincode}`;
  console.log('[formHelpers] Formatted insurer address:', formatted);
  return formatted;
};

/**
 * Format workshop address
 * Angular: `${selectedWorkshop.address}, District: ${selectedWorkshop.city}, State: ${selectedWorkshop.state}, ${selectedWorkshop.pincode}`
 */
export const formatWorkshopAddress = (workshop: any): string => {
  console.log('[formHelpers] formatWorkshopAddress called with workshop:', workshop);
  const formatted = `${workshop.address}, District: ${workshop.city}, State: ${workshop.state}, ${workshop.pincode}`;
  console.log('[formHelpers] Formatted workshop address:', formatted);
  return formatted;
};

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayString = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

console.log('[NewCaseWorkflow/formHelpers] Form helpers loaded');
