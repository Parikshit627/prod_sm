/**
 * Intimation Helper Functions
 * Reusable utility functions for the Intimation form
 */

/**
 * Converts a Date object to DD/MM/YYYY format
 * @param date - Date object to convert
 * @returns String in DD/MM/YYYY format
 */
export const formatDateToDDMMYYYY = (date: Date): string => {
  console.log('[IntimationHelper] Converting date to DD/MM/YYYY:', date);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formattedDate = `${day}/${month}/${year}`;
  console.log('[IntimationHelper] Formatted date:', formattedDate);
  return formattedDate;
};

/**
 * Converts ISO timestamp string to DD/MM/YYYY format
 * @param isoString - ISO timestamp string
 * @returns String in DD/MM/YYYY format, or empty string if invalid
 */
export const convertISOToDateString = (isoString: string | undefined): string => {
  console.log('[IntimationHelper] Converting ISO to date string:', isoString);
  if (!isoString) {
    console.log('[IntimationHelper] No ISO string provided, returning empty string');
    return '';
  }
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formattedDate = `${day}/${month}/${year}`;
  console.log('[IntimationHelper] Converted ISO to date string:', formattedDate);
  return formattedDate;
};

/**
 * Converts date string from DD/MM/YYYY format to ISO timestamp format
 * @param dateString - Date string in DD/MM/YYYY format
 * @returns ISO timestamp string (e.g., "2025-12-26T06:08:10.800Z") or undefined if empty
 */
export const convertDateToISO = (dateString: string | undefined): string | undefined => {
  console.log('[IntimationHelper] Step 1: Converting date string to ISO:', dateString);
  
  if (!dateString || dateString.trim() === '') {
    console.log('[IntimationHelper] Step 2: Empty date string, returning undefined');
    return undefined;
  }

  // Check if the date is already in ISO format
  if (dateString.includes('T') && dateString.includes('Z')) {
    console.log('[IntimationHelper] Step 2: Date is already in ISO format, returning as-is');
    return dateString;
  }

  // YYYY-MM-DD (native date input) format
  const isoDateMatch = dateString.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateMatch) {
    const year = parseInt(isoDateMatch[1], 10);
    const month = parseInt(isoDateMatch[2], 10) - 1;
    const day = parseInt(isoDateMatch[3], 10);
    const date = new Date(year, month, day, 0, 0, 0, 0);
    return date.toISOString();
  }

  // Parse DD/MM/YYYY format
  const parts = dateString.split('/');
  if (parts.length !== 3) {
    console.warn('[IntimationHelper] Step 2: Invalid date format, returning as-is');
    return dateString;
  }

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
  const year = parseInt(parts[2], 10);

  console.log('[IntimationHelper] Step 3: Parsed date parts:', { day, month: month + 1, year });

  // Create date object (set time to start of day)
  const date = new Date(year, month, day, 0, 0, 0, 0);
  
  // Convert to ISO string
  const isoString = date.toISOString();
  console.log('[IntimationHelper] Step 4: Converted to ISO:', isoString);
  
  return isoString;
};

/**
 * Validates if a date string is in DD/MM/YYYY format
 * @param dateString - Date string to validate
 * @returns true if valid, false otherwise
 */
export const isValidDateFormat = (dateString: string): boolean => {
  console.log('[IntimationHelper] Validating date format:', dateString);
  const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
  const isValid = dateRegex.test(dateString);
  console.log('[IntimationHelper] Date format validation result:', isValid);
  return isValid;
};

/**
 * Validates email format
 * @param email - Email string to validate
 * @returns true if valid, false otherwise
 */
export const isValidEmail = (email: string): boolean => {
  console.log('[IntimationHelper] Validating email:', email);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValid = emailRegex.test(email);
  console.log('[IntimationHelper] Email validation result:', isValid);
  return isValid;
};

/**
 * Validates mobile number (10 digits)
 * @param mobile - Mobile number string to validate
 * @returns true if valid, false otherwise
 */
export const isValidMobile = (mobile: string): boolean => {
  console.log('[IntimationHelper] Validating mobile:', mobile);
  const mobileRegex = /^\d{10}$/;
  const isValid = mobileRegex.test(mobile);
  console.log('[IntimationHelper] Mobile validation result:', isValid);
  return isValid;
};

/**
 * Validates PAN number format (e.g., ABCPK1234L)
 * @param pan - PAN number string to validate
 * @returns true if valid, false otherwise
 */
export const isValidPAN = (pan: string): boolean => {
  console.log('[IntimationHelper] Validating PAN:', pan);
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  const isValid = panRegex.test(pan);
  console.log('[IntimationHelper] PAN validation result:', isValid);
  return isValid;
};

/**
 * Validates Aadhaar number format (12 digits, can have spaces)
 * @param aadhaar - Aadhaar number string to validate
 * @returns true if valid, false otherwise
 */
export const isValidAadhaar = (aadhaar: string): boolean => {
  console.log('[IntimationHelper] Validating Aadhaar:', aadhaar);
  // Remove spaces and check if it's 12 digits
  const cleanedAadhaar = aadhaar.replace(/\s/g, '');
  const aadhaarRegex = /^\d{12}$/;
  const isValid = aadhaarRegex.test(cleanedAadhaar);
  console.log('[IntimationHelper] Aadhaar validation result:', isValid);
  return isValid;
};

