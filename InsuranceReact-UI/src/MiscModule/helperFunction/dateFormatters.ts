/**
 * Date Formatting Helper Functions
 * 
 * Shared utilities for formatting date strings across the MOTOR Software application.
 */

/**
 * Returns the ordinal suffix for a given day number.
 * e.g. 1 -> "st", 2 -> "nd", 3 -> "rd", 4 -> "th", 11 -> "th", 21 -> "st"
 */
const getOrdinalSuffix = (day: number): string => {
    console.log('[dateFormatters] Getting ordinal suffix for day:', day);
    if (day >= 11 && day <= 13) {
        return 'th';
    }
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
};

/**
 * Formats a license validity date string from API format ("YYYY-MM-DD")
 * to a human-readable letterhead format ("10th of November 2025").
 * 
 * @param dateStr - Date string in "YYYY-MM-DD" format (e.g. "2025-11-10")
 * @returns Formatted string (e.g. "10th of November 2025") or the original string if parsing fails
 * 
 * @example
 * formatLicenseValidity("2025-11-10") // "10th of November 2025"
 * formatLicenseValidity("2026-01-01") // "1st of January 2026"
 * formatLicenseValidity("2025-03-23") // "23rd of March 2025"
 */
export const formatLicenseValidity = (dateStr: string): string => {
    console.log('[dateFormatters] formatLicenseValidity called with:', dateStr);

    if (!dateStr || dateStr === 'NA') {
        console.log('[dateFormatters] Empty or NA date string, returning as-is:', dateStr);
        return dateStr;
    }

    try {
        // Parse "YYYY-MM-DD" format
        const parts = dateStr.split('-');
        if (parts.length !== 3) {
            console.warn('[dateFormatters] Date string is not in YYYY-MM-DD format, returning as-is:', dateStr);
            return dateStr;
        }

        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const day = parseInt(parts[2], 10);

        console.log('[dateFormatters] Parsed date parts - Year:', year, 'Month:', month, 'Day:', day);

        // Validate parsed values
        if (isNaN(year) || isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > 31) {
            console.warn('[dateFormatters] Invalid date values, returning as-is:', dateStr);
            return dateStr;
        }

        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];

        const suffix = getOrdinalSuffix(day);
        const monthName = monthNames[month - 1];
        const formatted = `${day}${suffix} of ${monthName} ${year}`;

        console.log('[dateFormatters] Formatted license validity:', formatted);
        return formatted;
    } catch (error) {
        console.error('[dateFormatters] Error formatting license validity:', error);
        console.log('[dateFormatters] Returning original string:', dateStr);
        return dateStr;
    }
};