/**
 * Validates IFSC code format (e.g., SBIN0001234)
 * @param ifsc - IFSC code string to validate
 * @returns true if valid, false otherwise
 */
export const isValidIFSC = (ifsc: string): boolean => {
  console.log('[IntimationHelper] Validating IFSC:', ifsc);
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  const isValid = ifscRegex.test(ifsc);
  console.log('[IntimationHelper] IFSC validation result:', isValid);
  return isValid;
};

/**
 * Validates GST number format
 * @param gstn - GST number string to validate
 * @returns true if valid, false otherwise
 */
export const isValidGSTN = (gstn: string): boolean => {
  console.log('[IntimationHelper] Validating GSTN:', gstn);
  const gstnRegex = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/;
  const isValid = gstnRegex.test(gstn);
  console.log('[IntimationHelper] GSTN validation result:', isValid);
  return isValid;
};

/**
 * Validates pincode (6 digits)
 * @param pincode - Pincode string to validate
 * @returns true if valid, false otherwise
 */
export const isValidPincode = (pincode: string): boolean => {
  console.log('[IntimationHelper] Validating pincode:', pincode);
  const pincodeRegex = /^\d{6}$/;
  const isValid = pincodeRegex.test(pincode);
  console.log('[IntimationHelper] Pincode validation result:', isValid);
  return isValid;
};

/**
 * Checks if a date is in the past
 * @param dateString - Date string in DD/MM/YYYY format
 * @returns true if date is in the past, false otherwise
 */
export const isPastDate = (dateString: string): boolean => {
  console.log('[IntimationHelper] Checking if date is in past:', dateString);
  if (!isValidDateFormat(dateString)) {
    console.log('[IntimationHelper] Invalid date format, returning false');
    return false;
  }
  
  const parts = dateString.split('/');
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  
  const inputDate = new Date(year, month, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const isPast = inputDate < today;
  console.log('[IntimationHelper] Is past date result:', isPast);
  return isPast;
};

/**
 * Checks if a date is in the future
 * @param dateString - Date string in DD/MM/YYYY format
 * @returns true if date is in the future, false otherwise
 */
export const isFutureDate = (dateString: string): boolean => {
  console.log('[IntimationHelper] Checking if date is in future:', dateString);
  if (!isValidDateFormat(dateString)) {
    console.log('[IntimationHelper] Invalid date format, returning false');
    return false;
  }
  
  const parts = dateString.split('/');
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  
  const inputDate = new Date(year, month, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const isFuture = inputDate > today;
  console.log('[IntimationHelper] Is future date result:', isFuture);
  return isFuture;
};

/**
 * Calculates the difference in days between two dates
 * @param date1String - First date in DD/MM/YYYY format
 * @param date2String - Second date in DD/MM/YYYY format
 * @returns Number of days difference (positive if date2 is after date1)
 */
export const daysDifference = (date1String: string, date2String: string): number => {
  console.log('[IntimationHelper] Calculating days difference:', { date1String, date2String });
  
  if (!isValidDateFormat(date1String) || !isValidDateFormat(date2String)) {
    console.warn('[IntimationHelper] Invalid date format, returning 0');
    return 0;
  }
  
  const parts1 = date1String.split('/');
  const date1 = new Date(parseInt(parts1[2]), parseInt(parts1[1]) - 1, parseInt(parts1[0]));
  
  const parts2 = date2String.split('/');
  const date2 = new Date(parseInt(parts2[2]), parseInt(parts2[1]) - 1, parseInt(parts2[0]));
  
  const diffTime = date2.getTime() - date1.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  console.log('[IntimationHelper] Days difference:', diffDays);
  return diffDays;
};

/**
 * Formats a number as currency (Indian Rupees)
 * @param amount - Number to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number | string): string => {
  console.log('[IntimationHelper] Formatting currency:', amount);
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) {
    console.warn('[IntimationHelper] Invalid amount, returning "0.00"');
    return '0.00';
  }
  
  const formatted = numAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  console.log('[IntimationHelper] Formatted currency:', formatted);
  return formatted;
};

/**
 * Sanitizes input by trimming whitespace
 * @param input - Input string to sanitize
 * @returns Trimmed string
 */
export const sanitizeInput = (input: string | undefined): string => {
  console.log('[IntimationHelper] Sanitizing input');
  return input ? input.trim() : '';
};

/**
 * Generates a unique ID for comments
 * @returns Unique ID string
 */
export const generateUniqueId = (): string => {
  console.log('[IntimationHelper] Generating unique ID');
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  console.log('[IntimationHelper] Generated ID:', id);
  return id;
};

/**
 * Capitalizes first letter of each word
 * @param str - String to capitalize
 * @returns Capitalized string
 */
export const capitalizeWords = (str: string): string => {
  console.log('[IntimationHelper] Capitalizing words:', str);
  const capitalized = str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  console.log('[IntimationHelper] Capitalized result:', capitalized);
  return capitalized;
};

console.log('[IntimationHelper] Intimation helper functions module loaded');
